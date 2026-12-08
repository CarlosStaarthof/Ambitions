# 028 — Settings organized into categories

**Feature id:** 28   **Status:** approved   **Depends on:** 19, 20, 21, 22, 25

## Purpose

Settings is one long scroll that mixes AI setup, notification preferences, a single
behavioural tweak and data import/export. As more preferences are added that scroll keeps
growing and the four unrelated kinds of control blur together. Grouping them under named
categories makes each setting findable and gives later features a home.

## Owner's decisions

- Settings is split into four categories, in this order: **AI**, **Notifications**,
  **Features**, **Your data**. Tradeoff accepted: reaching a setting costs one tap on a
  category first.
- **AI** is the landing page — Settings opens showing the AI controls. Tradeoff accepted:
  a non-AI user lands on a card they may collapse/ignore before tapping elsewhere.
- **Notifications** holds everything under the current Notifications card (reminder
  sources, unrecorded nudge, morning digest, quiet hours).
- **Features** holds behavioural tweaks, starting with **Week note hold time**, and is the
  future home for such toggles.
- **Your data** holds import/export exactly as it is today.
- Only the selected category's content renders; the other categories are not shown at the
  same time. Tradeoff accepted: switching categories unmounts the previous card (no
  scroll position retained).

## User stories

- As the owner, I open Settings and land on AI, so the most-used setup is first.
- As the owner, I tap Notifications and see every notification-related control without
  scrolling past AI or data import.
- As the owner, I find the week-note hold time under Features, where future feature
  toggles will collect.
- As the owner, I find import/export under Your data.

## Data touched

None. This is a presentational regrouping of local component state. No localForage key,
stored shape, settings default or export envelope changes; the export stays `version: 8`.

## Contract

`src/components/SettingsTab.jsx`:

- Module constant `CATEGORIES` in order:
  `[{ id: "ai", label: "AI" }, { id: "notifications", label: "Notifications" }, { id: "features", label: "Features" }, { id: "data", label: "Your data" }]`.
- Local state `category`, default `"ai"`, selects the shown category.
- A category bar renders one button per entry in `CATEGORIES`, the active one highlighted
  by id (same amber accent as the app's other tab bars).
- `category === "ai"` renders the existing AI features card unchanged.
- `category === "notifications"` renders the existing `RemindersCard`.
- `category === "features"` renders the existing `LongPressCard`.
- `category === "data"` renders the existing `DataTab` with the same props as today.

`src/App.jsx` still renders `<SettingsTab store={store} />` unchanged.

## UI states

- The category bar renders in every state; the active category is highlighted.
- Each category renders exactly its existing card(s); empty, loading, error and
  AI-off states are whatever those cards already render — this feature changes no view's
  internal behaviour, only which card is shown.

## Acceptance criteria

- AC-1: `SettingsTab.jsx` declares `CATEGORIES` as exactly
  `ai`/`AI`, `notifications`/`Notifications`, `features`/`Features`, `data`/`Your data`,
  in that order, and the category state defaults to `"ai"`.
- AC-2: The category bar renders a button for each of the four categories and highlights
  the active one by id.
- AC-3: The AI features card renders only when `category === "ai"`, and it is the default
  on opening Settings.
- AC-4: `RemindersCard` renders only when `category === "notifications"`.
- AC-5: `LongPressCard` renders only when `category === "features"`.
- AC-6: `DataTab` renders only when `category === "data"`, with the same props as before.
- AC-7: No stored shape, localForage key, settings default or export version changes; the
  export stays `version: 8`. The only files touched are `SettingsTab.jsx`, the new test,
  `feature_list.json` and docs.
- AC-8: `npm test --silent` passes, including a source-read test asserting AC-1…AC-6.

## Out of scope

- Reordering or renaming the cards inside a category.
- Moving the section header/menu; Settings stays one main-menu entry.
- Persisting the last-selected category across launches.
- Any new setting or behavioural change.

## Open questions

None.
