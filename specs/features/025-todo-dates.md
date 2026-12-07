# 025 — Optional start and end date on a to-do, with the start alert anchored to it
**Feature id:** 25   **Status:** approved   **Depends on:** 11, 21

## Purpose
A to-do can currently carry an optional start/end clock time but no calendar date, so a
dated commitment cannot be written down: "renew the passport by 12 March" has nowhere to
go. This feature adds an optional local start date and end date (`YYYY-MM-DD`) beside the
existing optional times, and makes a start alert fire on that date instead of repeating
daily. Because the wall item shape gains two fields, the export version moves from 7 to 8.

## Owner's decisions
- Start date and end date are **optional** calendar dates, `YYYY-MM-DD` on the device's
  local calendar. They are never required, may be cleared, and are stored only when valid.
- Dates are **independent** of times: a to-do may have neither, one date, both dates, a
  time, or any combination. No ordering rule is enforced between start and end (a range is
  a note to the owner, not a scheduled interval).
- The existing optional times keep their meaning. Absent date keys mean "not dated".
- A to-do's start alert is **anchored to the start date when one is present**: it fires
  once, at that local date and start time, and only while that instant is still strictly
  ahead. Once it passes, nothing is re-planned. A start date with no start time schedules
  nothing (the date is information, not an alarm).
- A to-do with a start time but **no start date** keeps the feature-21 behaviour: one alert
  at the next local occurrence of that clock time, re-derived on every sync.
- The end date never schedules anything.
- The export envelope becomes **version 8**. Older `version: 4`–`7` files still import; a
  to-do without the new fields is an undated to-do.
- No new localForage key, no new permission, no exact alarm, no AI surface.

## User stories
- As the owner, I can give a to-do a start date and an end date, or leave either empty.
- As the owner, I can attach an optional time to those dates and see both on the card.
- As the owner, a to-do dated for next Friday with a 09:00 start alerts once on that Friday
  at 09:00, not every morning until then.
- As the owner, clearing a date removes it from the stored item, not just the form.

## Data touched
- `reminderWall.items[]` gains optional `startDate` and `endDate`, each a `"YYYY-MM-DD"`
  string. Absent means the to-do has no date on that side; the keys are removed when a date
  is cleared, not stored as `null`.
- No new localForage key. `settings` is unchanged.
- `DataTab` exports `version: 8` with the same field list.

## Contract
```js
// src/lib/time.js — still imports only ./seed
normalizeOptionalDate(value) -> "YYYY-MM-DD" | null
  // A real calendar date is kept zero-padded; anything else (wrong shape, month 13,
  // 31 Feb, a non-string) is null. Idempotent.

// src/lib/reminderWall.js — pure; still imports only ./time
addReminder(wall, { id, categoryId, text, at, startTime, endTime, startDate, endDate }) -> { wall, error }
editReminder(wall, id, { categoryId, text, at, startTime, endTime, startDate, endDate }) -> { wall, error }
  // valid dates are stored; absent, blank or invalid dates are omitted (an edit clears
  // that key). Every other field and error code is unchanged.
todoDateLabel(item) -> string     // "12 Mar 2026 – 14 Mar 2026" | "from 12 Mar 2026" | "until 14 Mar 2026" | ""
todoWhenLabel(item) -> string     // date and time combined, e.g. "12 Mar 2026, 09:00–10:00"

// src/lib/todoTimes.js — pure; imports only ./time and ./reminders
scheduledAt(item, from) -> Date | null
  // startTime invalid -> null. startDate valid -> that local date+time, only if strictly
  // after `from`; else null. No startDate -> nextStartAt(startTime, from).
plannedTodoAlerts(items, from) -> [{ id, sourceId: "todo", at, title, body }]
  // one entry per open item whose scheduledAt is non-null
```
- `normalizeReminderWall` normalizes both dates on load and after import, keeps valid
  values, drops invalid ones, and stays idempotent and non-mutating.
- `scheduledAt` builds the instant from local date parts (so the wall-clock time survives a
  DST transition). A dated occurrence at or before `from` returns `null` — a dated to-do
  never rolls forward to the next day.
- `plannedTodoAlerts` keeps feature 21's id rule: `notificationIdFor("todo:" + item.id, at,
  key)` with the occurrence instant and `updatedAt` in the key, so a date, time or text
  edit replaces a pending alarm instead of leaving a stale one.
- The alert goes through `filterQuietOccurrences` before `syncReminders`, exactly like the
  other sources.

## UI states
- The new-reminder card gains two optional `type="date"` inputs, **Start date** and **End
  date**, above the existing time inputs; all four start empty.
- The edit form gains the same two date inputs, pre-filled from the item; clearing an input
  and saving removes that key.
- Wall post-its and To-Do's Chart cards show the combined date/time range when any is set.
- With a start time set on device and permission not yet granted, the permission is
  requested once; denial still saves the to-do and its schedule, scheduling nothing.
- Browser: dates save as data; no notification is scheduled.

## Acceptance criteria
1. AC-1: `normalizeOptionalDate` returns `"2026-03-12"` for `"2026-03-12"`, and `null` for
   `""`, `null`, `undefined`, `"2026-3-12"`, `"2026-13-01"`, `"2026-02-30"`, `"nope"` and
   a non-string; it is idempotent and `time.js` gains no import.
2. AC-2: `normalizeReminderWall` preserves valid `startDate`/`endDate`, drops invalid ones
   without dropping the item, leaves an item with neither field without those keys, returns
   a deep-equal wall when run twice over dated data, and does not mutate its input.
3. AC-3: `addReminder` stores supplied valid dates, omits keys for absent, blank or invalid
   dates, and still returns `text-empty` and `category-missing` unchanged; it does not
   mutate its input.
4. AC-4: `editReminder` can set, change and clear either date: a valid value replaces it, a
   blank or invalid value removes the key, and `createdAt`, `doneAt`, `id`, the other date
   and any times supplied in the same call are preserved; existing error codes are
   unchanged.
5. AC-5: `todoDateLabel` yields both dates as `"<start> – <end>"`, start only as
   `"from <start>"`, end only as `"until <end>"`, and `""` for neither; it uses the local
   formatted date and never throws on malformed input.
6. AC-6: `todoWhenLabel` combines the date range and time range with `", "` when both are
   present and returns whichever is present when only one is; it is `""` when neither is.
7. AC-7: `scheduledAt` for an open item with `startDate` today and `startTime` strictly in
   the future returns that local instant; the same item with a past or equal instant
   returns `null`; the next day it still returns `null` (a dated alert does not roll
   forward). A start date with no time returns `null`.
8. AC-8: `scheduledAt` for an item with no `startDate` equals `nextStartAt(startTime,
   from)` — feature 21's daily behaviour is unchanged.
9. AC-9: `plannedTodoAlerts` returns exactly one entry per open item whose `scheduledAt` is
   non-null, excludes done items, items with no start time and dated items whose instant
   has passed, and stays sorted by `at`.
10. AC-10: Two open items with different ids get different alert ids; the same item and same
    dated occurrence gets the same id across calls; editing the date, the time or the text
    yields a different id so the pending alarm is replaced. Every id is a positive integer
    in range.
11. AC-11: The new-reminder and edit forms expose both optional `type="date"` inputs and
    save them through the wall helpers; wall post-its and chart cards render the combined
    date/time label. (Device for rendering at 390 px.)
12. AC-12: `DataTab` writes `version: 8`; `version: 4` through `7` files still import; a
    wall round trip preserves `startDate`/`endDate`, and an imported to-do lacking them is
    undated.
13. AC-13: `useStore` still reads and writes exactly the eight existing localForage keys,
    no permission or manifest entry is added, no exact-alarm access is introduced, and no
    AI provider or key is read by any part of this feature.

## Out of scope
- Enforcing `endDate >= startDate`, all-day events, repeat rules, due-time reminders,
  snooze, notification actions, custom sounds.
- Changing the wall's categories, ordering, archive, deletion or undo behaviour.
- Any change to the reflection, unrecorded-nudge, digest or morning-digest sources.
- A migration rewrite on load: absent date keys already mean "no date".
- The monthly reset of the done count (feature 26) and the Done grid (feature 27).

## Open questions
None. The owner asked for a start and end date with optional time; anchoring an existing
start alert to the start date is the direct consequence of the date being the commitment.
