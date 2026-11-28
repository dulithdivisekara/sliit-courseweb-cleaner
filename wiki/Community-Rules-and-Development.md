Guide for updating community filtering rules (`rules.json`), building packages, and running tests.

---

## Community Heuristic Rules (`rules.json`)

Campus aliases, partner university keywords, and universal ignore tokens live in [`rules.json`](https://github.com/dulithdivisekara/sliit-courseweb-cleaner/blob/main/rules.json). Merged updates are fetched automatically by installed extensions within 24 hours.

```json
{
  "version": "1.2",
  "ignoreKeywords": ["notice", "rescheduled", "exam", "timetable", "guideline", "repeat", "prorata"],
  "campusAliases": {
    "Malabe": ["malabe", "mlb"],
    "Metro": ["metro", "metropolitan", "colombo"],
    "Matara": ["matara", "mathara", "mtr"],
    "Kandy": ["kandy", "kdy", "kandy uni"],
    "Kurunegala": ["kurunegala", "kurunegale", "kurunagala", "krn"],
    "Jaffna": ["jaffna", "northern", "nothern", "northern uni", "jfn", "nu"]
  },
  "partnerKeywords": ["curtin", "deakin"]
}
```

---

## Project Layout

```text
sliit-courseweb-cleaner/
├── src/                  # Canonical source (anti-flash.js, shared-core.js, extension-main.js, userscript-main.js, shared-styles.css, darkreader.js)
├── extension/            # Synced MV3 workspace (manifests, service-worker.js, icons)
├── dist/                 # Built Chromium ZIP, Firefox ZIP, and .user.js
├── tests/                # Unit & manifest verification tests
├── wiki/                 # GitHub Wiki markdown source
├── site/                 # Landing page & privacy policy (sliit-courseweb-cleaner.dulith.me)
├── build.sh              # Multi-target build script
└── rules.json            # Community heuristic dictionary
```

> [!NOTE]
> Always edit files in `src/`, then run `npm run build` to regenerate `extension/` and `dist/`.

---

## Build & Test Locally

```bash
# 1. Build Chromium, Firefox, and Userscript packages
npm run build

# 2. Run syntax checks and unit tests
npm test
```

## Contributing

1. Fork the repository and branch from `dev` (`git checkout -b fix/my-improvement`).
2. Make your changes in `src/` or `rules.json` and run `npm run build && npm test`.
3. Open a Pull Request targeting `dev`.
