How [`src/shared-core.js`](https://github.com/dulithdivisekara/sliit-courseweb-cleaner/blob/main/src/shared-core.js) decides what to keep visible and what to filter on a Courseweb page.

---

## 6-Stage Decision Pipeline

```mermaid
flowchart TD
    A[Courseweb Activity / Section] --> S1{Configured & Not Moodle UI?}
    S1 -->|No| Keep1[Keep Visible]
    S1 -->|Yes| S2{Whitelist / Blacklist / Hide Submissions?}
    S2 -->|Whitelisted| Keep2[Keep Visible]
    S2 -->|Blacklisted or Dropbox| Hide1[Filter Item]
    S2 -->|Continue| S3{Other Campus Only?}
    S3 -->|Yes| Hide2[Filter Item]
    S3 -->|No| S4{Opposite Track WD/WE?}
    S4 -->|Yes| Hide3[Filter Item]
    S4 -->|No| S5{Different Batch / Sub-Group?}
    S5 -->|Yes| Hide4[Filter Item]
    S5 -->|No| S6[Filter Inner Multi-Links & Keep]
```

---

## Key Safeguards

1. **Double-Lock Onboarding:** Nothing is hidden until `isConfigured` is `true` and `Module Filter` is enabled.
2. **Moodle UI Protection:** Navigation bars, breadcrumbs, group selectors, and form inputs are never touched.
3. **Screen-Reader Sanitization:** Moodle 4.5 `.sr-only` / `.accesshide` prefixes (like `Select activity Notice`) are stripped before matching so they never trigger false positives.
4. **Core Material & Notice Guard:** Lecture slides, tutorials, lab sheets, rubrics, and exam announcements stay visible unless they explicitly target a single other campus or batch.
5. **Multi-Campus Directories:** Overview blocks listing 4 or more campuses (e.g., staff contact tables) are treated as universal and kept visible.

---

## Supported Campus Aliases

| Campus | Normalized Aliases & Common Typos |
| :--- | :--- |
| `Malabe` | `Malabe`, `MLB`, `Malabe Campus` |
| `Metro` | `Metro`, `Metropolitan`, `Colombo`, `Colombo Center` |
| `Kandy` | `Kandy`, `KDY`, `Kandy Center`, `Kandy Uni` |
| `Kurunegala` | `Kurunegala`, `Kurunegale`, `Kurunagala`, `KRN` |
| `Matara` | `Matara`, `Mathara`, `MTR`, `Matara Center` |
| `Jaffna` | `Jaffna`, `Northern Uni`, `Nothern`, `JFN`, `NU Group`, `NU Dataset` |
| `Curtin` | `Curtin`, `Curtin University` |
| `Deakin` | `Deakin`, `Deakin University` |

---

## Section Scoping & Multi-Link Blocks

- **Section-Scoped Context:** Dedicated sections (like `"Kandy Center"`) apply context only within that `li.section` boundary and reset at the next section or universal header (`Lectures`, `Tutorials`, `Labs`).
- **Inner Multi-Link Filtering:** When a single activity contains multiple cohort links (for example, `Batch 1`, `Batch 2`, and `Weekend` feedback links inside one card), each link row is filtered individually while keeping prose-only notices intact.
