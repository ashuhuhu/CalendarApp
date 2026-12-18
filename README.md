# Scrapbook Calendar

A scrapbook-style calendar for iPhone, installed from a link to the Home Screen.

- **Calendar tab:** notes, photos as stickers, a colour per day, free drawing over the month, dated to-do tasks, and (optionally) events from your iPhone's iCloud calendar.
- **Eats tab:** the same month grid with a quick food log on top: type what you just ate and it's added to the day. Food photos and its own drawing layer too. Nutrient totals appear once a nutrition service is connected (see `src/features/eats/nutrition.ts`).
- **To-do:** plain tasks with an optional date and emoji, under Upcoming, No date and Completed.

Everything is stored on the phone (IndexedDB) and works offline. Drawing has pen, pencil, highlighter and eraser with preset colours, sizes and a colour picker. Two themes, Paper and Sketch, are in the palette menu.

## Use it on iPhone

Open https://ashuhuhu.github.io/CalendarApp/ in Safari, tap Share, then **Add to Home Screen**. Installing matters: iPhone keeps a Home Screen app's data, while plain website data can be cleared after a week without use.

## Linking an iCloud calendar

A web app can't read the iPhone Calendar app, and iCloud won't let web pages fetch a calendar directly, so a tiny
Cloudflare Worker in `server/calendar-proxy/` fetches it for the app and expands repeating events. One-time setup:

1. Create a free Cloudflare account. Copy its **Account ID**, and create an API token from the **Edit Cloudflare Workers** template.
2. In this repo, **Settings → Secrets and variables → Actions**, add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Run the **Deploy calendar proxy** workflow (Actions tab). Its log shows the worker's address, like `https://calendar-proxy.<you>.workers.dev`.
4. Add that address as a repository **variable** `CALENDAR_PROXY_URL`, then re-run **Deploy to GitHub Pages**.
5. In the app, tap the palette button → iPhone calendar, and paste the calendar's public link (Calendar app → Calendars → ⓘ → Public Calendar → Share Link).

The worker only fetches iCloud links and only answers this app's site. Events are read-only in the app.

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
    todo/     To-do page; todoLogic.ts holds the pure rules (tabs, overdue)
    linked-calendar/ Syncing a linked iCloud calendar into day rows
    settings/ Settings sheet: theme and linked calendar
  lib/        Small helpers with no UI: dates, ids, today, photo URLs
  ui/         Reusable controls: Sheet, Tabs, QuickAdd, icons
  styles/     theme.css holds every colour and font as tokens; one stylesheet per feature
server/
  calendar-proxy/  Cloudflare Worker that fetches an iCloud calendar for the app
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
- **Add another calendar source:** have the proxy return the same `Occurrence` JSON; `features/linked-calendar` stores it as day rows.
- **Change what's stored:** add a new `db.version(n + 1)` in `src/data/db.ts`; never edit an existing version.
