# Enterprise Deployment Guide
## LeadSquared for Clinicea Chrome Extension

This guide is for **IT Administrators** who need to deploy the extension to all employees without requiring them to install it manually.

---

## Prerequisites
- Google Workspace admin account
- OR Windows Group Policy access (for non-Google Workspace environments)
- Chrome Browser Cloud Management enabled (optional but recommended)

---

## 🅰️ Option A — Google Workspace Admin Console (Recommended)

This method **force-installs** the extension silently on all managed Chrome browsers. Users never need to touch anything.

### Step 1 — Publish to Chrome Web Store (Unlisted)

> **Why?** Chrome no longer allows force-installing extensions from arbitrary URLs — only from the Chrome Web Store.

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. Sign in with your Google/G Suite developer account (one-time $5 USD registration fee if first time)
3. Click **"New Item"**
4. Zip the entire `lsq-clinicea-panel/` folder:
   ```
   lsq-clinicea-panel.zip
   ```
5. Upload the zip file
6. Fill in:
   - **Name**: LeadSquared for Clinicea
   - **Description**: Access LeadSquared CRM directly from Clinicea — no tab switching.
   - **Category**: Productivity
   - **Visibility**: **Private** (domain restricted) or **Unlisted**
7. In **"Distribution"**, set to your organization's domain
8. Click **"Submit for Review"** (usually approved in minutes for private apps)
9. Note the **Extension ID** (looks like: `abcdefghijklmnopqrstuvwxyzabcdef`)

### Step 2 — Force Install via Admin Console

1. Go to [Google Admin Console](https://admin.google.com)
2. Navigate to: **Devices → Chrome → Apps & Extensions → Users & Browsers**
3. Select the **Organizational Unit** (OU) for your sales team (or All Users)
4. Click the **"+" (Add)** button → **"Add from Chrome Web Store"**
5. Search for your extension name or paste the **Extension ID**
6. Once added, find it in the list
7. Under **"Installation Policy"**, select: **Force install**
8. Click **Save**

**Result:** Within ~15-30 minutes, the extension automatically installs on all managed Chrome browsers for the selected users. No user action needed. They cannot remove it.

---

## 🅱️ Option B — Windows Group Policy (GPO)

For organizations using Active Directory without Google Workspace.

### Step 1 — Get Extension ID

You need the Extension ID from the Chrome Web Store (publish your extension there first as per Option A Step 1, or as **Unlisted**).

### Step 2 — Install Chrome ADMX Templates

1. Download Chrome policy templates from:
   [https://support.google.com/chrome/a/answer/187202](https://support.google.com/chrome/a/answer/187202)
2. Copy the `.admx` and `.adml` files to:
   ```
   C:\Windows\PolicyDefinitions\
   C:\Windows\PolicyDefinitions\en-US\
   ```

### Step 3 — Set Group Policy

1. Open **Group Policy Management Console** (`gpmc.msc`)
2. Create or edit a GPO for your sales team OU
3. Navigate to:
   ```
   Computer Configuration → Administrative Templates → Google → Google Chrome → Extensions
   ```
4. Open **"Configure the list of force-installed apps and extensions"**
5. Set to **Enabled**
6. Click **Show...** and add:
   ```
   EXTENSION_ID;https://clients2.google.com/service/update2/crx
   ```
   Replace `EXTENSION_ID` with your actual extension ID from the Chrome Web Store.
7. Click **OK** → **Apply**
8. Run `gpupdate /force` on client machines or wait for the next policy refresh cycle

---

## 🅲 Option C — Chrome Browser Cloud Management (CBCM)

If you use Chrome Browser Cloud Management (not Google Workspace):

1. Log in to [Google Admin Console](https://admin.google.com)
2. Navigate to: **Chrome Browser Cloud Management → Policies**
3. Under **Apps & Extensions**, add the extension and set to **Force Install**

---

## ✅ Post-Deployment Verification

After deploying, verify on a test machine:

1. Open Chrome
2. Go to `chrome://extensions`
3. Look for **"LeadSquared for Clinicea"**
4. It should show as **"Installed by enterprise policy"** (users cannot remove it)
5. Open Clinicea and click the extension icon to confirm the panel works

---

## 🔄 Updating the Extension

To push an update:
1. Increment the version in `manifest.json` (e.g., `"version": "1.0.1"`)
2. Zip the folder again
3. In Chrome Web Store Developer Dashboard, select your extension → **"Upload new package"**
4. Chrome will auto-update the extension on all managed devices within 24 hours

---

## 📞 Support

| Issue | Solution |
|-------|----------|
| Extension not appearing | Check that policy has propagated; run `gpupdate /force` |
| LeadSquared not loading | Have LSQ admin disable "Disable access of LSQ App in iFrame" in LSQ Settings |
| Extension disabled by Chrome | Ensure extension is force-installed via policy, not manually |
| Microphone not working | Click "Allow" when Pulse requests microphone access; check Chrome site permissions |

---

## 🔑 Required LeadSquared Admin Setting

**Before deploying, ask your LeadSquared administrator to:**

1. Log in to LeadSquared
2. Go to: **Settings → Profile → Advanced Configuration**
3. Search for: `iFrame`
4. Find the setting: **"Disable access of LSQ App in iFrame"**
5. Set it to: **Disabled (OFF)**
6. Save

This ensures LeadSquared allows itself to be embedded. The extension also handles this at the browser level, but disabling it server-side is cleaner and more reliable.

---

*Extension version 1.0.0 | IT Admin Guide | Keep this document in your IT knowledge base*
