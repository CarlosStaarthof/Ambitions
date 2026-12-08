# 029 — Overview section (Balance moved out of Plan & Balance)

**Feature id:** 29   **Status:** approved   **Depends on:** 18, 23

## Purpose

The Balance view (weekly ambition vs committed vs free hours, hours-by-task chart, the
"make room for ambition" coach and the guiding-questions answers) is buried as a second
sub-tab inside Plan & Balance, next to the Week painter. The owner wants it reachable in
one tap as its own top-level section called **Overview**, so the weekly picture is not
hidden behind a tab that reads like part of the planner.

## Owner's decisions

- A new main-menu section **Overview** is added, as the first menu entry, above Plan &
  Balance. Tradeoff accepted: the menu is one row longer and the default landing section
  stays Plan & Balance, so a fresh launch still opens on the planner, not Overview.
- The Overview section renders the existing `BalanceTab` unchanged — same summary tiles,
  charts, coach and guiding-questions answers. Tradeoff accepted: none of that view is
  redesigned here.
- Plan & Balance no longer carries a Week/Balance sub-tab bar; it renders `WeekTab`
  directly (Week was already the default sub-tab). Tradeoff accepted: removing the bar
  frees the vertical space the two labels used.
- Data touched: none. No localForage key, stored shape, settings default or export
  envelope changes; the export stays `version: 8`.

## User stories

- As the owner, I open Overview to see this week's balance picture without first opening
  the planner and tapping a sub-tab.
- As the owner, I open Plan & Balance and land straight on the Week painter with no
  second tab to ignore.
- As the owner, the guiding questions and the weekly summariser are still there, the same
  as before, just one tap from the menu.

## Data touched

None. `BalanceTab` reads `tasks`, `categories`, `weeks`, `weekStart`, `questions`,
`reflections` and writes reflections through `setReflectionsP`, exactly as today. The
`weekStart` state that Plan's Week view and Overview share stays a single shared value, so
changing the shown week in the planner is reflected by Overview and vice-versa.

## Contract

`src/components/AppMenu.jsx`:

- `ITEMS` gains one entry, first in the array:
  `{ id: "overview", label: "Overview", icon: LayoutDashboard }`.
- The other five entries keep their ids, labels and relative order after it
  (`plan`, `reminders`, `vision`, `tasks`, `settings`).

`src/App.jsx`:

- `SECTION_LABEL` gains `overview: "Overview"`.
- A new block `{section === "overview" && <BalanceTab … />}` renders the balance view, with
  exactly the props `BalanceTab` takes today.
- The `section === "plan"` block renders `<WeekTab … />` directly and no longer renders a
  `SubTabs` bar or the `BalanceTab`.
- The `planSub` / `setPlanSub` state and the Week/Balance `SubTabs` are removed.
- The default `section` stays `"plan"`.

## UI states

- The menu shows Overview first and highlights it when selected, like any other section.
- Overview renders exactly what the old Balance sub-tab rendered — its empty, loading,
  AI-off and error states are unchanged.
- Plan & Balance renders exactly what the old Week sub-tab rendered; the two-label bar is
  simply gone.

## Acceptance criteria

- AC-1: `AppMenu.jsx` `ITEMS` first entry is `overview` / `Overview` with the
  `LayoutDashboard` icon, and the remaining ids are `plan`, `reminders`, `vision`, `tasks`,
  `settings` in that order.
- AC-2: `App.jsx` `SECTION_LABEL` maps `overview` to `"Overview"`.
- AC-3: `App.jsx` renders `BalanceTab` only under `section === "overview"`, with the same
  props it had under the old Balance sub-tab (`tasks`, `categories`, `weeks`, `weekStart`,
  `questions`, `reflections`, `setReflectionsP`, `online`, `aiEnabled`, `ai`).
- AC-4: `App.jsx` renders `WeekTab` directly under `section === "plan"` with no `SubTabs`
  bar and no `BalanceTab` inside the plan block.
- AC-5: `planSub`/`setPlanSub` no longer exist in `App.jsx`; no Week/Balance sub-tab label
  pair remains.
- AC-6: The default landing section is still `"plan"` (`useState("plan")`).
- AC-7: No stored shape, localForage key, settings default or export version changes; the
  export stays `version: 8`.
- AC-8: `npm test --silent` passes, including updated main-menu source-read tests and a
  new Overview source-read test asserting AC-1…AC-6.

## Out of scope

- Changing the default landing section or auto-opening Overview.
- Any redesign of `BalanceTab`'s internal layout, charts or copy.
- Renaming "Plan & Balance" even though it no longer contains Balance (deferred so the
  Records sub-tab label and the menu stay consistent with the owner's wording).
- Persisting a "last section" across launches.

## Open questions

None.
