# Implementation — feature 24 `note-title-and-live-time`

**Spec:** `specs/features/024-note-title-and-live-time.md`
**Owner goal:** the note dialog title should read `New note - <task name>`, and the time
under it must follow the current blocks (deleting or changing a block changes the range).

## What changed

1. `src/lib/notes.js`
   - `taskAtCell(cells, tasks, at)` resolves the task painted at a half-hour index from
     the supplied cells and full task list (retired tasks included); `null` for empty,
     unknown or out-of-grid cells.
   - `noteDisplayRange(cells, tasks, note, at)` returns the current same-category run
     under the pressed index, then the run at the note's stored start, then the stored
     anchor. With `note` null it returns the run or `null`.
2. `src/components/WeekTab.jsx`
   - `openNoteAt` resolves `taskName` with `taskAtCell(weekCells, tasks, index)` and the
     displayed range with `noteDisplayRange(...)` for an existing note.
   - Dialog title is now `<mode label> - <taskName>` when a name resolves
     (`New note - Sleep`, `Note - Reading`, `Edit note - Sleep`).
   - The note object itself is still text plus its time anchor; the task name is display
     only and never stored.
3. `tests/unit/noteTaskAndTime.test.js` (new, 9 tests) — pure AC-1…4 and source contracts
   for AC-5…7.
4. `specs/features/024-note-title-and-live-time.md`, `feature_list.json` (feature 24).

No stored shape, localForage key, export envelope or settings default changed, so no
export version bump.

## Acceptance criteria

| AC | Where proven |
|---|---|
| 1 `taskAtCell` | `noteTaskAndTime.test.js` first three tests |
| 2 live run wins | `noteDisplayRange` stored-anchor test |
| 3 fallback to start then anchor | `noteDisplayRange` fallback test |
| 4 new note with no run | `noteDisplayRange` null test |
| 5 title suffix | source-contract test on `WeekTab.jsx` |
| 6 wiring | source-contract test on `openNoteAt` |
| 7 no new data/storage | source-contract test; existing `notes.test.js` guards |

## Verification

```
npm test --silent → 19 files, 371 tests passed
bash init.sh      → [OK]
```

Device check still needed: open a Sleep block with a task selected, confirm the title
reads `New note - Sleep`, change the run (erase or repaint a cell), long-press again and
confirm the range under the title reflects the new blocks.
