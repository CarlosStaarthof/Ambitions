# 024 — Note title names the task and the range tracks the calendar

**Feature id:** 24   **Status:** approved   **Depends on:** 12, 15

## Purpose

The note dialog only says “New note” / “Note” and a time range that was frozen when the
dialog opened. The owner cannot tell which task the note belongs to, and after changing
the blocks under an existing note the range shown is the old one. This feature names the
task in the dialog title and derives the displayed range from the calendar as it is now.

## Owner's decisions

- **D1. The title names the pressed task.** A new note reads `New note - <task name>`
  (for example `New note - Sleep`, `New note - Reading`); view and edit read `Note - …`
  and `Edit note - …`. When the pressed cell resolves to no task the suffix is omitted.
- **D2. Display follows the calendar, storage stays anchored.** The range under the title
  is the current same-category run under the pressed cell, recomputed at open time. If
  that cell no longer resolves, the note's stored `start`/`end` is shown instead. The
  stored note object keeps its existing `start`/`end`; this feature changes only what is
  displayed, so the feature-12 anchor rule and every overlap rule are untouched.
- **D3. No new data, storage key or export field.** The task name is resolved at open time
  from `weeks[weekKey].cells` and the task list; it is never written into the note.

## User stories

- As a user, when I long-press a block to write a note I can see which task it is about.
- As a user, after I change or erase blocks, opening the note shows the current run time
  rather than the time from when the note was first created.

## Data touched

No stored shape change. The existing `weeks[...].notes` entries and every other key are
unchanged. No export version bump.

## Contract

`src/lib/notes.js` gains two pure helpers:

```js
taskAtCell(cells, tasks, at) → task | null
// Resolves the task painted at half-hour index `at` (0…335) from the supplied cells and
// task list, retired tasks included. null for an empty, unknown or out-of-grid cell.

noteDisplayRange(cells, tasks, note, at) → { start, end }
// The range to show for a note (or a new note when `note` is null). Uses the current
// same-category run under `at` when one exists; otherwise the run at `note.start`; when
// neither exists falls back to the note's stored start/end. A new note with no run still
// returns null (the caller refuses to open the editor).
```

`src/components/WeekTab.jsx` resolves `taskAtCell` and `noteDisplayRange` in `openNoteAt`
and renders the dialog title as the mode label plus ` - <taskName>` when a name exists.

## UI states

- Empty/new note on a filled cell: title `New note - Sleep`, range = current run.
- Existing note after its blocks changed: title names the task now under the pressed
  cell, range = current run; if the note start is erased, the stored range is shown.
- Press on an empty cell with no note: unchanged (one line, no dialog).
- No AI, no notification and no dictation behaviour changes.

## Acceptance criteria

- AC-1: `taskAtCell` returns the task object painted at the supplied index, including a
  task carrying `retired: true`; it returns `null` for an empty cell, an id in no task,
  and an index outside `0…335`.
- AC-2: `noteDisplayRange` returns the current same-category run under the pressed index
  even when that differs from the note's stored `start`/`end`.
- AC-3: when the pressed index no longer resolves to a task, `noteDisplayRange` returns
  the current run at the note's stored `start` if that cell still resolves, otherwise the
  note's stored `start`/`end` unchanged.
- AC-4: `noteDisplayRange(cells, tasks, null, at)` returns `null` when `at` has no
  resolvable run, and the run when it does.
- AC-5: A new-note dialog title is `New note - Sleep` for a pressed Sleep block, and the
  same rule supplies `Note - …` and `Edit note - …`; with no resolvable task the title is
  the bare mode label.
- AC-6: `openNoteAt` resolves the task name from `taskAtCell(weekCells, tasks, index)` and
  the displayed range from `noteDisplayRange`; it stores neither in the note object.
- AC-7: The note writer still stores no `taskId`, `audio` or key field; no localForage
  key, export envelope or settings default changes.

## Out of scope

- Moving a stored note when its blocks change (the anchor rule stays).
- Editing the range by dragging or by selecting blocks.
- Notes that span categories, midnight or more than one day.
- Any AI, dictation, notification or Balance change.

## Verification

Pure halves of AC-1…AC-4 are proven by `tests/unit/noteTaskAndTime.test.js` against
`src/lib/notes.js`. The wiring halves of AC-5…AC-7 are source contracts over
`src/components/WeekTab.jsx` and `src/lib/notes.js`. Rendered title and range still need a
device check; this repo has no component tests.
