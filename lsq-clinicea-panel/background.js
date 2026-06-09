/**
 * background.js — Service Worker for LeadSquared for Clinicea Extension
 *
 * Responsibilities:
 * 1. Enable the side panel only when the active tab is on Clinicea
 * 2. Open the panel automatically on extension icon click
 * 3. Apply declarativeNetRequest dynamic rules to remove X-Frame-Options and CSP from LSQ
 * 4. Manage session storage for last-visited LSQ URL
 */

// ─── Configuration ───────────────────────────────────────────────────────────

const CLINICEA_PATTERNS = [
  'clinicea.com',
  // Add custom domains here if your Clinicea is on a custom URL, e.g.:
  // 'yourpractice.clinicea.com',
];

const LSQ_DEFAULT_URL = 'https://app-in21.leadsquared.com/LeadManagement';

const LSQ_DOMAINS = [
  'leadsquared.com',
  'app-in21.leadsquared.com',
  'mxradon.com',
  'leadsquaredcdn.com',
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isCliniceavUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return CLINICEA_PATTERNS.some(pattern => parsed.hostname.endsWith(pattern));
  } catch {
    return false;
  }
}

// ─── Side Panel Setup ─────────────────────────────────────────────────────────

// When extension icon is clicked → open side panel on current tab
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(err => console.error('[LSQ] setPanelBehavior error:', err));

// ─── Tab Lifecycle: Enable panel only on Clinicea ─────────────────────────────

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;

  const onClinicea = isCliniceavUrl(tab.url);

  try {
    await chrome.sidePanel.setOptions({
      tabId,
      path: 'sidepanel.html',
      enabled: onClinicea,
    });
  } catch (err) {
    // Some tabs (chrome://, file://) don't support side panels — ignore silently
    if (!err.message?.includes('No tab with id')) {
      console.error('[LSQ] setOptions error:', err);
    }
  }
});

// Also handle tab activation (switching between tabs)
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    const onClinicea = isCliniceavUrl(tab.url);
    await chrome.sidePanel.setOptions({
      tabId,
      path: 'sidepanel.html',
      enabled: onClinicea,
    });
  } catch (err) {
    // Ignore errors for non-standard tabs
  }
});

// ─── Dynamic Header Removal Rules ─────────────────────────────────────────────
// Belt-and-suspenders: static rules.json handles most cases; dynamic rules
// handle any subdomains that weren't covered statically.

async function setupDynamicHeaderRules() {
  const DYNAMIC_RULE_IDS = [101, 102];

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: DYNAMIC_RULE_IDS,
    addRules: [
      {
        id: 101,
        priority: 2,
        action: {
          type: 'modifyHeaders',
          responseHeaders: [
            { header: 'X-Frame-Options', operation: 'remove' },
            { header: 'x-frame-options', operation: 'remove' },
          ],
        },
        condition: {
          urlFilter: '|https://*.leadsquared.com/*',
          resourceTypes: ['sub_frame', 'main_frame'],
        },
      },
      {
        id: 102,
        priority: 2,
        action: {
          type: 'modifyHeaders',
          responseHeaders: [
            { header: 'Content-Security-Policy', operation: 'remove' },
            { header: 'content-security-policy', operation: 'remove' },
            { header: 'Content-Security-Policy-Report-Only', operation: 'remove' },
          ],
        },
        condition: {
          urlFilter: '|https://*.leadsquared.com/*',
          resourceTypes: ['sub_frame', 'main_frame'],
        },
      },
    ],
  }).catch(err => console.error('[LSQ] Dynamic rules error:', err));
}

// ─── Extension Lifecycle ─────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[LSQ] Extension installed/updated:', details.reason);
  await setupDynamicHeaderRules();

  // Initialize default settings in storage
  const existing = await chrome.storage.session.get('lsqLastUrl');
  if (!existing.lsqLastUrl) {
    await chrome.storage.session.set({ lsqLastUrl: LSQ_DEFAULT_URL });
  }
});

chrome.runtime.onStartup.addListener(async () => {
  console.log('[LSQ] Browser started, setting up rules...');
  await setupDynamicHeaderRules();
});

// ─── Message Handling (from sidepanel.js) ────────────────────────────────────

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SAVE_LSQ_URL') {
    chrome.storage.session
      .set({ lsqLastUrl: message.url })
      .then(() => sendResponse({ ok: true }))
      .catch(err => sendResponse({ ok: false, error: err.message }));
    return true; // Keep message channel open for async response
  }

  if (message.type === 'GET_LSQ_URL') {
    chrome.storage.session
      .get('lsqLastUrl')
      .then(data => sendResponse({ url: data.lsqLastUrl || LSQ_DEFAULT_URL }))
      .catch(() => sendResponse({ url: LSQ_DEFAULT_URL }));
    return true;
  }

  if (message.type === 'OPEN_LSQ_TAB') {
    chrome.tabs
      .create({ url: message.url || LSQ_DEFAULT_URL })
      .then(() => sendResponse({ ok: true }));
    return true;
  }
});
