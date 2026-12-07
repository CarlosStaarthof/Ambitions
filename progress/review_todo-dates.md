# Review — feature 25 `todo-dates`

**Verdict:** APPROVED

Spec: `specs/features/025-todo-dates.md`. Report: `progress/impl_todo-dates.md`.

## Gate
- `npm test --silent` → 20 files, 388 tests passed.
- `bash init.sh` → `[OK] build green, tests green, scope clean`.
- `TZ=America/New_York npx vitest run tests/unit/todoDates.test.js` → 17/17 (DST test not TZ-fragile).
- `git diff --stat -- android package.json` is empty: no manifest, plugin or dependency change.
- Touched files match the report: 7 src files, `todoDates.test.js` (new), 7 version-pin test files, plus
  harness bookkeeping (`feature_list.json`, `progress/current.md`) and the new specs 026/027 (untracked; spec-writer output for the other two parts of the same owner goal, not code).

## Acceptance criteria
| AC | Result | Evidence |
|---|---|---|
| AC-1 | PASS | `src/lib/time.js:117-127` (`normalizeOptionalDate`, rebuilds a `Date` to reject 31 Feb / month 13; string-coerces non-strings so 42/[]/{} → null). Test `todoDates.test.js:21-35`: valid, leap day, all spec'd bad inputs, idempotence, and import-list of `time.js` equals `["./seed"]`. |
| AC-2 | PASS | `reminderWall.js:89-97`. Test `todoDates.test.js:39-56`: valid kept, invalid dropped without dropping the item, no keys on undated item, idempotent (`toEqual` on second run), input deep-equal to pre-clone. |
| AC-3 | PASS | `reminderWall.js:224-248` (`withSchedule`, `addReminder`). Test `:59-73`: stored dates, blank/invalid omitted (exact `toEqual`, no null keys), `text-empty`, `category-missing`, input not mutated. |
| AC-4 | PASS | `reminderWall.js:249-262`. Set/change/clear covered at `:76-92`: `createdAt`, `id`, other date and the times supplied in the same call are preserved after set and after clear; archived edit still `reminder-archived` and unchanged. Wording check: the spec says times *supplied in the same call* are preserved — that is exactly what `withSchedule` does. Times *omitted* from an edit call are cleared, which is the unchanged feature-21 semantics (`withTimes` before), and the UI always passes all four fields. `doneAt` preservation rides on the `{...w.items[index]}` spread; not asserted directly because edit of a done item is refused (`reminder-archived`), so it is unreachable. |
| AC-5 | PASS (see Observation 1) | `reminderWall.js:276-291`. Test `:95-110`: range, `from`, `until`, `""`, invalid → `""`, `undefined` → `""` without throwing. Uses `toLocaleDateString` of local date parts. |
| AC-6 | PASS | `reminderWall.js:295-300`. Test `:113-118`: date+time joined by `", "`, date only, time only, neither → `""`. |
| AC-7 | PASS | `todoTimes.js:26-45`. Test `:123-137`: date 12 Mar 09:00 — from 08:00 → that instant; from 09:00 (equal) → null; from 10:00 → null; next day → null; date with no time → null; DST spring-forward keeps hour 9. Strict `>` at `todoTimes.js:41`; built from local parts at `:39`. |
| AC-8 | PASS | `todoTimes.js:44` returns `nextStartAt(item.startTime, from)` when no valid `startDate`. Test `:141-145` asserts today/tomorrow roll; pre-existing `todoTimes.test.js` `nextStartAt` and `plannedTodoAlerts` tests are untouched and still pass. |
| AC-9 | PASS | `todoTimes.js:55-72` — still skips done / id-less items, now uses `scheduledAt`, sort by `at` unchanged. Test `:148-161`: done, date-only and past-dated items excluded; two entries at 09:00. Sorting is unchanged code and covered by feature-21 tests. |
| AC-10 | PASS | Id key unchanged: `` `${at.toISOString()}|${item.updatedAt}` `` (`todoTimes.js:60`). Test `:164-179`: same id across calls; date, time, text(+updatedAt) edits each change the id; every id integer, > 0, ≤ 2147483647. Different-id-per-item remains covered by the feature-21 test (`todoTimes.test.js` AC-8). |
| AC-11 | PASS (code/source) — device render outstanding | `ReminderWallTab.jsx:261-266` (new) and `:312-317` (edit) — four `type="date"` inputs, pre-filled in `startEdit` (`:119-121`), saved in `addItem`/`commitEdit` (`:105-127`), form cleared on save. Post-it `:333`, chart cards `TodoChartTab.jsx:56,128`. Test `:184-193` source-reads the count (4), wiring and label calls. Rendering at 390 px is explicitly a device check in the spec and is not verifiable here; layout reuses the existing `flex-wrap … flex-1 min-w-0` row of the time inputs. |
| AC-12 | PASS | `DataTab.jsx:22` `version: 8`, same field list. Import has no version gate and reaches the wall via `mergeImportedReminderWall` → `normalizeReminderWall` (`reminderWall.js:363-369`), so 4–7 files import undated. Test `:196-213` asserts the payload line, loops 4–7 (feature-21 test extended to include 7) and a round trip preserving both dates. |
| AC-13 | PASS | Test `:216-228` asserts exactly the eight store keys, no `callAI/apiKey/providerKey/EXACT_ALARM` in the four touched modules, no new manifest permissions. Independently verified: `git diff -- android package.json` empty; `useStore.js` untouched; no AI import in any touched file. |

## Specific checks requested
- **AC-4 clearing semantics:** match the spec (see AC-4 row). Blank/invalid date removes the key via `delete`, never `null`.
- **AC-7/AC-8:** dated → fires once, never rolls forward, equal instant → null; undated → `nextStartAt` unchanged.
- **AC-12:** version 8; 4–7 import (no version gate; wall normalised on import).
- **No new localForage key, permission or AI surface:** confirmed by test and by empty android/useStore diffs.
- **Tests deleted/skipped/weakened:** none. `git diff -U0 tests` removed lines (other than `version` pins 7→8) are exactly three: two `todoTimeLabel(it)` source-regex assertions changed to `todoWhenLabel(it)` (the components now call the combined label, which wraps `todoTimeLabel`), and the older-version loop `[4,5,6]` → `[4,5,6,7]` (strengthened). No `skip`/`only` added.

## Checkpoints
- [x] C1.1 `init.sh` prints `[OK]` (POSIX equivalent of `init.ps1`).
- [x] C1.2 Every AC names a test in `todoDates.test.js` (AC-11 source-level; device render deferred by spec).
- [x] C1.3 No test deleted/skipped/weakened; only legitimate pin updates.
- [x] C1.4 `normalizeOptionalDate`, `todoDateLabel`, `todoWhenLabel`, `scheduledAt` all have success and failure tests.
- [x] C2.1 Only feature 25 is `in_review`; 26/27 are `spec_ready`; none `in_progress`.
- [x] C2.2 Every touched file is listed in the impl report (the `feature_list.json` / `current.md` / spec 026–027 additions are harness bookkeeping of the same owner goal).
- [x] C2.3 Nothing outside scope changed in `src/` or `android/`.
- [x] C2.4 No unrelated fix seen in the diff.
- [x] C3.1 Components still go through props from `useStore`; no storage import added.
- [x] C3.2 `setReminderWallP` used; no raw setter.
- [x] C3.3 `time.js` imports only `./seed`; `reminderWall.js` only `./time`; `todoTimes.js` only `./time`, `./reminders` — all pure (source-asserted for time.js; imports checked by diff for the others).
- [x] C3.4 No native access added.
- [x] C4.1 JS/JSX only.
- [x] C4.2 Reuses `inputCls`, existing flex row classes.
- [x] C4.3 Icons/charts unchanged.
- [x] C4.4 No new destructive action.
- [x] C4.5 No new entity ids.
- [x] C5.1 `normalizeReminderWall` extended; export version bumped 7 → 8.
- [x] C5.2 Backward compatibility tested (versions 4–7 import undated; absent keys mean undated). No rewrite migration needed per the spec.
- [x] C5.3 "Never touch" list untouched (storage instance name, appId, Ambition category).
- [x] C5.4 No secret can reach storage or export; payload field list unchanged.
- [x] C6.1 Week grid untouched.
- [x] C6.2 Wall categories / Ambition category untouched.
- [x] C6.3 No AI surface added.
- [x] C6.4 No network access added.
- [x] C7.1 Web build covered by `init.sh` (build green).
- [x] C7.2 `android/` untouched; no `cap:sync` needed for logic, but the APK needs a rebuild to see the inputs (stated in the report).
- [x] C7.3 N/A — no new plugin.

## Required changes
None.

## Observations (non-blocking)
1. `reminderWall.js:281` collapses an identical start and end date into one date (`todoDateLabel` test `todoDates.test.js:105-109`). AC-5 literally says both dates → `"<start> – <end>"`, and the spec's contract example includes the year, which the implementation does follow. The collapse is sensible, but it is an unrequested behaviour not in the spec; the spec-writer should add a line to AC-5 (or the owner should rule), otherwise the next reader will see test and spec disagree.
2. The impl report quotes `"12 Mar – 14 Mar"` (no year); the real output includes the year, as the spec says. Doc nit only.
3. AC-11's rendering at 390 px is still unverified on a device; `feature_list.json` entry 25 has `acceptance: []`. Carry the device check into the end-of-goal pass as the report says.
4. `todoWhenLabel` when the item has both date and time yields e.g. `12 Mar 2026, from 09:00` for a start-only time, which reads slightly oddly; the spec example only shows the range. Cosmetic, owner may judge on device.
5. Edits that omit time fields clear them (pre-existing feature-21 semantics); the UI always sends all four so no user-visible issue.
