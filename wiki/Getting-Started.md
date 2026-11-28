Install **SLIIT Courseweb Cleaner** in under a minute on any modern desktop browser.

---

## Option 1: Official Browser Stores (Recommended)

| Browser | Link | Auto-Updates |
| :--- | :--- | :--- |
| **Chrome / Brave / Arc / Opera** | [Chrome Web Store](https://chromewebstore.google.com/detail/sliit-courseweb-cleaner/lnoadlfhebmkhmbfmehdgoffjllgadjm) | Automatic |
| **Microsoft Edge** | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/sliit-courseweb-cleaner/gmlodfhgiopjgamoijjffcmgfenkkkhe) | Automatic |
| **Mozilla Firefox / LibreWolf** | [Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/sliit-courseweb-cleaner/) | Automatic |

1. Click **Add to Chrome**, **Get**, or **Add to Firefox** on the store page.
2. Confirm the permission prompt (**Add extension**). The extension only accesses `courseweb.sliit.lk` and read-only `rules.json` updates.

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/step1-install.png" width="760" alt="Install Extension from Web Store" style="border-radius: 8px; margin: 8px 0;" />
</p>

---

## First-Time Setup on Courseweb

To prevent hiding anything before your profile is ready, **Double-Lock Defense** keeps all items visible until you click **Apply Setup**.

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant CW as SLIIT Courseweb
    participant Ext as Courseweb Cleaner
    Student->>CW: Open any course page
    Ext->>Student: Show Welcome dialog (no items hidden yet)
    Student->>Ext: Click "Configure Setup"
    Student->>Ext: Pick Campus, Batch & click "Apply Setup"
    Ext->>CW: Filter clutter immediately (0 reload)
```

### Step 1: Click "Configure Setup"
Open any module on [courseweb.sliit.lk](https://courseweb.sliit.lk/). Click **Configure Setup** on the welcome prompt.

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/step3-configure.png" width="720" alt="Click Configure Setup" style="border-radius: 8px; margin: 8px 0;" />
</p>

### Step 2: Choose Campus & Batch, then Click "Apply Setup"
Select your **Target Campus / Programme**, **Batch Classification** (`Weekday` or `Weekend`), and optional **Group ID**, then click **Apply Setup**.

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/step4-apply.png" width="720" alt="Apply & Save Profile" style="border-radius: 8px; margin: 8px 0;" />
</p>

### Step 3: Reopen Anytime via the Floating Gear Button
After setup, a gold gear button sits at the bottom-right of every Courseweb page. Click it anytime to adjust filters or toggle Dark Mode, or click the browser toolbar icon to pause/resume in 1 click.

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/step5-settings-icon.png" width="720" alt="Floating Gold Gear Icon" style="border-radius: 8px; margin: 8px 0;" />
</p>

---

## Option 2: Userscript (Tampermonkey / Violentmonkey)

For Safari or custom setups:
1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. On Chrome/Edge/Brave, open **Manage Extension** for Tampermonkey and enable **Allow User Scripts**.
3. **[Click here to install sliit-courseweb-cleaner.user.js](https://github.com/dulithdivisekara/sliit-courseweb-cleaner/raw/refs/heads/main/dist/sliit-courseweb-cleaner.user.js)** and click **Install**.
