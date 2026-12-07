# Review — feature 26 `todo-monthly-reset` (re-review after test repair)

**Verdict:** APPROVED

Spec: `specs/features/026-todo-monthly-reset.md`. Report: `progress/impl_todo-monthly-reset.md`
("Review repair (round 4)"). The previous round returned CHANGES_REQUESTED for AC-5 only (the test
used one instant for both `doneAt` and `now`). That test is now discriminating. All 8 ACs are proven.

## Gate
- `npm test --silent` -> 20 files, **398** tests passed.
- `bash init.sh` -> `[OK] build green, tests green, scope clean` ("no feature in progress").
- `TZ=America/New_York`, `TZ=Pacific/Auckland`, `TZ=UTC` on `tests/unit/todoChart.test.js` -> 30/30 each.
- `git diff --stat -- src android package.json` is empty and `git diff --stat src/lib/reminderWall.js`
  is empty: the repair changed no source.
- Working tree changes: `tests/unit/todoChart.test.js`, `progress/impl_todo-monthly-reset.md`, `progress/current.md`
  (plus the review files). Nothing else.

## Repair verification (AC-5)
- `tests/unit/todoChart.test.js:163-181`: `nowAt = new Date(2026, 9, 31, 12, 0, 0)`.
  - Case 1: `doneAt` = 23:30 local on 31 Oct -> `done` 1, `doneTotal` 1 ("late on 31 Oct counts in October").
  - Case 2: `doneAt` = 00:30 local on 1 Nov -> `done` 0, `doneTotal` 1 ("00:30 on 1 Nov is excluded").
  - `now` and `doneAt` are distinct instants in both cases.
- **Mutation proof.** I copied `src`, `tests`, `package.json` and `vite.config.js` to `/tmp/opencode/scratch26`
  (symlinked `node_modules`) and replaced the local getters at `reminderWall.js:200` with
  `getUTCFullYear`/`getUTCMonth`. Results:
  - `TZ=America/New_York` -> **1 failed**, 29 passed: `chartSummary > uses the local month at a month boundary, not the UTC month`.
  - `TZ=Pacific/Auckland` -> **1 failed**, 29 passed: the same test.
  - `TZ=UTC` -> 30/30 pass. Expected, because local and UTC coincide there.
  - The scratch copy was deleted. The real tree was never mutated: `git diff --stat src/lib/reminderWall.js` is empty.
- Real code: 30/30 under New_York, Auckland and UTC.

## Acceptance criteria
| AC | Result | Evidence |
|---|---|---|
| AC-1 | PASS | `reminderWall.js:200` compares local `getFullYear()`/`getMonth()` of `doneAt` with `now`. Test `todoChart.test.js:147-160` (this month / last month / last year -> `done` 1). |
| AC-2 | PASS | `doneTotal` increments for every valid archived item (`reminderWall.js:198`). `open` is `activeReminders(items).length` (`:188`). Tests `:159` (`doneTotal` 3), `:134-143` (`open` 2). |
| AC-3 | PASS | `reminderWall.js:205-206`: `total === 0 ? 0 : Math.round(done/total*100)`. Tests: 33% (`:143`), 100% (`:158`, `:203`), empty and `undefined` wall -> exact zero object (`:197-201`). |
| AC-4 | PASS | `reminderWall.js:194-197` skips a falsy `doneAt` and NaN-parsing values. Test `:183-195`: blank, `"not a date"`, valid -> `done` 1, `doneTotal` 1, no throw. |
| AC-5 | **PASS (now proven)** | Code: local getters at `:200`. Test `:163-181` with distinct `now`/`doneAt` instants and both boundary cases. Fails against the `getUTC*` mutant in New_York and Auckland (evidence above). |
| AC-6 | PASS | `TodoChartTab.jsx:21` `chartSummary(reminderWall, nowDate)`. `:93` renders `{done} done this month`. Tests `todoChart.test.js:308-316` (regex) and `:319-323` (`toContain("done this month")`). |
| AC-7 | PASS | `TodoChartTab.jsx:23` builds `doneGroups(reminderWall)` with no month filter. `:38,44` use `doneTotal` for the empty check and heading. Tests `:328-332` and `:73-127` (`doneGroups` includes earlier-month items). |
| AC-8 | PASS | `git diff eff1262~1 eff1262 -- src/lib/storage.js src/hooks src/components/DataTab.jsx android package.json` is empty. `DataTab.jsx:22` still has `version: 8`. Test `:347` asserts no key/export/AI/network change. |

## Specific checks
- **Tests deleted/skipped/weakened:** `git diff -U0 tests/` for this repair touches only the AC-5 test (`@@ -163,5 +163,6`). It is strengthened: one assertion pair becomes two, with distinct instants. No `skip` or `only` added. No other test file differs.
- **No source changed in the repair:** `git diff --stat` lists only `tests/unit/todoChart.test.js` and two `progress/` files.
- **Local month on both sides:** `reminderWall.js:200` uses local getters for `doneAt` and `now`, so a UTC mismatch cannot hide.
- **Malformed input:** `timeMs` yields NaN for bad input and the item is skipped. A NaN `now` gives `done` 0 and still a finite percent. No path throws.
- **Findings contradicting the spec for the owner:** none new. Observation 2 below is carried over from the previous review for the owner's information.

## Checkpoints
- [x] C1.1 `init.sh` prints `[OK]`.
- [x] C1.2 Every AC has a proving test. AC-5 is now discriminating (mutation-verified).
- [x] C1.3 Nothing deleted, skipped or weakened. The repair strengthens one test.
- [x] C1.4 `chartSummary` has success, empty and malformed-input tests.
- [x] C2.1 No feature is `in_progress` (`init.sh`: "no feature in progress").
- [x] C2.2 Touched files match the report (`reminderWall.js`, `TodoChartTab.jsx`, `todoChart.test.js`, progress files).
- [x] C2.3 / C2.4 Scope clean. This repair touches the test only.
- [x] C3.1 No component reads or writes storage. `TodoChartTab` stays prop-driven.
- [x] C3.2 No state setter added. The change is read-only.
- [x] C3.3 `reminderWall.js` stays pure; its only import is `./time`.
- [x] C3.4 No native access.
- [x] C4.1-C4.5 JS/JSX only. No new ids, destructive actions or charts.
- [x] C5.1 No stored shape change, so no bump needed (`version: 8` unchanged).
- [x] C5.2 No migration needed (derived value from the stored `doneAt`).
- [x] C5.3 / C5.4 "Never touch" list and secrets untouched.
- [x] C6.1-C6.4 No change.
- [x] C7.1 Web-only; build covered by `init.sh`. C7.2 / C7.3 N/A (`android/` untouched).

## Required changes
None.

## Observations (non-blocking)
1. The impl report's "Tests" section still says 393 in one line and then 398 in the same sentence. The gate is 398. Cosmetic.
2. (Carried over; owner may want to rule.) A truthy but unparseable `doneAt` such as `"not a date"` is excluded from `doneTotal` per AC-4, yet the Done list may still render it. Real data cannot hold one, because `normalizeReminderWall` drops bad dates.
3. AC-6/AC-7 are source-read tests, which is the repo's established pattern. The label's rendering at 390 px belongs to the pending device checks.
4. The mutation proof was run in a scratch copy. Re-running it against HEAD is optional if `reminderWall.js:200` changes later.
