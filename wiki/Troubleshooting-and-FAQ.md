Quick answers and troubleshooting steps for **SLIIT Courseweb Cleaner**.

---

## Quick Diagnostic Flow

```mermaid
flowchart TD
    Issue[Issue on Courseweb] --> Type{What happened?}
    Type -->|Nothing filtered| Setup[Open gear drawer -> Select Campus & Batch -> Apply Setup]
    Type -->|Missing an item| Ghost[Enable Ghost Mode to inspect hidden items]
    Ghost --> Dropbox{Is it a submission link?}
    Dropbox -->|Yes| TurnOff[Turn OFF Hide Submissions]
    Dropbox -->|No| Whitelist[Add keyword to Advanced Settings -> Whitelist]
    Type -->|Userscript inactive| TM[Enable 'Allow User Scripts' in Tampermonkey Manage Extension]
```

---

## Frequently Asked Questions

### 1. Why is nothing filtered right after installing?
**Double-Lock Defense** keeps filtering off until you save your profile. Click the bottom-right gold gear button, choose your **Campus** and **Batch**, and click **Apply Setup**. Also make sure you didn't pause the extension via the browser toolbar icon.

### 2. How do I check if something important was hidden?
Open the **Filter Configuration** drawer and toggle **Ghost Mode** on. All filtered items immediately appear at muted opacity so you can inspect them without leaving the page. To keep a specific item permanently visible, add a word from its title to **Advanced Settings -> Whitelist**.

### 3. Why did assignment dropboxes disappear?
Check whether **Hide Submissions** is toggled **On** in the **Filter Configuration** drawer. Turning it **Off** restores all submission links immediately.

### 4. Userscript isn't running in Chrome / Edge / Brave
Manifest V3 requires explicit user script permission. Right-click the Tampermonkey toolbar icon -> **Manage Extension** -> enable **Allow User Scripts**.

### 5. Does this collect my student ID, cookies, or grades?
No. All filtering and dark-theme rendering run 100% locally in your browser. Zero student IDs, `MoodleSession` cookies, or course data ever leave your device.
