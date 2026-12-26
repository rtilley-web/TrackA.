# TrackA. – Training & Health

An installable web app (PWA): use it as a website, or install it to your phone's home screen. No build step or server code — it's plain HTML/CSS/JS. Data is stored privately on each device (use **Reminders → Export backup** to move it).

## Features
- **Team community panel (right side)** – hidden until the mouse reaches the right edge (or swipe from the right / tap the team button). Shows everyone's stats for today, a weekly leaderboard (sessions, distance, volume), and a team feed where you can post messages, share today's workout and give kudos. Uses a sample team for now; syncing between phones needs an online service (not connected yet).
- **Dashboard** – health metrics with a readiness score (resting HR, HRV, sleep, steps, active energy, weight, VO₂ max), the latest Strava/GPX activity with a route map, stats and splits, and a session coach that reviews how it went, what it trained, and what to eat afterwards. Until health/Strava sync is added (needs a server), enter metrics manually and import GPX files exported from Strava.
- **Week** – Mon–Sun planner: add exercises, sets, reps and weight; tick sets off; **Finish workout** logs it. Copy last week's plan in one tap.
- **History** – every completed workout, totals, weekly volume and week streak.
- **Calories** – daily goal ring, protein tracking, meals, 7‑day chart, **barcode scanning** and a **food database** (built-in common foods + Open Food Facts online).
- **Exercises** – 100+ exercise library with tips, filters, your best lift, and custom exercises.
- **Programs** – 4–16 week plans that fill your Week calendar automatically, filterable by sport: Sprint & Olympic Triathlon, Cycling (FTP Builder + 160 km Sportive, 40 km Time Trial), Swimming (1500 m race, Open Water 3.8 km), CrossFit + 50K Ultra, Hypertrophy + Run, Half Marathon + Strength, Fitness Race Prep, Beginner Strength, Beginner 5K, Shred, Off-Season. Endurance plans are periodised (base → build → peak → taper → race day) with CSS/FTP/5K benchmark tests and recovery weeks.
- **Reminders** – accountability notifications (workout not done, food not logged, missed yesterday, behind weekly goal) and a calendar (.ics) export for alarms that fire even when the app is closed.

## Project structure
```
index.html              App shell (loads the scripts below, in this order)
styles.css              All styling
manifest.webmanifest    PWA manifest (name, icons, standalone display)
sw.js                   Service worker – offline cache + notification clicks
js/
  icons.js              SVG icon set
  exercises.js          Exercise library
  foods.js              Built-in food database
  programs.js           Training programs (14 plans)
  dashboard.js          Dashboard: health metrics, Strava/GPX, session coach
  community.js          Team community panel
  app.js                Core app: state, views, calories, reminders, backup
icons/                  App icons (SVG, 192 px and 512 px PNG)
```
Everything is plain static files – there is nothing to build or install.

## Run locally
Open `index.html` in a browser to try it. For the service worker, install prompt and camera scanner use a local server over `localhost`, e.g. `python -m http.server 8000` and visit http://localhost:8000.

## Deploy to GitHub Pages (https)
1. Create a repository and upload **the contents of this folder** (all files and the `js/` and `icons/` folders) so that `index.html` sits at the repo root.
2. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, pick `main` and `/ (root)`, then **Save**.
3. After a minute the app is live at `https://<username>.github.io/<repo>/`.

Other static hosts work too, e.g. **Netlify Drop** (https://app.netlify.com/drop – drag this folder in).

### Updating a deployed app
The service worker caches files for offline use. When you change any file, bump the `CACHE` version in `sw.js` (e.g. `tracka-v24` → `tracka-v25`) so installed copies pick up the update. If you add or rename a file, add it to the `ASSETS` list in `sw.js` as well.

## Getting it on your phone
The app must be served over **https** for installing, notifications and the camera scanner to work. Once it's hosted, open the link on your phone:
- **Android (Chrome/Edge):** menu ⋮ → **Install app**.
- **iPhone (Safari):** Share → **Add to Home Screen** (notifications need iOS 16.4+ and the installed app).

## Notes
- **Privacy / data:** everything is stored in your browser's `localStorage` on that device only. Clearing site data deletes it, so use **Reminders → Export backup** regularly, and import it to move to another device.
- Barcode scanning uses the phone's built-in scanner where available (Android). On iPhone it loads the free ZXing scanner library from unpkg.com the first time you scan.
- Product lookups use the free Open Food Facts database (needs internet). Scanned products are saved to **My foods** so they work offline afterwards; unknown barcodes can be added by hand.
- Web apps can only run reminder checks while the app is open or in the background. Use the calendar export for guaranteed alarms.
