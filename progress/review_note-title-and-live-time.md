APPROVED

# Review — feature 24 `note-title-and-live-time`

**Verdict:** APPROVED
**Spec:** `specs/features/024-note-title-and-live-time.md` · **Diff reviewed:** `HEAD~1..HEAD` (commit 9e4a080)

## Gate

- `npm test --silent` → `Test Files 19 passed (19)`, `Tests 371 passed (371)`.
- `bash init.sh` → same 19 files / 371 tests, then `-> no feature in progress` and
  `[OK] build green, tests green, scope clean`. Nothing was skipped (build and tests both ran).

## Acceptance criteria

| AC | Result | Evidence |
|---|---|---|
| AC-1 `taskAtCell` returns the task (retired included); null for empty / unknown id / out of grid | PASS | `src/lib/notes.js:58-66`; tests `tests/unit/noteTaskAndTime.test.js:19-23` (idx 44 = retired `old`), `:25-31` (empty, `ghost`, -1, 336, undefined cells), `:33-35` (day 1) |
| AC-2 live run under the pressed index beats stored anchor | PASS | `notes.js:71-73`; test `noteTaskAndTime.test.js:40-46` (stored 30–48, result 40–43, explicit `not.toEqual`) |
| AC-3 fallback: run at `note.start`, else stored start/end | PASS | `notes.js:74-77`; test `noteTaskAndTime.test.js:49-55` (both branches asserted with values) |
| AC-4 `note === null` → run or null | PASS | `notes.js:74`; test `noteTaskAndTime.test.js:58-61` |
| AC-5 title `New note - Sleep` / `Note - …` / `Edit note - …`; bare label when no task | PASS (source contract, as the spec's Verification section allows) | `src/components/WeekTab.jsx:415` (mode label + `` noteDlg.taskName ? ` - ${…}` : "" ``); test `noteTaskAndTime.test.js:75-80`. Rendered title needs the device check the spec already names |
| AC-6 `openNoteAt` uses `taskAtCell(weekCells, tasks, index)` and `noteDisplayRange`; stores neither in the note | PASS | `WeekTab.jsx:146-152` (name and range go only into `noteDlg` UI state); `saveNote` (`WeekTab.jsx:~201-210`) still passes only `{id,start,end,text,at}` to `addNote`; test `noteTaskAndTime.test.js:83-87` |
| AC-7 no `taskId`/`audio`/key in the note writer; no storage/export/settings change | PASS | `addNote` stored shape unchanged (`notes.js:109-116`); diff touches no storage/export/settings file; test `noteTaskAndTime.test.js:90-94`; existing `tests/unit/notes.test.js` unchanged and green |

## Specific confirmations

- **No test weakened:** `git diff HEAD~1 HEAD --stat -- tests/unit/notes.test.js` is empty; the only test change is the new `noteTaskAndTime.test.js`.
- **No storage/export shape change:** the diff touches only `notes.js`, `WeekTab.jsx`, the new test, spec, `feature_list.json`, and progress files. No `storage.js`, `normalizeModel`, or export-version change; none needed.
- **Task name is display-only:** `taskName` is set only on the `noteDlg` state object (`WeekTab.jsx:147,152,164`); `saveNote` never reads it; `addNote` builds its stored object from an explicit field list.
- **One feature in progress:** `feature_list.json` has 0 `in_progress`; feature 24 is `in_review`. `init.sh` reports "no feature in progress" (≤1 satisfied).
- **Purity:** the new helpers in `notes.js` use no React, DOM, storage, or clock.

## Checkpoints

- [x] C1.1 `init.sh` prints `[OK]` (POSIX equivalent of `init.ps1`).
- [x] C1.2 Every AC names a test (table above); AC-5…7 are source contracts, as the spec states.
- [x] C1.3 No test deleted, skipped, or weakened.
- [x] C1.4 New pure logic in `src/lib/notes.js` has unit tests (success and failure cases for both helpers).
- [x] C2.1 At most one `in_progress` feature (none; 24 is `in_review`).
- [x] C2.2 Touched files are listed in the impl report. `progress/current.md` was also touched and is not listed (see Observations; it is the live scratchpad).
- [x] C2.3 Source changes stay within `notes.js` and `WeekTab.jsx`.
- [x] C2.4 No unrelated fix in the diff.
- [x] C3.1 No direct localForage access added.
- [x] C3.2 No state-setter changes beyond the existing `setNoteDlg`.
- [x] C3.3 `src/lib/notes.js` stays pure.
- [x] C3.4 N/A, no native access.
- [x] C4.1 JS/JSX only.
- [x] C4.2 No new Tailwind strings; the existing title div is reused.
- [x] C4.3 N/A.
- [x] C4.4 N/A, no destructive action added.
- [x] C4.5 N/A, no new entity ids.
- [x] C5.1 No stored shape change, so no `normalizeModel` or version bump is needed.
- [x] C5.2 N/A, nothing to migrate; existing notes keep their `start`/`end` and are still handled.
- [x] C5.3 No "Never touch" item modified (`"ambitions"` instance, appId, Ambition category).
- [x] C5.4 No secret path touched.
- [x] C6.1 Grid constants untouched (336 / 48).
- [x] C6.2 Ambition category untouched.
- [x] C6.3 No AI surface change.
- [x] C6.4 No network added.
- [x] C7.1 Web-only; build is green via `init.sh`. No `android/` change, so C7.2 and C7.3 are N/A.

## Required changes

None.

## Observations (non-blocking)

1. The implementation commit also adds `specs/features/024-…md` and edits `feature_list.json`. Those are spec-writer lane files under HERMES.md §3. The spec is marked `approved` and the impl report discloses it, so I treat this as the spec-writer phase sharing the commit. The orchestrator should confirm the lane check per phase.
2. `progress/current.md` was modified but is not listed in the impl report's "What changed" section.
3. AC-5/AC-6 are regex source contracts, not rendered tests. This is accepted by the spec's Verification section, but a device check is still outstanding: Sleep block → `New note - Sleep`; repaint or erase a cell, long-press again, and confirm the range follows.
4. Behaviour to be aware of: for an existing note, the title names the task under the pressed cell, so pressing a different task within a note's stored range yields that task's name. This is consistent with D1/D2.
