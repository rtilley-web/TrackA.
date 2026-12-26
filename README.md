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

## Getting it on your phone
The app must be served over **https** for installing, notifications and the camera scanner to work. Any static host works, e.g.:
1. **Netlify Drop** – go to https://app.netlify.com/drop and drag this folder in. You get an https link.
2. **GitHub Pages** – push this folder to a repo and enable Pages.

Then open the link on your phone:
- **Android (Chrome/Edge):** menu ⋮ → **Install app**.
- **iPhone (Safari):** Share → **Add to Home Screen** (notifications need iOS 16.4+ and the installed app).

## Notes
- Barcode scanning uses the phone's built-in scanner where available (Android). On iPhone it loads the free ZXing scanner library from unpkg.com the first time you scan.
- Product lookups use the free Open Food Facts database (needs internet). Scanned products are saved to **My foods** so they work offline afterwards; unknown barcodes can be added by hand.
- Web apps can only run reminder checks while the app is open or in the background. Use the calendar export for guaranteed alarms.
