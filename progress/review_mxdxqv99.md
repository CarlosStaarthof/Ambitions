# Review — mxdxqv99 (features 28 settings-categories, 29 overview-section)

**Verdict:** APPROVED

Contract: owner task text + `specs/features/028-settings-categories.md` and
`029-overview-section.md`. Diff reviewed: `8b24d60..HEAD` (2 commits, 10 files).

## Gate
`bash init.sh` (the file is not executable: `./init.sh` gives "Permission denied") → build green,
22 test files / 412 tests passed, `[OK] build green, tests green, scope clean`. Nothing was skipped.
`git status` clean after the run.

## Claims vs diff
`progress/current.md` claims: SettingsTab wired with the category bar; AppMenu gets Overview first;
App renders BalanceTab under `overview`, WeekTab directly under `plan`, `planSub` removed; no
stored-shape change. All confirmed in the diff (`src/App.jsx`, `src/components/AppMenu.jsx`,
`src/components/SettingsTab.jsx`). `grep` finds no leftover `planSub`/`setPlanSub` in `src`.
`DataTab.jsx` is not in the diff and still has `version: 8`.

## Feature 28 — Settings categories
| AC | Result | Evidence |
|---|---|---|
| 1 CATEGORIES order + default "ai" | PASS | `SettingsTab.jsx:16-22`, `:235` `useState("ai")`; test `settingsCategories.test.js:9-26` |
| 2 Bar with a button per category, active highlighted by id | PASS | `SettingsTab.jsx:25-37`, `:269` ; test `:29-36` |
| 3 AI card only when `category === "ai"`, default | PASS | `SettingsTab.jsx:271` (`{category === "ai" && (`) to `:353`; test `:39-45` |
| 4 RemindersCard only on notifications | PASS | `SettingsTab.jsx:355`; test `:48-52` |
| 5 LongPressCard only on features | PASS | `SettingsTab.jsx:357`; test `:55-59` |
| 6 DataTab only on data, same props | PASS | `SettingsTab.jsx:359-376` (diff only wraps it; props unchanged); test `:62-67` |
| 7 No shape/key/version change; files touched limited | PASS | Test `:70-76`; DataTab untouched, still `version: 8` |
| 8 `npm test` passes incl. source-read test | PASS | Gate: `settingsCategories.test.js` 7 tests green |

## Feature 29 — Overview section
| AC | Result | Evidence |
|---|---|---|
| 1 `ITEMS` first = overview/Overview/LayoutDashboard, order kept | PASS | `AppMenu.jsx:1,6`; tests `overviewSection.test.js:10-19`, `menuOrder.test.js:15-24` |
| 2 `SECTION_LABEL.overview` | PASS | `App.jsx:22`; tests `overviewSection.test.js:22-24`, `menuOrder.test.js:59` |
| 3 BalanceTab only under `overview`, same props | PASS | `App.jsx:129-131`; test `overviewSection.test.js:27-47` checks all 10 props |
| 4 WeekTab direct under `plan`, no SubTabs/BalanceTab | PASS | `App.jsx:133-135`; test `:50-56` |
| 5 `planSub`/`setPlanSub` gone, no Week/Balance label pair | PASS | `App.jsx:35-39` (removed); test `:59-63` |
| 6 Default section "plan" | PASS | `App.jsx:36`; test `:66-68` |
| 7 No shape/key/version change | PASS | `App.jsx` diff has no storage code; test `:71-73` |
| 8 `npm test` passes incl. updated menu tests + new test | PASS | Gate: `overviewSection.test.js` 7 and `menuOrder.test.js` 4 green |

## CHECKPOINTS
- [x] C1.1 gate prints `[OK]` (via `bash init.sh`).
- [x] C1.2 every AC has a named test (above).
- [x] C1.3 no test deleted/skipped; `menuOrder.test.js` only extended for the sixth entry.
- [x] C1.4 no new `src/lib/` logic, so N/A.
- [x] C2.1 `init.sh` reports no feature in progress (28 and 29 are `in_review`).
- [ ] C2.2 No `progress/impl_<feature>.md` exists for 28/29. Files touched are listed only in
  `progress/current.md`, and that list omits `feature_list.json` and `menuOrder.test.js`. Process gap, non-blocking (see observations).
- [x] C2.3 scope: only SettingsTab, App, AppMenu, tests, specs, feature_list, current.md changed.
- [x] C2.4 no unrelated fixes.
- [x] C3.1–C3.4 no storage/native/lib changes; presentational only.
- [x] C4.1–C4.5 JS/JSX; `LayoutDashboard` from lucide-react; reuses existing amber tab styling; no new ids or destructive actions.
- [x] C5.1–C5.4 no stored-shape change, export stays v8, "Never touch" list unaffected.
- [x] C6.1–C6.4 week and Ambition untouched; AI card is the same card, unchanged, so AI-off behaviour is unchanged. No new network.
- [x] C7.1 web-only, `npm run build` is enough. No `android/` changes.

## Required changes
None.

## Observations (non-blocking)
1. The implementer did not write `progress/impl_mxdxqv99.md` (or `impl_settings-categories.md` / `impl_overview-section.md`). The leader should have one written, with the full file list, before marking 28/29 `done`.
2. `init.sh` is not executable (`./init.sh` → Permission denied), though AGENTS.md says to run it that way. It works with `bash init.sh`.
3. Tests for both features are source-read (regex on JSX), as the specs asked. They prove the wiring is present, not that it renders. A render test would be stronger if one is ever added.
4. The category bar uses `flex-wrap` buttons rather than the app's `SubTabs` component. It is visually close and acceptable under the spec ("same amber accent").
5. Spec 029 defers renaming "Plan & Balance" even though it no longer contains Balance. The owner may want a follow-up for that.
