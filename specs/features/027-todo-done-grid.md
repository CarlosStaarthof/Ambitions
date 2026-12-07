# 027 — Done tab as a one-page three-per-row grid grouped by category
**Feature id:** 27   **Status:** approved   **Depends on:** 14, 16

## Purpose
The Done tab is a single vertical list, so a month of finished to-dos becomes a long
scroll with no structure. The owner wants the done items on one page as a grid of three
boxes per row, grouped by category (including Uncategorized), so a month of completions is
readable at a glance on a phone.

## Owner's decisions
- The Done tab renders **one page** of groups: every category that has a finished item, in
  the wall's category order, plus a read-only **Uncategorized** group for items whose
  category no longer exists. Empty groups are dropped.
- Within each group the items are laid out in a **grid of three boxes per row** at phone
  width (`grid-cols-3`), newest done first, matching the archive's existing order.
- Each box shows the item text, its category colour, the done date, and the same 24-hour
  **Undo** control feature 16 already provides; undo is not armed because it destroys
  nothing.
- Boxes are compact: long text wraps inside its box and never widens the grid or causes
  horizontal scrolling at 390 px.
- No stored shape changes, no new key, no export version bump.

## User stories
- As the owner, I open Done and see this month's finished items grouped by category in
  three columns.
- As the owner, an item whose category was deleted still appears under Uncategorized.
- As the owner, I can still undo a just-finished item from its box.

## Data touched
- Reads the existing `reminderWall` value only. No write path changes beyond the existing
  `reopenReminder` through `setReminderWallP`.
- No new localForage key, no export envelope change (stays `version: 8`).

## Contract
```js
// src/lib/reminderWall.js — pure
doneGroups(wall) -> [{ category: { id, name, color }, items: [item] }]
  // done items only, grouped in wall category order, newest done first within a group;
  // orphans with no matching category go to one Uncategorized group; empty groups dropped.
  // Never mutates its input.
```
- `TodoChartTab`'s `view === "done"` branch maps `doneGroups(reminderWall)`.
- The group heading names the category and shows its count, as the Open view already does.

## UI states
- Empty: the existing "Nothing done yet" card, no grid.
- One item: a three-column grid with a single box.
- Many items: groups stack; each group has its own three-column grid; the page scrolls
  vertically only.
- An item undone from a box leaves that box and returns to Open (feature 16 behaviour).
- Browser and device identical; no AI or network surface.

## Acceptance criteria
1. AC-1: `doneGroups` includes only archived items (`doneAt` present), grouped by their
   `categoryId`, in the wall's category order.
2. AC-2: Within a group, items are ordered newest `doneAt` first, stable for equal
   timestamps.
3. AC-3: Items whose category is not in the wall's categories appear together in one
   `Uncategorized` group; that group is created only when needed.
4. AC-4: Categories with no done items are omitted, and an empty or malformed wall returns
   `[]`; the helper never mutates its input.
5. AC-5: The Done view renders one section per `doneGroups` result with that category's
   name and colour and a three-per-row grid (`grid-cols-3`) inside each section.
6. AC-6: Each box shows the item text, its category colour, its done date, and the Undo
   control when the 24-hour window is open; no edit or delete control appears.
7. AC-7: A long word or URL wraps inside its box and the grid does not scroll horizontally
   at 390 px. (Device.)
8. AC-8: No localForage key, stored field, settings default or export version changes; the
   Done view imports no management helper and uses no `useArmed` or `window.confirm`.
9. AC-9: The Open view's grouping and layout are unchanged by this feature.

## Out of scope
- Editing, deleting or re-ticking from the Done view beyond the existing undo.
- Filtering by month, search, sort controls or drag-and-drop.
- Showing images, notes or AI content on a done box.
- Changing the wall's categories or the archive's stored shape.

## Open questions
None. "One page, three boxes per row, each category including uncategorized" fixes the
layout; keeping the existing undo is required by feature 16.
