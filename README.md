# Scrapbook Calendar

A scrapbook-style calendar for iPhone, installed from a link to the Home Screen.

- **Calendar tab:** plans and things that happened, photos as stickers, a colour per day, and free drawing over the month.
- **Eats tab:** the same month grid with a quick food log on top: type what you just ate and it's added to the day. Food photos and its own drawing layer too. Nutrient totals appear once a nutrition service is connected (see `src/features/eats/nutrition.ts`).
- **To-do:** tasks and groups with sub-tasks, progress counts, dates and weekly or monthly repeats.

Everything is stored on the phone (IndexedDB) and works offline. Drawing has pen, pencil, highlighter and eraser with preset colours, sizes and a colour picker. Two themes, Paper and Sketch, are in the palette menu.

## Use it on iPhone

Open https://ashuhuhu.github.io/CalendarApp/ in Safari, tap Share, then **Add to Home Screen**. Installing matters: iPhone keeps a Home Screen app's data, while plain website data can be cleared after a week without use.

## Develop

```sh
npm install
npm run dev      # open the Network URL on your phone, same Wi-Fi
npm run check    # types, tests, formatting and build: the same as CI
npm run format   # fix formatting
```

Every pull request runs `.github/workflows/check.yml`. Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.

Stack: Vite, React, TypeScript, Dexie (IndexedDB), perfect-freehand (drawing), date-fns, Zustand, vite-plugin-pwa, Vitest, Prettier.

## How the code is organised

```
src/
  app/        App shell: page switching, bottom bar, navigation state, themes
  data/       Database schema and one module per table; the only code that touches IndexedDB
  features/
    calendar/ Month grid, day tiles, day sheet
      layers/ One file per top tab (calendarLayer, eatsLayer); index.ts lists them
    drawing/  Canvas layer, brushes, pen tray, undo
    eats/     Nutrition lookup interface and totals
    todo/     To-do page; todoLogic.ts holds the pure rules (tabs, repeats)
    settings/ Theme picker
  lib/        Small helpers with no UI: dates, ids, today, photo URLs
  ui/         Reusable controls: Sheet, Tabs, Segmented, icons
  styles/     theme.css holds every colour and font as tokens; one stylesheet per feature
```

Rules of thumb:

- **Components never call the database directly.** They use the hooks and functions in `src/data/`, so storage can change (for example, adding sync) without touching UI.
- **Logic that can be pure is pure,** and lives next to its feature with a `.test.ts` beside it (`todoLogic.ts`, `ink.ts`, `lib/dates.ts`).
- **The month grid is shared; tabs are layers on top.** Tints, photos and drawing work on every layer automatically.

### Common extensions

- **Add a top tab** (for example, mood): add its id to `LayerId` in `src/data/db.ts`, write `src/features/calendar/layers/moodLayer.tsx` implementing `CalendarLayer` (a `loadMonth` that summarises each day, and a `DayEditor`), and add it to `LAYERS` in `layers/index.ts`.
- **Add a drawing tool:** add an entry to `BRUSHES` in `src/features/drawing/brushes.ts` and its picture to `TOOL_SHAPES` in `DrawToolbar.tsx`.
- **Add a theme:** add a `[data-theme='…']` block in `src/styles/theme.css` and an entry in `THEMES` in `src/app/themes.ts`.
- **Add a bottom-bar page:** add it to `Page` and `PAGES` in `src/app/`, and render it in `App.tsx`.
- **Change what's stored:** add a new `db.version(n + 1)` in `src/data/db.ts`; never edit an existing version.
