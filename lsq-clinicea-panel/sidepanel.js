/**
 * sidepanel.js — UI Logic for LeadSquared for Clinicea Side Panel
 *
 * Handles:
 * - Loading the LeadSquared iframe with session memory
 * - Status indicator (loading / connected / error)
 * - Reload, Pop-out actions
 * - Timeout detection (30s)
 * - Error recovery flow
 */

'use strict';

// ─── Config ──────────────────────────────────────────────────────────────────

const LSQ_DEFAULT_URL  = 'https://app-in21.leadsquared.com/LeadManagement';
const LOAD_TIMEOUT_MS  = 35000; // 35 seconds before showing error

// ─── DOM References ───────────────────────────────────────────────────────────

const frame          = document.getElementById('lsq-frame');
const loadingOverlay = document.getElementById('loading-overlay');
const errorOverlay   = document.getElementById('error-overlay');
const iframeContainer= document.getElementById('iframe-container');
const statusDot      = document.getElementById('status-dot');
const statusLabel    = document.getElementById('status-label');
const btnReload      = document.getElementById('btn-reload');
const btnPopout      = document.getElementById('btn-popout');
const btnRetry       = document.getElementById('btn-retry');
const btnOpenTab     = document.getElementById('btn-open-tab');
const errorDesc      = document.getElementById('error-desc');

// ─── State ────────────────────────────────────────────────────────────────────

let currentUrl     = LSQ_DEFAULT_URL;
let loadTimer      = null;
let isLoaded       = false;

// ─── Status Management ────────────────────────────────────────────────────────

function setStatus(state) {
  // Remove all state classes
  statusDot.classList.remove('connected', 'error', 'loading');

  switch (state) {
    case 'loading':
      statusDot.classList.add('loading');
      statusLabel.textContent = 'Connecting…';
      break;
    case 'connected':
      statusDot.classList.add('connected');
      statusLabel.textContent = 'Connected';
      break;
    case 'error':
      statusDot.classList.add('error');
      statusLabel.textContent = 'Error';
      break;
  }
}

// ─── UI State Transitions ─────────────────────────────────────────────────────

function showLoading() {
  isLoaded = false;
  loadingOverlay.classList.remove('hidden');
  errorOverlay.hidden = true;
  iframeContainer.classList.remove('visible');
  btnReload.classList.add('spinning');
  setStatus('loading');
}

function showConnected() {
  isLoaded = true;
  clearTimeout(loadTimer);
  loadingOverlay.classList.add('hidden');
  errorOverlay.hidden = true;
  iframeContainer.classList.add('visible');
  btnReload.classList.remove('spinning');
  setStatus('connected');
}

function showError(message) {
  isLoaded = false;
  clearTimeout(loadTimer);
  loadingOverlay.classList.add('hidden');
  iframeContainer.classList.remove('visible');
  errorOverlay.hidden = false;
  btnReload.classList.remove('spinning');
  setStatus('error');

  if (message) {
    errorDesc.textContent = message;
  }
}

// ─── Iframe Load Logic ────────────────────────────────────────────────────────

function loadLSQ(url) {
  currentUrl = url || LSQ_DEFAULT_URL;
  showLoading();

  // Set iframe src
  frame.src = currentUrl;

  // Timeout safeguard
  clearTimeout(loadTimer);
  loadTimer = setTimeout(() => {
    if (!isLoaded) {
      showError(
        'LeadSquared took too long to load. This is often due to the iframe restriction setting. ' +
        'Try opening in a new tab to log in first, then retry.'
      );
    }
  }, LOAD_TIMEOUT_MS);
}

// ─── iframe Event Handlers ────────────────────────────────────────────────────

frame.addEventListener('load', () => {
  // The 'load' event fires even on error pages (e.g., blocked by X-Frame-Options).
  // We attempt to check if the frame actually rendered content.
  // If contentDocument is null (cross-origin block) we still show connected,
  // because LeadSquared is cross-origin so we can't inspect the document.
  // The user will see a blank page in that case → the error overlay will help.
  try {
    // If the frame loaded about:blank or was blocked, src might be empty
    const src = frame.getAttribute('src');
    if (!src || src === 'about:blank') {
      return; // Ignore blank loads
    }
    showConnected();
    saveSessionUrl(currentUrl);
  } catch {
    showConnected(); // Cross-origin — assume success
  }
});

frame.addEventListener('error', () => {
  showError(
    'Could not load LeadSquared. Please check your network connection and make sure you are logged in.'
  );
});

// ─── Button Handlers ──────────────────────────────────────────────────────────

btnReload.addEventListener('click', () => {
  if (btnReload.classList.contains('spinning')) return; // Already loading
  loadLSQ(currentUrl);
});

btnPopout.addEventListener('click', () => {
  chrome.runtime.sendMessage({
    type: 'OPEN_LSQ_TAB',
    url: currentUrl,
  });
});

btnRetry.addEventListener('click', () => {
  loadLSQ(currentUrl);
});

btnOpenTab.addEventListener('click', () => {
  chrome.runtime.sendMessage({
    type: 'OPEN_LSQ_TAB',
    url: currentUrl,
  });
});

// ─── Session URL Persistence ──────────────────────────────────────────────────

function saveSessionUrl(url) {
  chrome.runtime.sendMessage({ type: 'SAVE_LSQ_URL', url })
    .catch(() => {
      // Silently fail — session storage is a nice-to-have
    });
}

async function getSessionUrl() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_LSQ_URL' });
    return response?.url || LSQ_DEFAULT_URL;
  } catch {
    return LSQ_DEFAULT_URL;
  }
}

// ─── Keyboard Shortcuts ───────────────────────────────────────────────────────

document.addEventListener('keydown', (e) => {
  // Ctrl+R or Cmd+R → reload (when focus is in the panel, not iframe)
  if ((e.ctrlKey || e.metaKey) && e.key === 'r' && !e.target.closest('iframe')) {
    e.preventDefault();
    loadLSQ(currentUrl);
  }
});

// ─── Init ─────────────────────────────────────────────────────────────────────

async function init() {
  const savedUrl = await getSessionUrl();
  loadLSQ(savedUrl);
}

init();
