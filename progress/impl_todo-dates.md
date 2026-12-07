# Implementation — feature 25 `todo-dates`

Spec: `specs/features/025-todo-dates.md`
Status: implemented, gate green; awaiting independent review. Device rendering check
(start/end date inputs and the combined label at 390 px) still outstanding.

## What changed

- `src/lib/time.js`
  - New pure `normalizeOptionalDate(value)`: keeps a real `YYYY-MM-DD`, rejects wrong
    shapes and impossible days (`2026-02-30`, month 13), returns `null` otherwise.
    Idempotent. The module still imports only `./seed`.
- `src/lib/reminderWall.js`
  - Imports `normalizeOptionalDate` from `./time`.
  - `normalizeReminderWall` preserves valid `startDate`/`endDate`, drops invalid ones,
    omits the keys when absent, and stays idempotent / non-mutating.
  - `withTimes` became `withSchedule`, writing/clearing all four optional schedule keys.
  - `addReminder` / `editReminder` accept `startDate`/`endDate`; existing error codes
    unchanged.
  - New `todoDateLabel(item)` (`"12 Mar – 14 Mar"`, `"from …"`, `"until …"`) and
    `todoWhenLabel(item)` (date + time combined). `todoTimeLabel` unchanged.
- `src/lib/todoTimes.js`
  - Imports `normalizeOptionalDate`.
  - New `scheduledAt(item, from)`: a dated to-do fires once at its local date+time and
    never rolls forward; an undated timed to-do keeps `nextStartAt` (feature 21); a date
    with no time schedules nothing.
  - `plannedTodoAlerts` now uses `scheduledAt`; id rule unchanged.
- `src/components/ReminderWallTab.jsx`
  - New and edit forms have optional Start date / End date `type="date"` inputs; state is
    wired through the wall helpers and cleared on save.
  - Post-its show `todoWhenLabel`. Copy says dates and times are optional and the start
    alert lands on the start date when one is set.
- `src/components/TodoChartTab.jsx`
  - Open cards and done cards show `todoWhenLabel` (date + time).
- `src/components/DataTab.jsx`
  - Export `version: 8` (was 7); same fields. Older files import undated.

## Tests

- New `tests/unit/todoDates.test.js` (17 tests): `normalizeOptionalDate`, wall normalise /
  add / edit / clear, labels, `scheduledAt`, `plannedTodoAlerts`, export version and the
  no-new-key/no-permission source checks.
- Version pins updated 7 → 8 in `tests/unit/{unrecordedNudge,tasks,notes,morningDigest,
  reminderWall,todoTimes,reminders}.test.js`. The `todoTimes` AC-11 assertion now expects
  `todoWhenLabel`; the older-file import loop now includes version 7. No test was deleted
  or skipped.
- Gate: `npm test --silent` → 20 files, 388 tests; `bash init.sh` → `[OK]`.

## Notes / deferred

- Features 26 (`todo-monthly-reset`) and 27 (`todo-done-grid`) have specs and are
  `spec_ready`; they are the remaining parts of this owner goal.
- Web-only change: `npm run build` covers it. No `cap:sync` needed for the web build, but
  the installed APK needs a rebuild to see the new inputs.
