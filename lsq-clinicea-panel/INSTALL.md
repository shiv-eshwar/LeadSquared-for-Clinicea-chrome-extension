# LeadSquared for Clinicea — Employee Installation Guide

## What This Does
This Chrome extension adds a **LeadSquared side panel** that opens alongside Clinicea.
You can use your full LeadSquared CRM without switching tabs.

---

## ⚙️ One-Time Setup (5 minutes)

### Step 1 — Open Chrome Extensions
1. Open Google Chrome
2. In the address bar, type: `chrome://extensions` and press Enter
3. You'll see the Chrome Extensions management page

### Step 2 — Enable Developer Mode
1. In the **top-right corner** of the extensions page, find the toggle labeled **"Developer mode"**
2. Click it to turn it **ON** (it turns blue)
   > If you don't see it, scroll up — it's at the very top right

### Step 3 — Load the Extension
1. Click the **"Load unpacked"** button (appears in the top-left after enabling Developer Mode)
2. A file picker dialog opens
3. Navigate to and select the **`lsq-clinicea-panel`** folder
   - The folder should contain `manifest.json`, `background.js`, `sidepanel.html`, etc.
4. Click **"Select Folder"**

### Step 4 — Verify Installation
- You should see **"LeadSquared for Clinicea"** appear in your extensions list
- A small lightning bolt icon appears in your Chrome toolbar

### Step 5 — Pin the Extension (Recommended)
1. Click the **puzzle piece icon** (🧩) in the top-right of Chrome's toolbar
2. Find "LeadSquared for Clinicea"
3. Click the **pin icon** (📌) next to it
4. The LSQ icon now permanently appears in your toolbar

---

## 🚀 How to Use Every Day

1. **Open Clinicea** in your browser (go to your Clinicea URL as usual)
2. **Click the LSQ icon** in the toolbar
   - The LeadSquared panel opens on the **right side** of your screen
3. **Log in to LeadSquared** if prompted (only needed once per session)
4. **Start using LeadSquared** — calls, leads, tasks, everything works inside the panel!

### Panel Controls
| Button | Action |
|--------|--------|
| 🔄 Reload icon | Refresh LeadSquared |
| ↗ Pop-out icon | Open LeadSquared in a full new tab |
| Connection dot | 🟢 Connected · 🟡 Loading · 🔴 Error |

---

## 📞 Pulse Calling
Pulse calling works **inside the panel** — microphone access is fully enabled.
- When Pulse asks for microphone permission, click **"Allow"**
- Calls will work exactly as they do in the full LeadSquared interface

---

## ❓ Troubleshooting

### "LeadSquared shows a blank page"
1. Click the **pop-out ↗** button to open LeadSquared in a new tab
2. Log in to your account there
3. Come back to Clinicea and click the LSQ panel icon again
4. Now it should load correctly

### "The panel icon is grayed out / not clickable"
- Make sure you are on a **Clinicea page** (the extension only activates on Clinicea)
- If you're on any other website, the panel is intentionally disabled

### "I see 'Refused to display' error"
- Ask your IT admin to check the LeadSquared admin setting:
  `Settings → Profile → Advanced Configuration → search "iFrame" → disable "Disable access of LSQ App in iFrame"`

### "The extension disappeared"
- Go to `chrome://extensions` and check if it shows "Disabled" or "Error"
- If disabled, click **Enable**
- If there's an error, click **Remove** and re-load unpacked using Steps 1-4 above

---

## 🔒 Privacy & Security
- This extension only reads page URLs to detect when you're on Clinicea
- It does **not** read, capture, or transmit any data from your browser
- LeadSquared session data remains exclusively within LeadSquared's own servers
- You can inspect all source code in the extension folder

---

*For IT support, contact your system administrator. Extension version 1.0.0*
