# Implementation — 026 monthly reset of the To-Do's Chart done count

**Feature:** 26 `todo-monthly-reset`   **Spec:** `specs/features/026-todo-monthly-reset.md`
**Status:** in_review (not self-approved)

## What changed

- `src/lib/reminderWall.js` — `chartSummary(wall, now = new Date())`:
  - `open`: every open item (unchanged).
  - `done`: archived items whose `doneAt` parses to the same **local** year+month as
    `now`.
  - `doneTotal`: every archived item with a valid `doneAt` (all months) for the Done tab
    heading.
  - `total = open + done`; `donePercent = total === 0 ? 0 : round(done / total * 100)`.
  - Missing, blank or unparseable `doneAt` is skipped; it never throws.
  - `now` is a parameter, so the caller's ticking clock drives the reset. Still pure,
    still imports only `./time`.
- `src/components/TodoChartTab.jsx`:
  - `chartSummary(reminderWall, nowDate)` — the existing `now` prop the App already ticks.
  - Summary card label: `N done this month`.
  - Done view heading and empty check use `doneTotal`; the archive list still renders
    every archived item regardless of month (AC-7).

## Acceptance criteria

- AC-1 — `done` compares local `doneAt` year+month to `now`; earlier months excluded.
- AC-2 — `doneTotal` counts all archived; `open` counts all open.
- AC-3 — `donePercent` formula, `0` on empty, never `NaN`.
- AC-4 — invalid/blank/missing `doneAt` excluded from `done` and `doneTotal`.
- AC-5 — local month used, so a 23:30 last-day completion stays in that month.
- AC-6 — component passes `nowDate` and renders `done this month`.
- AC-7 — Done tab list unfiltered by month.
- AC-8 — no key, stored field, settings default or export version change.

## Tests

`tests/unit/todoChart.test.js` (25): this-month vs earlier months, `doneTotal`,
local month boundary, malformed timestamps, empty/100% cases, and source-read checks for
the `now` wiring and the `done this month` label.

Gate: `npm test --silent` → 20 files, 393 tests passed (after feature 27 landed: 398).
`bash init.sh` → `[OK]`.

## Review repair (round 4)

Reviewer `CHANGES_REQUESTED` (`progress/review_todo-monthly-reset.md`): code correct, but the
AC-5 test used the same instant for `doneAt` and `now`, so a UTC-based month function also
passed. `tests/unit/todoChart.test.js:162-182` now uses a distinct `now` (12:00 on 31 Oct)
against `doneAt` 23:30 on 31 Oct (expect `done` 1) and 00:30 on 1 Nov (expect `done` 0).
Verified: passes under `TZ=America/New_York`, `Pacific/Auckland` and `UTC`; fails against a
`getUTC*` mutant in both non-UTC zones. Source unchanged; gate re-run
`npm test --silent` → 20 files, 398 tests; `bash init.sh` → `[OK]`.

## Not done

- Device/browser render of the new label — bundled with the pending 390 px checks.
- Feature 27 (Done tab three-per-row grid) — next round; the spec is ready.
