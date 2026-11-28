Everything you can customize in **SLIIT Courseweb Cleaner**. Changes apply live without reloading the page.

---

## Quick Controls

- **Floating Gold Gear (Bottom-Right):** Opens the **Filter Configuration** drawer with all toggles, profile selectors, Dark Theme switch, and Advanced Settings.
- **Browser Toolbar Icon:** 1-click **Pause / Resume** across open Courseweb tabs.

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/demo-dark-ripple.gif" width="780" alt="Filter Configuration Drawer & Dark Theme Ripple" style="border-radius: 8px; margin: 8px 0;" />
</p>

---

## Profile Settings

### 1. Target Campus / Programme
Choose your campus or partner degree:
- **SLIIT Campuses:** Malabe, Metro (Colombo), Kandy, Kurunegala, Matara, Jaffna / Northern Uni
- **Partner Programmes:** Curtin University, Deakin University

Common lecturer spelling variants (like `Mathara`, `Kurunegale`, `Northern Uni`, `NU`, `Colombo`) are normalized automatically.

### 2. Batch Classification
- **Weekday (`WD`):** Keeps universal materials and Weekday activities (`Weekday`, `WD`, `Regular`, `Monday Batch`, etc.).
- **Weekend (`WE`):** Keeps universal materials and Weekend activities (`Weekend`, `WE`).

> [!TIP]
> If you select a regional center with **Weekday**, items inside that center's section or tagged with that center name are protected even when lecturers omit the word `Weekday`.

### 3. Group / Batch ID (Optional)
Leave blank to keep all batches in your campus/track, or narrow down to your exact group:

| Format | Example Input | What Stays Visible |
| :--- | :--- | :--- |
| **Batch Number** | `2` or `02` | `Batch 2`, `Batch 02`, `Batch 1 and 2`, `Batch 01 - 03` |
| **Decimal Sub-Group** | `01.02` or `1.2` | `Group 01.02`, `G1.2`, plus parent `Batch 1` items |
| **Business Sub-Group** | `Batch 2 Group 3` or `B2 G3` | `Batch 02 Group 03`, plus parent `Batch 2` items |
| **Full SLIIT Code** | `Y2.S1.WD.IT.01.02` | Extracts batch `1` & sub-group `2` automatically |

---

## Display Modes

- **Module Filter:** Master on/off switch for filtering.
- **Ghost Mode:** Fades non-matching items to muted opacity instead of hiding them, so you can still peek at other schedules.
- **Hide Submissions:** Hides assignment dropboxes (`modtype_assign`) while keeping lecture slides, assignment specs, and marking rubrics visible.
- **Dark Theme (Moon/Sun Icon):** Instant zero-FOUC warm-stone dark theme with a circular View Transitions ripple.

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/wiki/sidepanel-ghost-light.png" width="760" alt="Side Panel with Ghost Mode Active" style="border-radius: 8px; margin: 8px 0;" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/assets/wiki/hide-submissions-dark.png" width="760" alt="Hide Submissions Mode in Dark Theme" style="border-radius: 8px; margin: 8px 0;" />
</p>

---

## Advanced Settings

Expand **Advanced Settings** in the drawer to set custom rules or reset your profile:

- **Whitelist (Always Show):** Comma-separated keywords that are never hidden (e.g. `Prorata, Repeat, Mid Exam`).
- **Blacklist (Always Hide):** Comma-separated keywords that are always hidden (e.g. `Supplementary, Old Syllabus`).
- **Reset:** Click once to arm **`Confirm?`**, then click again to clear stored settings.
