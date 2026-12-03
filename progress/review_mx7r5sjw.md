# Review — task mx7r5sjw (feature 24 `note-title-and-live-time`)

**Verdict:** APPROVED
**Contract:** the owner task text (note title `New note - <task>`, and the time under it must follow
deleted or changed blocks), as refined in `specs/features/024-note-title-and-live-time.md`.
**Diff reviewed:** `aa34ba4..HEAD` (commits 9e4a080 and b889ef7). The code is in 9e4a080. b889ef7 only adds
the earlier review file and flips `feature_list.json` status.

## Gate

- `bash init.sh` ran the build and the tests, nothing skipped. Result: `Test Files 19 passed (19)`,
  `Tests 371 passed (371)`, then `[OK] build green, tests green, scope clean`.
- `npx vitest run tests/unit/noteTaskAndTime.test.js tests/unit/notes.test.js` gave 54 tests passed.
  Both files were green.
- `git status` is clean after the gate.

## Claims versus the diff

`progress/impl_note-title-and-live-time.md` matches the diff. The source changes are
`src/lib/notes.js` (+24: `taskAtCell`, `noteDisplayRange`) and `src/components/WeekTab.jsx`
(+8/-4: `openNoteAt` and the title). Tests are new in `tests/unit/noteTaskAndTime.test.js`. The rest is
spec, `feature_list.json` and progress files. No existing test was edited. No storage, export or settings
file was touched.

## Acceptance criteria (spec / feature_list AC-1…7)

| AC | PASS/FAIL | Evidence |
|---|---|---|
| AC-1 `taskAtCell` returns the task (retired included); null for empty, unknown id, out-of-grid | PASS | `src/lib/notes.js:58-66`. Tests in `tests/unit/noteTaskAndTime.test.js` cover a retired task, an empty cell, a `ghost` id, and indexes -1 and 336, all asserting values. |
| AC-2 live run under the pressed index beats the stored anchor | PASS | `notes.js:71-73`; the stored-anchor test asserts the live run and `not.toEqual` the stored range |
| AC-3 fallback to the run at `note.start`, then the stored start/end | PASS | `notes.js:74-77`; fallback test covers both branches with explicit values |
| AC-4 `note === null` gives the run, or null | PASS | `notes.js:74`; the null test (`noteTaskAndTime.test.js` ~58-61) asserts both outcomes |
| AC-5 title `New note - Sleep`, `Note - …`, `Edit note - …`; bare label with no task | PASS (source contract) | `WeekTab.jsx:415` builds the label from the mode plus `` noteDlg.taskName ? ` - ${…}` : "" ``. The regex source-contract test is the only proof; there is no render test, which the spec's Verification section allows. |
| AC-6 `openNoteAt` uses `taskAtCell(weekCells, tasks, index)` and `noteDisplayRange`; neither is stored in the note | PASS | `WeekTab.jsx:146-152, 164`. Name and range go only into `noteDlg` UI state. `saveNote` (`:203-208`) passes only `{id,start,end,text,at}` to `addNote`. The source test asserts the calls. |
| AC-7 no `taskId`, `audio` or key stored; no storage, export or settings change | PASS | `addNote` stored shape unchanged (`notes.js:109-116`). The diff touches no storage, export or settings file. `notes.test.js` is unchanged and green. |

## Owner task, behaviour check

- Title: pressing a Sleep block on a new note gives `New note - Sleep`. A Reading block gives
  `New note - Reading`. This is the exact text asked for.
- Live time: for an existing note, the range shown is the current same-category run under the pressed
  cell, not the range stored when the note was made. After painting or erasing blocks, the title range
  therefore follows the calendar. The `noteDisplayRange` tests prove the logic with changed cells.

## CHECKPOINTS

- [x] C1.1 init prints `[OK]`.
- [x] C1.2 Every AC names a test (AC-5 to AC-7 via source contract, see the observation below).
- [x] C1.3 No test was deleted or weakened; the only test change is the new file.
- [x] C1.4 New pure logic in `src/lib/notes.js` has unit tests, with success and failure/null cases.
- [x] C2.1 `init.sh` reports no feature in progress, so at most one was in flight.
- [x] C2.2 Every touched file is listed in the impl report.
- [x] C2.3 / C2.4 No change outside scope and no unrelated fix.
- [x] C3.1 / C3.2 No new storage access or setter use; the change is UI state only.
- [x] C3.3 `notes.js` stays pure, with no React, DOM or storage.
- [x] C3.4 N/A, no native access.
- [x] C4.1 JS/JSX only.
- [x] C4.2 to C4.5 N/A or unchanged: no new styles, icons, destructive action or entity id.
- [x] C5.1 / C5.2 N/A. No stored shape changed, so no `normalizeModel` change, no export bump and no migration.
- [x] C5.3 Nothing on the "Never touch" list was modified.
- [x] C5.4 No secret involved.
- [x] C6.1 to C6.4 Unaffected: the grid is still 336 cells, no category change, no AI surface, no data leaves the device.
- [x] C7.1 Web-only change, so `npm run build` is enough. Nothing under `android/` was touched.

## Required changes

None.

## Observations (non-blocking)

1. AC-5 has no render-level test. The title is proven by a source regex and the pure helpers. The device
   check named in the impl report (long-press a Sleep block and confirm `New note - Sleep`) is still owed
   by the owner.
2. The run is by category while the title names only the pressed task. A same-category run made of two
   tasks (say Reading then Writing under one category) shows the pressed task's name over the whole run's
   range. This is consistent with spec D1/D2 but may surprise the owner.
3. If the user deletes every block under an existing note, the dialog falls back to the stored range
   (spec AC-3) with no task suffix. The range is not "live" in that case, by design. The owner may
   want to know.
4. If a pressed cell inside a note's stored range now holds a different category, the dialog shows the
   new run's range and task name above the old note text. This is an edge case, not covered by the spec.
5. `feature_list.json` was set to `done` in commit b889ef7 by the orchestration round. Per AGENTS.md only
   the leader does that, after APPROVED; the review is now in place, so the status is consistent.
