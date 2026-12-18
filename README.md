# Scrapbook Calendar

A scrapbook-style calendar for iPhone, installed from a link to the Home Screen.

- **Calendar tab:** plans and things that happened, photos as stickers, a colour per day, and free drawing over the month.
- **Food tab:** the same month grid with meals, water and food photos on top, and its own drawing layer.
- **To-do:** tasks and groups with sub-tasks, progress counts, dates and weekly or monthly repeats.

Everything is stored on the phone (IndexedDB) and works offline. Settings (•••) has Backup and Restore.

## Use it on iPhone

Open https://ashuhuhu.github.io/CalendarApp/ in Safari, tap Share, then **Add to Home Screen**. Installing matters: iPhone keeps a Home Screen app's data, while plain website data can be cleared after a week without use.

## Develop

```sh
npm install
npm run dev      # open the Network URL on your phone, same Wi-Fi
npm run build
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.

Stack: Vite, React, TypeScript, Dexie (IndexedDB), perfect-freehand (drawing), date-fns, Zustand, vite-plugin-pwa.
