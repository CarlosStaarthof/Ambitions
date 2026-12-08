# Current session

## Active task — Settings categories + Overview (round 2)

**Owner goal:** (1) Organize Settings into categories: AI (landing), Notifications,
Features (week-note hold time and future toggles), Your data (import/export). (2) Add a
top-level **Overview** section and move the Balance view out of Plan & Balance.

- **028 settings-categories — in_review.** Spec `specs/features/028-settings-categories.md`.
  Round 1 declared `CATEGORIES`/`CategoryBar`/`category` state; round 2 wires them:
  `SettingsTab.jsx` renders the bar and restricts each card to its category
  (`ai`/`notifications`/`features`/`data`). Test `tests/unit/settingsCategories.test.js` (7).
- **029 overview-section — in_review.** Spec `specs/features/029-overview-section.md`.
  `AppMenu.jsx` gains `Overview` (first, `LayoutDashboard`); `App.jsx` renders
  `BalanceTab` under `section === "overview"`, renders `WeekTab` directly under `plan`,
  drops the Week/Balance sub-tabs and `planSub`. Default landing stays `plan`.
  Tests: updated `tests/unit/menuOrder.test.js`, new `tests/unit/overviewSection.test.js`
  (7).
- Gate: `npm test --silent` → 22 files, 412 tests; `npm run build` green.
- No stored-shape change; export stays `version: 8`.

---

**Date:** 2026-11-25
**Goal (owner):** Ambitions — Notifications v2. In Settings > Notifications:
1. Unrecorded-time nudge: toggle, gap 1h default (1h/1.5h/2h), one nudge per gap,
   message adapts, resets when a block is recorded.
2. Quiet hours 23:00–07:00 editable, suppress all notifications.
3. To-dos get optional start and end time; start time schedules a local notification.
4. Morning digest 08:00 editable + toggle, listing open to-dos with no time.
Use Capacitor Local Notifications, reschedule on app open and data change, ask Android
13+ permission, keep the monthly reflection reminder, bump the export version if the
to-do schema changes.

**Work split (owner goal → features):**
- 19 `notifications-preferences` — **done** (round 1). Quiet hours + filtered plan +
  data-change rescheduling. Review: `progress/review_notifications-preferences.md`.
- 20 `unrecorded-nudge` — **in_review** (round 2, approved by reviewer).
- 21 `todo-times` — **in_review** (round 3, reviewer APPROVED, device checks pending).
  Start/end on wall items, start alert, export v7. Review:
  `progress/review_todo-times.md`.
- 22 `morning-digest` — **in_review** (round 4). Open to-dos with no start time, 08:00
  editable + toggle, quiet-filtered. Spec `specs/features/022-morning-digest.md`; report
  `progress/impl_morning-digest.md`.

Features 11, 12, 13 and 15 remain `in_review` (device checks pending). 14, 16 and 19
are `done`.

## Round 1 — notification preferences and quiet hours (feature 19, done)

- `src/lib/time.js`: `normalizeClock`, `minutesOfClock`, `normalizeQuietHours`,
  `inQuietHours` (pure, start inclusive / end exclusive, wrap-safe, disabled and
  `start === end` mean no window).
- `src/lib/reminders.js`: `filterQuietOccurrences(plan, quietHours)` — new array, order
  kept, input untouched. Module still imports only `./time`.
- `src/lib/useStore.js`: `DEFAULT_SETTINGS.quietHours = { enabled: true, start:
  "23:00", end: "07:00" }`; normalized on load and on every `setSettingsP` write.
- `src/components/SettingsTab.jsx`: card renamed Notifications; Quiet hours switch +
  two `type="time"` inputs; copy says all notifications are silenced in the window and
  it may cross midnight.
- `src/App.jsx`: plan filtered through `filterQuietOccurrences` before `syncReminders`;
  effect re-runs on `reminderWall`/`weeks` in addition to the existing deps.
- Tests: `tests/unit/quietHours.test.js` (20). Gate: `npm test --silent` → 13 files,
  297 tests; `bash init.sh` → `[OK]`.
- No stored-shape change beyond `settings`, so no export version bump (still `version:
  6`, `settings` never exported).

## Round 2 — unrecorded-time nudge (feature 20, in_review)

- Spec `specs/features/020-unrecorded-nudge.md` written and approved by the owner's
  four requests; implementation report `progress/impl_unrecorded-nudge.md`.
- `src/lib/nudge.js`: pure `normalizeUnrecorded`, `nudgeGapText`,
  `lastRecordedBlockEnd`, `unrecordedNudge`; scans stored weeks for the latest painted
  30-min block and schedules the nudge at `lastRecordedEnd + gap` (or immediately when
  overdue / never recorded).
- One nudge per gap via `settings.unrecorded.lastNudgedGapStart` + `lastNudgedAt`;
  recording a block moves the marker. A nudge silenced by quiet hours is not marked.
- `notificationIdFor(source, at, key?)` keeps frozen reflection ids; the nudge ids key
  on the gap marker.
- Settings → Notifications: Unrecorded time toggle, 1 h / 1.5 h / 2 h select, copy.
- `App.jsx` merges the nudge into the plan before `filterQuietOccurrences` and
  persists the marker only when it survives the quiet filter.
- Tests: `tests/unit/unrecordedNudge.test.js` (23). Gate: 14 files, 320 tests;
  `bash init.sh` → `[OK]`.
- No export version bump: only `settings` changed and it is not exported.

## Round 3 — optional to-do times and start alert (feature 21, in_review)

- Spec `specs/features/021-todo-times.md`; report `progress/impl_todo-times.md`.
- `src/lib/time.js`: `normalizeOptionalClock` (valid `HH:MM`, else `null`).
- `src/lib/reminderWall.js`: optional `startTime`/`endTime` on wall items; add/edit set,
  change and clear them; `hasTodoTime`, `todoTimeLabel`; load normalisation keeps valid
  times and drops invalid ones.
- `src/lib/todoTimes.js` (new, pure): `nextStartAt` (today if strictly ahead, else
  tomorrow; local parts survive DST) and `plannedTodoAlerts` (one entry per open timed
  item, id from `notificationIdFor("todo:" + id, at)`, sorted).
- ReminderWallTab: optional Start/End inputs in the new and edit forms; permission asked
  at the moment a start time is saved; post-it shows the range. TodoChart card shows it.
- `App.jsx`: todo alerts join the plan before `filterQuietOccurrences` (and before the
  nudge); the existing `reminderWall` dep re-plans on wall edits.
- `DataTab.jsx`: export envelope `version: 7`, same fields. Existing version-pin tests
  updated to 7. The wall test that forbade any notification import now forbids scheduling
  calls only — the view must ask permission, App still owns scheduling.
- Tests: `tests/unit/todoTimes.test.js` (17). Gate: 15 files, 337 tests;
  `bash init.sh` → `[OK]`. Reviewer required one fix: the alert id now also encodes the
  occurrence and `updatedAt`, so a same-day start-time or text edit re-schedules instead
  of leaving the old alarm pending; spec AC-8 amended, re-review APPROVED.

## Round 4 — morning digest (feature 22, in_review)

- Spec `specs/features/022-morning-digest.md`; report
  `progress/impl_morning-digest.md`.
- `src/lib/morningDigest.js` (new, pure): `normalizeDigest`, `digestItems`,
  `plannedMorningDigest`. One entry at the next local occurrence of the configured time;
  body lists each open untimed to-do; id encodes the occurrence and listed content so an
  edited list replaces the pending alarm instead of leaving a stale body.
- `DEFAULT_SETTINGS.digest = { enabled: false, time: "08:00" }`; normalised on load and
  on every settings write. Still eight localForage keys.
- Settings → Notifications: Morning digest toggle (permission at intent), editable time,
  copy. `App` merges the digest into the plan before quiet hours.
- Tests: `tests/unit/morningDigest.test.js` (15). Gate: 16 files, 352 tests;
  `bash init.sh` → `[OK]`.
- No export bump: only `settings` changed and it is never exported.

## Next round (planned)

- Review feature 22 and the accumulated device checks for 20, 21 and 22. No new
  Notifications v2 source remains.
- Device checks accumulate for the end of the goal (delivery with app backgrounded,
  permission prompt when a start time is first set or the digest/nudge is enabled).

## Still open from the earlier goal

- Feature 17 `app-language` remains blocked on the owner's language list and AI answer
  template. Do not guess either.

## New owner goal (2026-11-25) — main menu order (feature 18)

**Goal:** drawer order becomes Plan & Balance, To-Do's Chart, Vision Board, Records,
Settings.

- Spec `specs/features/018-menu-order.md` (was referenced by `feature_list.json` but
  missing); report `progress/impl_menu-order.md`.
- `src/components/AppMenu.jsx`: reordered `ITEMS` only. Labels, ids, icons and every
  other component unchanged. No stored shape, key or export version touched.
- `tests/unit/menuOrder.test.js` (4) asserts the order, one occurrence per label, the
  unchanged ids and the unchanged header-label mapping in `App.jsx`.
- Status `pending` → `in_review`. Gate: `npm test --silent` → 17 files, 356 tests;
  `bash init.sh` → `[OK]`.
- Remaining: reviewer approval; then the leader marks feature 18 `done`. Web-only change,
  so no `cap:sync` and no device check beyond opening the drawer.

## New owner goal (2026-11-25) — Records groups tabs by section (feature 23, round 1 of 5)

**Goal:** Records contains information about the other tabs; its sub-tabs are named after
the section they serve. Tasks and Questions fall under **Plan & Balance**, and the old
**Reminders** sub-tab becomes **To-Do's**. Vision Board is named as a future example.

- Spec `specs/features/023-records-tabs.md`; report `progress/impl_records-tabs.md`.
- `src/App.jsx`: Records top-level tabs `Plan & Balance` / `To-Do's`; `Tasks` and
  `Questions` nested under Plan & Balance; `Manage` / `Archive` nested under To-Do's with
  `ReminderWallTab` unchanged. `SubTabs` gained an optional `nested` flag (dims/indents
  the inner bar only). New local state `recordsSub` (default `plan`).
- `tests/unit/recordsTabs.test.js` (6) asserts the arrays, mounts, unchanged menu/header
  labels, no storage surface and both nested bars. `tests/unit/todoChart.test.js` updated
  where it pinned the old flat `Tasks / Questions / Reminders` array; intent unchanged.
- Status `pending` → `in_review`. Gate: `npm test --silent` → 18 files, 362 tests;
  `bash init.sh` → `[OK]`.
- Round 2: independent reviewer `APPROVED` (`progress/review_records-tabs.md`), all six
  ACs proven, gate re-run green (18 files, 362 tests, `[OK]`). Leader marked feature 23
  `done`; no code changed this round.
- Deferred: a Vision Board sub-tab inside Records, until it has a management surface.
- Device check still only reading the two tab levels at 390 px; web-only, no `cap:sync`.

## New owner goal (2026-12-03) — note title names the task, range follows blocks (feature 24, round 1 of 5)

**Goal:** a long-press new note title reads `New note - <task>` (e.g. `New note - Sleep`),
and the time under the title reflects the current blocks, so deleting/changing a block
changes the shown range.

- Spec `specs/features/024-note-title-and-live-time.md`; report
  `progress/impl_note-title-and-live-time.md`.
- `src/lib/notes.js`: new pure `taskAtCell(cells, tasks, at)` and
  `noteDisplayRange(cells, tasks, note, at)` — current run under the pressed cell, then
  the run at the note's start, then the stored anchor. Retired tasks still resolve.
- `src/components/WeekTab.jsx`: `openNoteAt` resolves the pressed task name and the live
  range; the dialog title appends ` - <taskName>` for new, view and edit modes. The task
  name is display-only and never written into a note.
- `tests/unit/noteTaskAndTime.test.js` (9). Gate: 19 files, 371 tests;
  `bash init.sh` → `[OK]`. Status `pending` → `in_review`.
- Round 2: independent reviewer `APPROVED` (`progress/review_note-title-and-live-time.md`),
  AC-1…7 proven, gate re-run green (19 files, 371 tests, `[OK]`). Leader marked feature 24
  `done`; no code changed this round.
- Device check still outstanding: open a Sleep block, change the run, long-press again and
  confirm the title and range update; no `cap:sync` needed for the web build but the
  installed APK needs a rebuild to see it.

## New owner goal (2026-12-07) — to-do dates, monthly reset, Done grid (round 1 of 5)

**Goal (owner):**
1. When adding a reminder in Records > To-Do's, add Dates (a start date and an end date)
   with the time still optional.
2. On To-Do's Chart, the "how many tasks have been done" section resets every month.
3. Done on To-Do's becomes one page, a grid of three boxes per row, grouped by category
   (including Uncategorized).

**Work split (goal → features):**
- 25 `todo-dates` — **in_review** this round (implemented, reviewer APPROVED, gate green;
  device rendering pending). Spec `specs/features/025-todo-dates.md`; report
  `progress/impl_todo-dates.md`; review `progress/review_todo-dates.md`.
- 26 `todo-monthly-reset` — **in_review** this round (implemented, gate green). Spec
  `specs/features/026-todo-monthly-reset.md`; report
  `progress/impl_todo-monthly-reset.md`.
- 27 `todo-done-grid` — **in_review** this round (implemented, gate green). Spec
  `specs/features/027-todo-done-grid.md`; report `progress/impl_todo-done-grid.md`.

### Round 1 — to-do dates (feature 25)

- `src/lib/time.js`: `normalizeOptionalDate` (real `YYYY-MM-DD` or null).
- `src/lib/reminderWall.js`: optional `startDate`/`endDate` on wall items; `withSchedule`
  writes/clears all four optional schedule keys; `todoDateLabel` + `todoWhenLabel`.
- `src/lib/todoTimes.js`: `scheduledAt` anchors a dated to-do's start alert to its own
  date+time (fires once, never rolls forward); undated timed items keep feature 21's daily
  rule; `plannedTodoAlerts` uses it.
- `ReminderWallTab.jsx`: two optional `type="date"` inputs in the new and edit forms;
  post-its show the combined label. `TodoChartTab.jsx`: open and done cards show it.
- `DataTab.jsx`: export `version: 8`; versions 4–7 still import undated.
- Tests: `tests/unit/todoDates.test.js` (17); version pins updated 7 → 8 across seven test
  files. Gate: `npm test --silent` → 20 files, 388 tests; `bash init.sh` → `[OK]`.
- Independent reviewer APPROVED 25 (`progress/review_todo-dates.md`), all 13 ACs proven,
  gate re-run green. Only the 390 px device render remains (AC-11).
- Next round: implement 26 (monthly reset) then 27 (Done grid). Device checks accumulate
  for the end of the goal (date inputs + labels at 390 px).


### Round 2 — monthly reset of the done count (feature 26)

- `src/lib/reminderWall.js`: `chartSummary(wall, now)` now scopes `done` to the item's
  local `doneAt` year+month, keeps `doneTotal` for the whole archive, and bases
  `donePercent` on `open + done` for the current month. Missing/unparseable `doneAt` is
  ignored, never thrown on. Pure; `now` supplied by the caller.
- `src/components/TodoChartTab.jsx`: passes the existing `now` prop in, shows
  `N done this month`, and the Done tab's heading/empty state use `doneTotal` so the
  archive list itself is unchanged.
- Tests: `tests/unit/todoChart.test.js` updated for the new shape plus monthly-boundary,
  malformed-timestamp and source-read coverage (25). Gate: `npm test --silent` → 20
  files, 393 tests.
- Next round: implement 27 (Done tab grouped three-per-row grid).

### Round 3 — Done tab one-page three-per-row grid (feature 27)

- `src/lib/reminderWall.js`: new pure `doneGroups(wall)` — archived items grouped in wall
  category order, newest `doneAt` first (stable ties), one `Uncategorized` group for
  orphans created only when needed, empty groups dropped, malformed/empty wall → `[]`,
  input never mutated.
- `src/components/TodoChartTab.jsx`: `view === "done"` renders one section per group
  (colour dot, name, count) with a `grid grid-cols-3 gap-2` of compact boxes showing text,
  date/time label, done date and the existing unarmed 24-hour Undo; `doneTotal` heading and
  empty state unchanged; Open view untouched.
- Tests: `tests/unit/todoChart.test.js` +5 (30 total) for `doneGroups` AC-1…AC-4 and the
  done-grid source read AC-5/6/8; the obsolete inline-filter assertion updated. Gate:
  `npm test --silent` → 20 files, 398 tests; `bash init.sh` → `[OK]`.
- Remaining: independent reviewer passes for 26/27 and the accumulated device checks
  (date inputs + labels at 390 px, done grid word-wrap AC-7).

### Round 4 — independent reviews of 26 and 27; feature 26 test repair

- Feature 27 `todo-done-grid`: independent reviewer **APPROVED**
  (`progress/review_todo-done-grid.md`), all 9 ACs, gate 20 files / 398 tests, `[OK]`.
  AC-7 (390 px word-wrap) is source-PASS with device render outstanding. Non-blocking notes
  only (box also shows the to-do date label; impl report tail; feature_list acceptance blank).
- Feature 26 `todo-monthly-reset`: first review **CHANGES_REQUESTED**
  (`progress/review_todo-monthly-reset.md`) — code correct but the AC-5 test used the same
  instant for `doneAt` and `now`, so a UTC-based month function also passed. Repaired
  `tests/unit/todoChart.test.js:162-182`: distinct `now` (31 Oct 12:00) vs `doneAt` 23:30
  on 31 Oct (done 1) and 00:30 on 1 Nov (done 0); verified it fails against a `getUTC*`
  mutant under `America/New_York` and `Pacific/Auckland`, passes on the real code. No source
  change; gate 20 files / 398 tests, `[OK]`. Re-review **APPROVED**
  (`progress/review_todo-monthly-reset.md`): the repaired test fails under a `getUTC*`
  mutant in both non-UTC zones and all AC-1…AC-8 are now proven.
- All three owner requests (25 dates, 26 monthly reset, 27 Done grid) now have independent
  `APPROVED` reviews and a green gate. Remaining for the leader: mark 25/26/27 `done` after
  the owner's approval; device checks outstanding (date inputs + labels at 390 px, done
  grid word-wrap AC-7).

### Round 5 — final full-gate pass (no source change)

- Ran the full gate on the reviewed tree: `bash init.sh` → build green, `npm test --silent`
  **20 files / 398 tests** all passing, `-> no feature in progress`, and
  `[OK] build green, tests green, scope clean`. Nothing was skipped.
- No source, test, `android/`, package or store file changed this round; the working tree
  matches the two APPROVED reviews (`progress/review_todo-monthly-reset.md`,
  `progress/review_todo-done-grid.md`) and 25's (`progress/review_todo-dates.md`).
- All three owner requests are implemented, tested and independently approved:
  25 date inputs + `startDate`/`endDate` + dated start alert (export v8), 26 done count
  scoped to the local month with `doneTotal` kept for the archive, 27 Done as one-page
  `grid-cols-3` groups by category incl. `Uncategorized`.
- Out of my lane / not doable here: the leader marks 25/26/27 `done` after the owner's
  approval; the 390 px device renders (date inputs + labels; long-word wrap in a Done box)
  need a rebuilt APK (`npm run build` + `cap:sync` is web-only otherwise).
