# Review — branch hermes/mxdp07cq (features 25 `todo-dates`, 26 `todo-monthly-reset`, 27 `todo-done-grid`)

**Verdict:** APPROVED

Contract: the owner task (1 dates with optional time on a new to-do; 2 monthly reset of the
done count on To-Do's Chart; 3 Done as a one-page, three-per-row grid by category incl.
Uncategorized), as specified in `specs/features/025-…027-*.md`. Reports:
`progress/impl_todo-dates.md`, `impl_todo-monthly-reset.md`, `impl_todo-done-grid.md`.

## Gate
- `bash init.sh` → 20 files, **398 tests passed**; `[OK] build green, tests green, scope clean`
  ("no feature in progress"; no step skipped).
- `git status` clean; diff `fb2bcdc..HEAD` touches 7 src files, tests, specs 025–027,
  `feature_list.json`, `progress/*`. No `android/`, `package.json` or manifest change.
  Every src/test file is listed in the impl reports (the version-pin test edits 7→8 are listed in impl 025).

## Owner requirements → code
| Req | Result | Evidence |
|---|---|---|
| (1) start/end date, optional time, on new reminder | PASS | `ReminderWallTab.jsx` new form date inputs (`:261-265`) beside the existing optional time inputs; `addReminder` takes `startDate/endDate` (`reminderWall.js` `withSchedule`); label `todoWhenLabel` on post-its and chart cards |
| (2) done count resets monthly | PASS | `reminderWall.js` `chartSummary(wall, now)` counts only same local year+month `doneAt`; `TodoChartTab.jsx:21` passes `nowDate`; label `done this month` |
| (3) Done = one page, 3 per row, by category incl. Uncategorized | PASS | `doneGroups` (`reminderWall.js` ~153-175) + `TodoChartTab.jsx` done branch `grid grid-cols-3 gap-2` per category section, Uncategorized group for orphans |

## Acceptance criteria

### Feature 25 (`tests/unit/todoDates.test.js`)
| AC | PASS/FAIL | Evidence |
|---|---|---|
| 1 | PASS | `time.js:117-127`; test `:22-37` (valid, bad shapes, 31 Feb, month 13, idempotent, import list) |
| 2 | PASS | `reminderWall.js:89-97`; test `:41-58` |
| 3 | PASS | `withSchedule`/`addReminder`; test `:60-74` (stored, omitted, errors, no mutation) |
| 4 | PASS | `editReminder`; test `:76-92` |
| 5 | PASS | `todoDateLabel`; test `:94-102` (range / from / until / "" / malformed). Same-day collapse (`:105`) is extra behaviour not in the spec — see observations |
| 6 | PASS | `todoWhenLabel`; test `:111-117` |
| 7 | PASS | `todoTimes.js` `scheduledAt`; test `:121-141` (future, equal, next day null, date w/o time null, DST) |
| 8 | PASS | test `:143-148` |
| 9 | PASS | test `:150-163` |
| 10 | PASS | test `:165-181` |
| 11 | PASS (device render outstanding, as the spec allows) | source-read test `:185-195`: 4 `type="date"` inputs, helpers wired, label rendered in wall and chart |
| 12 | PASS | `DataTab.jsx:22` `version: 8`; test `:197-212` |
| 13 | PASS | test `:214-227` (eight keys, no exact-alarm/AI strings, manifest) |

### Feature 26 (`tests/unit/todoChart.test.js`)
| AC | PASS/FAIL | Evidence |
|---|---|---|
| 1 | PASS | `chartSummary`; test `:134-161` |
| 2 | PASS | `:147-161` (`doneTotal`, `open`) |
| 3 | PASS | `:134`, `:197-210` (rounding, 0% empty, 100%) |
| 4 | PASS | `:183-195` (invalid/blank/missing `doneAt` skipped, no throw) |
| 5 | PASS | `:163-181` distinct `now` vs `doneAt`; local-month behaviour (previous round's weakness repaired) |
| 6 | PASS | `:319-325` (`chartSummary(reminderWall, nowDate)`, `done this month`) |
| 7 | PASS | `:328-333` full archive via `doneGroups`, heading from `doneTotal` |
| 8 | PASS | `:347-352`; no key/version change |

### Feature 27 (`tests/unit/todoChart.test.js`)
| AC | PASS/FAIL | Evidence |
|---|---|---|
| 1 | PASS | `:73-86` |
| 2 | PASS | `:73-97` (newest-first, stable ties) |
| 3 | PASS | `:100-111` (one Uncategorized group, only when needed) |
| 4 | PASS | `:114-127` (empty dropped, `[]`, non-mutation) |
| 5 | PASS | `:336-345` (`doneSections.map`, `grid grid-cols-3`, colour/count) |
| 6 | PASS | `TodoChartTab.jsx` done card: text, colour border, `Done <date>`, Undo when `canUndoReminder`, no edit/delete; test `:301-306`, `:336-345` |
| 7 | PASS (device check outstanding, as the spec allows) | markup uses `min-w-0`, `break-words`, `grid-cols-3`; not verifiable in jsdom |
| 8 | PASS | `:341-344` no `useArmed`/`window.confirm`/`deleteReminder`; no storage change |
| 9 | PASS | Open branch untouched in diff; `:308-316` still pins `sm:grid-cols-2` |

## CHECKPOINTS
- [x] C1.1 gate `[OK]` · [x] C1.2 every AC maps to a test above · [x] C1.3 no test deleted/skipped (version pins 7→8 updated, assertion of `todoTimeLabel` moved to `todoWhenLabel`; all still assert values) · [x] C1.4 new pure helpers (`normalizeOptionalDate`, `doneGroups`, `scheduledAt`, labels) have success and failure tests
- [x] C2.1 gate reports no feature in progress (all three `in_review`) · [x] C2.2 files match the reports · [x] C2.3/C2.4 no unrelated change
- [x] C3.1 components use props, no localForage · [x] C3.2 `setReminderWallP` used · [x] C3.3 `src/lib` stays pure (time.js imports only `./seed`, asserted) · [x] C3.4 N/A
- [x] C4.1–C4.2 JS/JSX, existing `card`/`inputCls` reused · [x] C4.3 lucide icons · [x] C4.4 Done view has no destructive action · [x] C4.5 N/A (no new entity)
- [x] C5.1 stored shape gains optional dates; normalised in `normalizeReminderWall`; export bumped to 8 · [x] C5.2 older v4–v7 files import undated, tested (`todoDates.test.js:197-212`) · [x] C5.3 nothing from "Never touch" · [x] C5.4 no secrets
- [x] C6.1–C6.4 untouched; no AI surface added
- [x] C7.1 web-only (`npm run build` in the gate); no `android/` change, no `cap:sync` needed

## Required changes
None.

## Observations (non-blocking)
1. `chartSummary` skips archived items with an unparseable `doneAt` from `doneTotal`, whereas `doneGroups`/`archivedReminders` (`reminderWall.js:125-129`) include any item with a truthy `doneAt`. For a hand-edited/corrupt `doneAt` the Done heading count can be lower than the boxes shown (and "Nothing done yet" can sit above a non-empty grid if all done items are corrupt). Reachable only with malformed data; consider aligning in a follow-up.
2. `todoDateLabel` collapses identical start/end to one date; AC-5 doesn't state this. Spec-writer should add a line (already noted in the earlier feature-25 review).
3. Device checks (date inputs and post-it label at 390 px; long-word wrap in the three-column Done grid; installed APK needs rebuild to see new inputs) remain outstanding, as every report states.
4. AC-5 of spec 026 is only truly exercised under a non-UTC timezone; the earlier round verified it under `America/New_York`/`Pacific/Auckland`.
