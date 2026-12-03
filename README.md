# Health Tracker

A single-page web app for tracking daily supplements, weight, food, water, sleep and exercise. No build step, no dependencies, no server.

**Live:** https://niharkarra.github.io/health-tracker/

| Today | Trends |
|---|---|
| ![Today view](docs/today.png) | ![Trends view](docs/trends.png) |

The screenshots use demo data.

## Features

- **Supplements:** grouped by time of day, daily checklist, streak counter.
- **Weight:** kg or lb, 7-day average and target line on the chart.
- **Food:** calories, protein, carbs and fat, with quick re-add of past foods.
- **Water, sleep, exercise and notes** for each day.
- **Goals and insights:** progress bars against your goals, plus short auto-generated tips.
- **Trends:** 7, 30, 90 day or all-time charts and a daily log table.
- **Installable and offline:** works as a home-screen app on a phone.
- **Export:** JSON backup and CSV.
- **Optional sync** across devices through a private GitHub repo.

## Privacy

All data stays in your browser (`localStorage`). Nothing is sent anywhere unless you turn on sync.

## Sync across devices (optional)

Sync stores your data in a private GitHub repo that you own and merges per day by last-modified time.

1. Create a private repo, for example `health-tracker-data`.
2. Create a fine-grained personal access token limited to that repo, with **Contents: Read and write**.
3. In the app, open **Settings → Sync across devices**, enter `owner/repo` and the token, and click **Connect and sync**.
4. Repeat on each device.

The token is kept only in that browser's `localStorage`. Use a token scoped to the one data repo and nothing else.

## Run locally

```bash
python3 -m http.server 8090 --bind 127.0.0.1
```

Then open http://127.0.0.1:8090/.

## Deploy

Enable GitHub Pages on the `main` branch, root folder. Pushes to `main` redeploy the site.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app (HTML, CSS, JavaScript) |
| `sw.js` | Service worker for offline use (same-origin files only) |
| `manifest.json`, `icon.svg` | Home-screen install |

## Data format

Backups are JSON: `supplements`, `goals`, `unit`, and `days` keyed by `YYYY-MM-DD`, each with `taken`, `weight`, `food`, `water`, `sleep`, `workouts`, `note` and `mod` (last-modified time used by sync).

## License

MIT
