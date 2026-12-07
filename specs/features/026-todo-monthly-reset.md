# 026 — Monthly reset of the To-Do's Chart done count
**Feature id:** 26   **Status:** approved   **Depends on:** 14, 16

## Purpose
The summary card on To-Do's Chart counts every item ever ticked done, so the number and
the completion percentage only grow. The owner wants the "how many tasks have been done"
section to reset each month, making the board a measure of this month's throughput rather
than a lifetime total. The Done tab still lists the full archive; only the summary resets.

## Owner's decisions
- The **done count and completion percentage reset at the start of each local calendar
  month**. `done` means items whose `doneAt` falls in the same local year and month as the
  current date.
- `open` keeps its existing meaning: every open item, regardless of age.
- The percentage is `done / (open + done)` for the current month, rounded; an empty board
  or a month with no done items is `0%`, never `NaN`.
- The Done tab's own list is **not** filtered by month; it remains the full archive. Its
  heading count may still report the full archive.
- No stored shape changes, no new key, no export version bump. The reset is a derived
  value from `doneAt`, which is already stored.
- The month boundary is local, matching every other date in the app.

## User stories
- As the owner, at the start of a new month the To-Do's Chart shows 0 done and 0% again.
- As the owner, items I completed earlier are still in the Done tab.
- As the owner, the summary reflects only this month's completions.

## Data touched
- Reads the existing `reminderWall` value only. No write path changes.
- No new localForage key, no export envelope change (stays `version: 8` from feature 25).

## Contract
```js
// src/lib/reminderWall.js — pure
chartSummary(wall, now = new Date()) -> {
  open,        // all open items
  done,        // archived items whose doneAt is in now's local year+month
  doneTotal,   // all archived items (for the Done tab heading)
  total,       // open + done (monthly scope)
  donePercent  // 0 when total is 0, else round(done / total * 100)
}
// An item with a missing or unparseable doneAt is not counted in `done`.
// `now` is supplied by the caller (App already holds a ticking clock).
```
- `TodoChartTab` passes the existing `now` prop into `chartSummary`.
- The summary card labels the reset explicitly, e.g. `N done this month`.

## UI states
- First day of a month with no completions yet: `0 done this month`, `0% complete`.
- A month with completions: the count and percentage reflect only that month.
- Done tab: unchanged list and full-archive count.
- Browser and device identical; no AI or network surface.

## Acceptance criteria
1. AC-1: `chartSummary(wall, now)` counts only archived items whose local `doneAt` month
   equals `now`'s local month; an item done last month or last year is excluded from `done`.
2. AC-2: `doneTotal` still counts every archived item, including earlier months, and `open`
   counts every open item.
3. AC-3: `donePercent` is `round(done / (open + done) * 100)` and is `0` when `open + done`
   is `0`, never `NaN`.
4. AC-4: An archived item with a missing, blank or unparseable `doneAt` is excluded from
   `done` and from `doneTotal` only if it has no valid done timestamp; it never throws.
5. AC-5: The local month is used, so an item done at 23:30 local on the last day of a month
   counts in that month even when its UTC date is the next month.
6. AC-6: `TodoChartTab` passes its `now` prop to `chartSummary` and renders the reset label
   (`done this month`), so the summary resets when the month changes.
7. AC-7: The Done tab list still includes items from earlier months; only the summary is
   monthly.
8. AC-8: No localForage key, stored field, settings default or export version changes.

## Out of scope
- Filtering or paginating the Done archive by month.
- Per-category monthly totals (the future Done grid groups by category, feature 27).
- Any change to open-item grouping, ticking done, undo or notifications.

## Open questions
None. "Reset every month" fixes the metric as the current local month.
