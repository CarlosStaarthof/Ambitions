# Implementation — feature 27: Done tab one-page three-per-row grid

**Spec:** `specs/features/027-todo-done-grid.md` (approved)
**Status:** implemented, awaiting independent review

## What changed

- `src/lib/reminderWall.js`: new pure `doneGroups(wall)`. It selects archived items
  (`doneAt` present), groups them in the wall's category order, newest `doneAt` first
  with stable ties, and appends one `Uncategorized` group (created only when needed) for
  items whose category is gone. Categories with no done items are dropped; an empty or
  malformed wall returns `[]`; the input is never mutated. Mirrors `chartGroups`.
- `src/components/TodoChartTab.jsx`: the `view === "done"` branch now maps
  `doneGroups(reminderWall)` into one section per category (colour dot, name, count) with
  a `grid grid-cols-3 gap-2` of compact boxes. Each box shows the item text (wrapping,
  struck through), any to-do date/time label, the done date, and the existing 24-hour
  `Undo` control (still not armed). No edit/delete control. The `doneTotal` heading and
  empty state are unchanged; the Open view and its `sm:grid-cols-2` layout are untouched.
- `tests/unit/todoChart.test.js`: added `doneGroups` coverage for AC-1…AC-4 (wall order,
  newest-first and stable ties, a single Uncategorized group, empty groups dropped,
  malformed/empty walls, non-mutation) and a source-read test for AC-5/AC-6/AC-8
  (`doneGroups` mapping, `grid-cols-3`, group colour/count, no management or armed
  control). The old feature-26 source-read assertion that the Done tab filters inline was
  updated to assert it shapes the same full archive through `doneGroups`.

## Unchanged / out of scope

- No stored shape, localForage key, settings default or export version change (still
  `version: 8`). No AI or network surface.
- Open view grouping and layout unchanged.
- Device-only check AC-7 (long word/URL wraps, no horizontal scroll at 390 px) remains
  outstanding; web build is identical.

## Gate

`npm test --silent` → 20 files, 398 tests, all green.
`bash init.sh` → see below.
