# Review — feature 27 `todo-done-grid`

**Verdict:** APPROVED

Spec: `specs/features/027-todo-done-grid.md`. Report: `progress/impl_todo-done-grid.md`.
Reviewed commit: `3bb0783` (Round 3), working tree clean.

## Gate
- `npm test --silent` → 20 files, 398 tests passed (matches the expected 20 / 398).
- `bash init.sh` → 20 files, 398 tests passed; `-> no feature in progress`;
  `[OK] build green, tests green, scope clean`. Nothing was skipped.
- `git diff --stat 9a68def~1..HEAD -- android package.json src/lib/useStore.js src/lib/storage.js`
  is empty: no manifest, dependency, store or storage change.
- Files touched by round 3 (`git show 3bb0783 --stat`): `src/components/TodoChartTab.jsx`,
  `src/lib/reminderWall.js`, `tests/unit/todoChart.test.js`, plus harness bookkeeping
  (`feature_list.json` 27 `spec_ready` → `in_review`, `progress/current.md`,
  `progress/impl_todo-done-grid.md`). This matches the report and stays in scope.

## Acceptance criteria
| AC | Result | Evidence |
|---|---|---|
| AC-1 | PASS | `reminderWall.js:157-178` — `doneGroups` starts from `archivedReminders(w.items)` (`:125-129`, filters `it.doneAt`), then maps `w.categories` in wall order. Test `todoChart.test.js:72-84`: open item `d` is excluded, groups come out `["home","work"]` in wall order, not item order. |
| AC-2 | PASS | Sort is `newest(a.doneAt,b.doneAt)` (`reminderWall.js:18-22,128`), a comparator that returns 0 on ties, so the engine's stable sort keeps input order. Tests `:84` (`["c","a"]` newest first) and `:87-96` (equal `doneAt` stays `["a","b"]`). |
| AC-3 | PASS | `reminderWall.js:164-175` — orphans (category not in the wall, `null` included) go into one `Uncategorized` group, pushed only inside `if (orphans.length > 0)`. Test `:98-110`: unknown id and `null` id land together in one group `uncategorized`/`Uncategorized`, ordered `["y","x"]`. "Created only when needed": every other test asserts no such group (`:84`, `:117`). |
| AC-4 | PASS | Empty categories dropped by `.filter((g) => g.items.length > 0)` (`:161`). `asRawWall` (`:24-30`) turns a non-object or malformed wall into empty arrays. Test `:112-127`: `doneGroups(undefined)` and an empty wall give `[]`, an empty category is omitted, and a deep-equal snapshot proves no mutation. Code check: the only write is to `existing.items` on a group built fresh by `.map`, never to input objects. |
| AC-5 | PASS (code/source) | `TodoChartTab.jsx:23` `doneGroups(reminderWall)`; `:46-53` one `<section>` (`:47`) per group with colour dot (`:49`), `cat.name` (`:50`), `items.length` (`:51`); `:53` `grid grid-cols-3 gap-2`. Source-read test `todoChart.test.js:326-335` asserts the `doneSections.map(...)` shape, `grid grid-cols-3 gap-2`, `items.length`, and the colour border style. The name (`{cat.name}`) is rendered but not asserted by a regex; it is visible at `TodoChartTab.jsx:50`. |
| AC-6 | PASS | Box (`:55-75`): text `:60`, category colour via `borderLeft` + `tint` `:58`, done date `:62` (`Done {dateLabel(it.doneAt)}`), `Undo` button gated by `canUndoReminder(it, nowDate)` `:63-71`, else a muted `Undo closed` label `:73`. No edit or delete control: the `lucide` import is `Check, CheckCircle2, Clock, Inbox, Undo2`, and the Done branch uses only `Undo2`. Test `todoChart.test.js:334` rejects `deleteReminder`; `todoUndoWindow.test.js:203-213` still asserts the undo wiring and the `Undo closed` string. Behaviour of undo is covered by `todoUndoWindow.test.js:95-195`. See Observation 1 (extra to-do date label). |
| AC-7 | PASS (code/source) — device render outstanding | Wrapping comes from `TodoChartTab.jsx:60` `whitespace-pre-wrap break-words`, article `:57` `min-w-0` inside `grid-cols-3` (Tailwind `repeat(3,minmax(0,1fr))`, so content cannot widen the track), heading `truncate` `:50`, `w-full` button `:67`. Section and page scrolling are vertical only. Not verifiable without a 390 px device render; spec marks AC-7 "(Device.)". Handled like AC-11 in `review_todo-dates.md`: source PASS, device check carried to the end-of-goal pass. |
| AC-8 | PASS | `git diff` of round 3 touches no storage, store, settings or export file; `DataTab.jsx` still `version: 8` (changed only in feature 25). Done view imports only `lib/ui` and `lib/reminderWall` helpers (`:1-3`): no `deleteReminder`/management helper, no `useArmed`, no `window.confirm`. Test `todoChart.test.js:334` (`not.toMatch(/useArmed\|window\.confirm\|deleteReminder/)`) and `:338-343` (no localforage/AI/fetch; `useStore.js` has no `todoChart`). |
| AC-9 | PASS | The round-3 diff of `TodoChartTab.jsx` changes only the imports, the `categoryOf` line and the `view === "done"` branch; the Open branch (`:84-149`) is byte-identical. Existing test `todoChart.test.js:~300-305` still asserts `chartGroups(reminderWall)`, `role="progressbar"` and `grid gap-2.5 sm:grid-cols-2`, and passes. There is no new test dedicated to AC-9; the unchanged pre-existing assertions plus the diff are the evidence. |

## Specific checks
- **Wall category order / newest-first / stable ties:** confirmed in code and tests (AC-1, AC-2).
- **Single lazy Uncategorized group:** `reminderWall.js:164-175` creates it only when orphans exist. Defensive merge into an existing real category with id `uncategorized` (`:166-169`) re-sorts, so there are never two such groups.
- **Empty/malformed wall and non-mutation:** confirmed (AC-4).
- **`grid-cols-3` per section:** one grid per `<section>` (`TodoChartTab.jsx:53`), three per row at every width (no `sm:` breakpoint override).
- **Open view unchanged:** confirmed by diff (AC-9).
- **No management helper / `useArmed` / `window.confirm`:** confirmed (AC-8).
- **Tests deleted, skipped or weakened:** `git diff -U0 9a68def~1..HEAD -- tests` shows no `skip` or `.only` added. In round 3 (`git show 3bb0783 -U0 -- tests`) the only removed line is the import line (replaced by the same import plus `doneGroups`) and the feature-26 AC-7 assertion `filter((it) => it && it.doneAt)` → `doneGroups\(reminderWall\)`. That change is legitimate: the inline filter no longer exists and the spec moves the shaping into the helper. The test still asserts `doneTotal` and that the Done tab uses the full archive. Not a weakening.
- **Contradictions with the spec:** none found. Nothing needs an owner ruling.

## Checkpoints
- [x] C1.1 `bash init.sh` prints `[OK]` (POSIX equivalent of `init.ps1`).
- [x] C1.2 Every AC has a test or a diff-based check (AC-5/6/8 source-read; AC-7 device; AC-9 pre-existing assertions, see Observation 3).
- [x] C1.3 No test deleted/skipped/weakened; one stale source assertion legitimately updated.
- [x] C1.4 `doneGroups` has success tests (AC-1…3) and edge/failure tests (malformed, empty, no-mutation).
- [x] C2.1 Only feature 27 is `in_review`; none `in_progress` (`init.sh`: "no feature in progress").
- [x] C2.2 Every touched file is listed in `progress/impl_todo-done-grid.md`, plus harness bookkeeping.
- [x] C2.3 Nothing outside scope changed.
- [x] C2.4 No unrelated fix; the removal of the now-unused `UNCATEGORIZED_COLOR` import/`categoryOf` is a direct consequence of the rewrite.
- [x] C3.1 No storage access from the component; undo goes through `setReminderWallP`.
- [x] C3.2 `setReminderWallP` used, no raw setter.
- [x] C3.3 `doneGroups` is pure (no React/DOM/storage); `reminderWall.js` imports unchanged.
- [x] C3.4 No native access added.
- [x] C4.1 JS/JSX only.
- [x] C4.2 `card` from `lib/ui` reused for the empty state; existing `tint` and section classes reused.
- [x] C4.3 Icons from `lucide-react`; no chart change.
- [x] C4.4 No destructive action; Undo destroys nothing, so no `useArmed` (as the spec decides).
- [x] C4.5 No new entity ids.
- [x] C5.1 No stored shape change, so no `normalizeModel`/version change needed.
- [x] C5.2 N/A — no migration needed.
- [x] C5.3 "Never touch" list untouched.
- [x] C5.4 No secret path added.
- [x] C6.1 Week grid untouched.
- [x] C6.2 Ambition category untouched.
- [x] C6.3 No AI surface.
- [x] C6.4 No network access.
- [x] C7.1 Web build covered by `init.sh` (build green).
- [x] C7.2 `android/` untouched; the APK needs a rebuild to show the new Done tab (not stated in the report; see Observation 4).
- [x] C7.3 N/A — no new plugin.

## Required changes
None.

## Observations (non-blocking)
1. AC-6 lists "text, colour, done date, Undo". The box also shows the to-do's own date/time label (`TodoChartTab.jsx:61`, `todoWhenLabel`) and an "Added …" tooltip on the done date (`:62`). The label was on the old Done card (feature 25) and is read-only, so it does not breach "no edit or delete control", but it is wider than the spec's literal list. The spec-writer or owner may add it to AC-6 if the owner wants it kept.
2. The report ends with "`bash init.sh` → see below" and nothing follows. The numbers were verified here (398 tests, `[OK]`), so there is no effect on the verdict, but the report is incomplete.
3. AC-5 and AC-9 rest on source-read regexes and unchanged pre-existing assertions, not rendered output. The spec is silent on a rendering test harness, so this is consistent with how the other UI criteria are verified in this repo.
4. Carry the device checks into the end-of-goal pass: AC-7 (long word/URL in a ~110 px box at 390 px; the date-range label `todoWhenLabel` has no `break-words`, so a long localized range could be the item to watch), plus the feature-25 date inputs. The APK must be rebuilt (`npm run build` + `cap:sync`) to see the change on a device.
5. `feature_list.json` entry 27 has no `acceptance` entries; leader should handle that when marking `done`.
