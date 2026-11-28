Technical overview of the multi-target build pipeline, the `0ms` anti-flash dark theme preloader, and background rule sync.

---

## Multi-Target Build Pipeline

All edits live in `src/` and compile into three distribution packages via `./build.sh`:

```mermaid
graph LR
    SRC[src/ Canonical Code] --> BUILD[build.sh]
    BUILD --> CWS[Chromium MV3 ZIP]
    BUILD --> AMO[Firefox MV3 ZIP]
    BUILD --> USR[Userscript .user.js]
```

| Target | Entrypoint | Storage & Sync |
| :--- | :--- | :--- |
| **Chromium (Chrome / Edge / Brave)** | `extension-main.js` + `service-worker.js` | `chrome.storage.sync` + `localStorage` cache |
| **Firefox (AMO)** | `manifest.firefox.json` (`gecko.id`) | `browser.storage.sync` + `localStorage` cache |
| **Userscript** | `userscript-main.js` | `GM_getValue` / `GM_setValue` + `localStorage` cache |

---

## Zero-FOUC Dark Theme & Circular Ripple

```mermaid
sequenceDiagram
    autonumber
    participant Page as Browser Paint (0ms)
    participant LS as localStorage Cache
    participant DR as Dark Reader Engine
    Page->>LS: Read sf_dark_mode & sf_config_cache
    LS-->>Page: Apply .sf-dark-mode-preload (#181a1b)
    Page->>DR: Transform Moodle Lambda2/Boost CSS
    Note over Page,DR: Course titles & submission rows stay synchronized
```

- **Pre-Paint Guard (`src/anti-flash.js`):** Runs at `document_start` to prevent white flashes, hide Moodle skeleton placeholders until styled, and hide uninitialized pages until the welcome modal or saved profile is ready.
- **Circular View Transitions Ripple:** Toggling Dark Mode captures a clean snapshot and expands a radial clip-path from the Moon/Sun button across the entire page.
- **Warm-Stone Palette & Contrast Fixes:** Keeps the SLIIT CourseWeb header crest clean via `mix-blend-mode: screen`, preserves yellow/green notice readability, and avoids expensive DOM-wide inline style clearing.

---

## 24-Hour Remote Rule Sync

`extension/service-worker.js` schedules a daily `chrome.alarms` check (`fetchRulesAlarm`) against [`rules.json`](https://github.com/dulithdivisekara/sliit-courseweb-cleaner/blob/main/rules.json) so new campus aliases and ignore keywords roll out automatically without waiting for store reviews.
