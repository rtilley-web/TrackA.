'use strict';
/* Dashboard: health metrics, Strava/GPX activities with route map, and session coaching.
   Loaded before app.js; only uses app.js globals (state, save, esc, ...) at call time. */

const HEALTH_METRICS = [
  { key: 'rhr', label: 'Resting HR', unit: 'bpm', lowerIsBetter: true, step: 1 },
  { key: 'hrv', label: 'HRV', unit: 'ms', step: 1 },
  { key: 'sleep', label: 'Sleep', unit: 'h', step: 0.1 },
  { key: 'steps', label: 'Steps', unit: '', step: 100 },
  { key: 'active', label: 'Active energy', unit: 'kcal', step: 10 },
  { key: 'weight', label: 'Weight', unit: 'kg', lowerIsBetter: null, step: 0.1 },
  { key: 'vo2', label: 'VO₂ max', unit: '', step: 0.1 }
];

const HEALTH_SOURCES = ['Apple Health', 'Google Health Connect', 'Garmin Connect', 'Fitbit'];

function dashState() {
  if (!state.health) state.health = { source: null, days: {} };
  if (!state.health.days) state.health.days = {};
  if (!state.activities) state.activities = [];
  return state;
}

/* ---------- Health ---------- */
function healthOn(key) { return dashState().health.days[key] || null; }

function latestHealth(onOrBefore) {
  const keys = Object.keys(dashState().health.days).filter((k) => !onOrBefore || k <= onOrBefore).sort();
  return keys.length ? Object.assign({ date: keys[keys.length - 1] }, state.health.days[keys[keys.length - 1]]) : null;
}

function healthBaseline(metric, beforeKey, days) {
  const vals = [];
  for (let i = 1; i <= (days || 7); i++) {
    const d = healthOn(keyOf(addDays(fromKey(beforeKey), -i)));
    if (d && d[metric] != null && d[metric] !== '') vals.push(num(d[metric]));
  }
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

function readiness(dayKey) {
  const h = healthOn(dayKey) || latestHealth(dayKey);
  if (!h) return null;
  let score = 70;
  const notes = [];
  if (h.sleep != null && h.sleep !== '') {
    const s = num(h.sleep);
    score += s >= 8 ? 10 : s >= 7 ? 5 : s >= 6 ? -8 : -18;
    if (s < 7) notes.push(`only ${s}h sleep`);
  }
  const hrvBase = healthBaseline('hrv', h.date || dayKey);
  if (h.hrv != null && h.hrv !== '' && hrvBase) {
    const diff = (num(h.hrv) - hrvBase) / hrvBase;
    score += Math.max(-15, Math.min(12, diff * 100));
    if (diff < -0.1) notes.push(`HRV ${Math.round(-diff * 100)}% below your 7-day average`);
  }
  const rhrBase = healthBaseline('rhr', h.date || dayKey);
  if (h.rhr != null && h.rhr !== '' && rhrBase) {
    const diff = num(h.rhr) - rhrBase;
    score -= Math.max(-6, Math.min(12, diff * 2));
    if (diff >= 4) notes.push(`resting HR up ${Math.round(diff)} bpm`);
  }
  score = Math.round(Math.max(5, Math.min(100, score)));
  const label = score >= 80 ? 'Primed' : score >= 65 ? 'Ready' : score >= 50 ? 'Moderate' : 'Low';
  return { score, label, notes };
}

function sparkline(metric) {
  const pts = [];
  for (let i = 13; i >= 0; i--) {
    const d = healthOn(keyOf(addDays(new Date(), -i)));
    pts.push(d && d[metric] !== '' && d[metric] != null ? num(d[metric]) : null);
  }
  const vals = pts.filter((v) => v != null);
  if (vals.length < 2) return '';
  const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), span = max - min || 1;
  const coords = pts.map((v, i) => v == null ? null : `${(i / 13) * 100},${28 - ((v - min) / span) * 24}`).filter(Boolean);
  return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points="${coords.join(' ')}"/></svg>`;
}

function fmtMetric(m, v) {
  if (v == null || v === '') return '–';
  if (m.key === 'steps' || m.key === 'active') return Math.round(num(v)).toLocaleString();
  return String(Math.round(num(v) * 10) / 10);
}

function renderHealthSection() {
  const today = latestHealth();
  const r = readiness(todayKey());
  const source = state.health.source;
  const tiles = HEALTH_METRICS.map((m) => {
    const v = today ? today[m.key] : null;
    const base = today ? healthBaseline(m.key, today.date) : null;
    let trend = '';
    if (v != null && v !== '' && base) {
      const diff = num(v) - base;
      const pct = Math.abs(diff / base) * 100;
      if (pct >= 2) {
        const good = m.lowerIsBetter === null ? null : (m.lowerIsBetter ? diff < 0 : diff > 0);
        trend = `<span class="trend ${good === null ? '' : good ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.round(pct)}%</span>`;
      }
    }
    return `<div class="metric"><div class="metric-lbl">${esc(m.label)}</div>
      <div class="metric-val">${fmtMetric(m, v)}<small>${esc(m.unit)}</small></div>${trend}${sparkline(m.key)}</div>`;
  }).join('');
  const readyHtml = r ? `<div class="readiness r-${r.label.toLowerCase()}">
      <div class="ready-score">${r.score}</div>
      <div><div class="eyebrow">Readiness · ${esc(r.label)}</div>
      <div class="small">${r.notes.length ? esc('Watch out: ' + r.notes.join(', ') + '.') : 'Sleep, HRV and resting HR all look normal.'}</div></div>
    </div>` : '';
  return `<section class="card dash-card">
    <div class="row between"><h3>${svgIcon('heart')} Health</h3>
      <span class="tag ${source ? 'connected' : ''}">${source ? `${svgIcon('link')} ${esc(source)}` : 'Not connected'}</span></div>
    ${today ? `${readyHtml}<div class="metric-grid">${tiles}</div>
      <p class="muted small">Latest data: ${esc(fmtDate(today.date, { weekday: 'long', day: 'numeric', month: 'short' }))}</p>`
      : `<div class="empty">${svgIcon('heart', 'big')}<div>Connect a health app to see resting HR, HRV, sleep, steps, weight and VO₂ max here.</div></div>`}
    <div class="row">
      <button class="btn btn-small btn-primary" data-action="health-connect">${svgIcon('link')} ${source ? 'Change source' : 'Connect health data'}</button>
      <button class="btn btn-small" data-action="health-entry">+ Enter today's metrics</button>
    </div>
  </section>`;
}

function openHealthConnect() {
  openModal(`
    <h2>Connect health data</h2>
    <p class="muted small">Choose where your health data comes from.</p>
    <div class="stack">${HEALTH_SOURCES.map((s) => `<button class="ex-item" data-action="health-source" data-src="${esc(s)}">
      <div class="ex-name">${esc(s)}</div><div class="muted small">${state.health.source === s ? 'Currently selected' : 'Select'}</div></button>`).join('')}</div>
    <div class="day-note" style="margin-top:14px"><p class="small"><b>Heads up:</b> phones only share Apple Health / Health Connect data with native apps, and Garmin/Fitbit need a server-side login. Until the sync service is added, the dashboard uses the values you enter with <b>Enter today's metrics</b> and labels them with this source.</p></div>`);
}

function openHealthEntry() {
  const k = todayKey();
  const cur = healthOn(k) || {};
  openModal(`
    <h2>Today's health metrics</h2>
    <p class="muted small">${esc(fmtDate(k, { weekday: 'long', day: 'numeric', month: 'long' }))} — leave anything you don't have blank.</p>
    <form data-form="health"><div class="grid-2">${HEALTH_METRICS.map((m) => `<div class="field">
      <label for="h-${m.key}">${esc(m.label)}${m.unit ? ` (${esc(m.unit)})` : ''}</label>
      <input id="h-${m.key}" name="${m.key}" type="number" inputmode="decimal" min="0" step="${m.step}" value="${esc(cur[m.key] == null ? '' : cur[m.key])}"></div>`).join('')}</div>
      <button class="btn btn-primary btn-block" type="submit">Save metrics</button></form>`);
}

function saveHealthForm(fd) {
  const entry = {};
  HEALTH_METRICS.forEach((m) => { const v = String(fd.get(m.key) || '').trim(); if (v !== '') entry[m.key] = num(v); });
  dashState().health.days[todayKey()] = entry;
  save(); closeModal(); render(); toast('Health metrics saved');
}

/* ---------- Activities (Strava / GPX) ---------- */
const toRad = (d) => (d * Math.PI) / 180;
function haversine(a, b) {
  const R = 6371000, dLat = toRad(b[0] - a[0]), dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// points: [lat, lon, ele|null, timeMs|null, hr|null]
function activityStats(points) {
  let dist = 0, gain = 0, lastEle = null;
  const cum = [0];
  for (let i = 1; i < points.length; i++) {
    dist += haversine(points[i - 1], points[i]);
    cum.push(dist);
  }
  points.forEach((p) => {
    if (p[2] == null) return;
    if (lastEle == null) { lastEle = p[2]; return; }
    const d = p[2] - lastEle;
    if (Math.abs(d) >= 2) { if (d > 0) gain += d; lastEle = p[2]; }
  });
  const t0 = points[0][3], t1 = points[points.length - 1][3];
  const duration = t0 && t1 ? (t1 - t0) / 1000 : null;
  const hrs = points.map((p) => p[4]).filter((v) => v);
  const avgHr = hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null;
  const maxHr = hrs.length ? Math.max.apply(null, hrs) : null;
  const splits = [];
  if (duration) {
    let nextKm = 1000, lastT = t0, lastIdx = 0;
    for (let i = 1; i < points.length; i++) {
      if (cum[i] >= nextKm) {
        const seg = points.slice(lastIdx, i + 1).map((p) => p[4]).filter(Boolean);
        splits.push({ km: nextKm / 1000, sec: (points[i][3] - lastT) / 1000, hr: seg.length ? Math.round(seg.reduce((a, b) => a + b, 0) / seg.length) : null });
        lastT = points[i][3]; lastIdx = i; nextKm += 1000;
      }
    }
  }
  let drift = null;
  if (hrs.length > 20 && duration) {
    const half = Math.floor(points.length / 2);
    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const h1 = points.slice(0, half).map((p) => p[4]).filter(Boolean), h2 = points.slice(half).map((p) => p[4]).filter(Boolean);
    const s1 = (cum[half] / ((points[half][3] - t0) / 1000)), s2 = ((dist - cum[half]) / ((t1 - points[half][3]) / 1000));
    if (h1.length && h2.length && s1 && s2) drift = ((avg(h2) / s2) / (avg(h1) / s1) - 1) * 100;
  }
  return { distance: dist, duration, gain: Math.round(gain), avgHr, maxHr, splits, drift: drift == null ? null : Math.round(drift * 10) / 10 };
}

function guessSport(stats, hint) {
  const h = (hint || '').toLowerCase();
  if (/ride|cycl|bike|biking/.test(h)) return 'Ride';
  if (/walk|hik/.test(h)) return 'Hike';
  if (/run/.test(h)) return 'Run';
  if (!stats.duration) return 'Run';
  const kmh = (stats.distance / 1000) / (stats.duration / 3600);
  return kmh > 16 ? 'Ride' : kmh < 6.5 ? 'Hike' : 'Run';
}

function downsample(points, max) {
  if (points.length <= max) return points;
  const step = points.length / max, out = [];
  for (let i = 0; i < max; i++) out.push(points[Math.floor(i * step)]);
  out.push(points[points.length - 1]);
  return out;
}

function parseGpx(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('Not a valid GPX file');
  const pts = Array.from(doc.getElementsByTagName('trkpt'));
  if (pts.length < 2) throw new Error('No GPS track found in this file');
  const points = pts.map((pt) => {
    const child = (name) => Array.from(pt.getElementsByTagName('*')).find((c) => c.localName.toLowerCase() === name);
    const ele = child('ele'), time = child('time'), hr = child('hr');
    return [num(pt.getAttribute('lat')), num(pt.getAttribute('lon')),
      ele ? num(ele.textContent) : null, time ? Date.parse(time.textContent) : null, hr ? num(hr.textContent) : null];
  });
  const nameEl = doc.getElementsByTagName('name')[0];
  const typeEl = doc.getElementsByTagName('type')[0];
  return { points, name: nameEl ? nameEl.textContent.trim() : '', type: typeEl ? typeEl.textContent.trim() : '' };
}

function addActivity(parsed, source) {
  const stats = activityStats(parsed.points);
  const sport = guessSport(stats, parsed.type + ' ' + parsed.name);
  const t0 = parsed.points[0][3];
  const date = t0 ? keyOf(new Date(t0)) : todayKey();
  const act = {
    id: uid(), source: source || 'GPX import', name: parsed.name || `${sport} ${fmtDate(date, { day: 'numeric', month: 'short' })}`,
    sport, date, startTime: t0 || null, stats, points: downsample(parsed.points, 600)
  };
  dashState().activities.unshift(act);
  ui.activityId = act.id;
  save();
  return act;
}

function importGpxFile(file) {
  file.text().then((txt) => {
    const act = addActivity(parseGpx(txt), 'GPX import');
    render();
    toast(`Imported ${act.name}`);
  }).catch((e) => toast(e && e.message ? e.message : 'Could not read that GPX file.'));
}

const fmtDuration = (sec) => {
  if (sec == null) return '–';
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60);
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
};
const fmtPace = (secPerKm) => (secPerKm ? `${Math.floor(secPerKm / 60)}:${pad(Math.round(secPerKm % 60))}` : '–');

function routeMapSvg(act) {
  const pts = act.points;
  const lat0 = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const k = Math.cos(toRad(lat0));
  const xs = pts.map((p) => p[1] * k), ys = pts.map((p) => -p[0]);
  const minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
  const W = 600, H = 340, padPx = 28;
  const scale = Math.min((W - padPx * 2) / ((maxX - minX) || 1e-6), (H - padPx * 2) / ((maxY - minY) || 1e-6));
  const offX = (W - (maxX - minX) * scale) / 2, offY = (H - (maxY - minY) * scale) / 2;
  const P = (i) => [offX + (xs[i] - minX) * scale, offY + (ys[i] - minY) * scale];
  const line = pts.map((_, i) => P(i).map((v) => v.toFixed(1)).join(',')).join(' ');
  // km markers
  let cum = 0, next = 1000;
  const marks = [];
  for (let i = 1; i < pts.length; i++) {
    cum += haversine(pts[i - 1], pts[i]);
    if (cum >= next) { const q = P(i); marks.push(`<g class="km-mark"><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="8"/><text x="${q[0].toFixed(1)}" y="${(q[1] + 3).toFixed(1)}">${next / 1000}</text></g>`); next += 1000; }
  }
  const showMarks = marks.length <= 30 ? marks.join('') : '';
  const s = P(0), e = P(pts.length - 1);
  // scale bar: 1 km (or 500 m) in px
  const metresPerDeg = 111320;
  const pxPerMetre = scale / metresPerDeg;
  const barM = pxPerMetre * 1000 > 220 ? 200 : pxPerMetre * 1000 < 40 ? 5000 : 1000;
  const barPx = pxPerMetre * barM;
  const midLat = lat0.toFixed(5), midLon = (pts.reduce((a, p) => a + p[1], 0) / pts.length).toFixed(5);
  return `<div class="route-map">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Route map">
      <defs><pattern id="mapgrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" class="grid-line"/></pattern></defs>
      <rect width="${W}" height="${H}" class="map-bg"/><rect width="${W}" height="${H}" fill="url(#mapgrid)"/>
      <polyline points="${line}" class="route-shadow"/><polyline points="${line}" class="route-line"/>
      ${showMarks}
      <circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="7" class="pin-start"/>
      <circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="7" class="pin-end"/>
      <g class="scale-bar" transform="translate(16 ${H - 18})"><path d="M0 0H${barPx.toFixed(1)}M0 -5V0M${barPx.toFixed(1)} -5V0"/>
        <text x="${(barPx / 2).toFixed(1)}" y="-8">${barM >= 1000 ? barM / 1000 + ' km' : barM + ' m'}</text></g>
      <text x="${W - 14}" y="22" class="north">N ↑</text>
    </svg>
    <div class="map-legend"><span><i class="lg-start"></i>Start</span><span><i class="lg-end"></i>Finish</span>
      <a href="https://www.openstreetmap.org/?mlat=${midLat}&amp;mlon=${midLon}#map=14/${midLat}/${midLon}" target="_blank" rel="noopener">Open area in OpenStreetMap ↗</a></div>
  </div>`;
}

function renderStravaSection() {
  const acts = dashState().activities;
  const act = acts.find((a) => a.id === ui.activityId) || acts[0];
  const header = `<div class="row between"><h3>${svgIcon('route')} Strava activity</h3>
    <span class="tag ${state.stravaConnected ? 'connected' : ''}">${state.stravaConnected ? `${svgIcon('link')} Strava` : 'Not connected'}</span></div>`;
  const buttons = `<div class="row">
      <button class="btn btn-small btn-orange" data-action="strava-connect">${svgIcon('link')} Connect Strava</button>
      <label class="btn btn-small" style="margin:0">${svgIcon('upload')} Import GPX<input type="file" accept=".gpx,application/gpx+xml" data-field="gpx" hidden></label>
      ${act ? `<button class="btn btn-small btn-ghost" data-action="delete-activity" data-id="${act.id}">${svgIcon('trash')} Remove</button>` : ''}
    </div>`;
  if (!act) {
    return `<section class="card dash-card">${header}
      <div class="empty">${svgIcon('route', 'big')}<div>Once Strava is connected your latest run or ride appears here with a route map and stats.<br>You can already import a GPX file (Strava → activity → ⋯ → Export GPX).</div></div>
      ${buttons}</section>`;
  }
  const st = act.stats;
  const km = st.distance / 1000;
  const pace = st.duration ? st.duration / km : null;
  const speed = st.duration ? km / (st.duration / 3600) : null;
  const chips = acts.length > 1 ? `<div class="chips" style="margin-bottom:10px">${acts.slice(0, 8).map((a) =>
    `<button class="chip ${a.id === act.id ? 'active' : ''}" data-action="select-activity" data-id="${a.id}">${esc(fmtDate(a.date, { day: 'numeric', month: 'short' }))} · ${esc(a.sport)}</button>`).join('')}</div>` : '';
  const splitRows = st.splits.length ? `<details class="splits"><summary>Splits (${st.splits.length})</summary>
    <table class="sets"><thead><tr><th>Km</th><th>${act.sport === 'Ride' ? 'Speed' : 'Pace'}</th><th>HR</th></tr></thead><tbody>
    ${st.splits.map((s) => `<tr><td>${s.km}</td><td>${act.sport === 'Ride' ? (3600 / s.sec).toFixed(1) + ' km/h' : fmtPace(s.sec) + ' /km'}</td><td>${s.hr || '–'}</td></tr>`).join('')}
    </tbody></table></details>` : '';
  return `<section class="card dash-card">${header}${chips}
    <div class="act-title"><b>${esc(act.name)}</b> <span class="muted small">· ${esc(act.sport)} · ${esc(fmtDate(act.date, { weekday: 'long', day: 'numeric', month: 'short' }))} · ${esc(act.source)}</span></div>
    ${routeMapSvg(act)}
    <div class="act-stats">
      <div><span>Distance</span><b>${km.toFixed(2)}<small>km</small></b></div>
      <div><span>Time</span><b>${fmtDuration(st.duration)}</b></div>
      <div><span>${act.sport === 'Ride' ? 'Avg speed' : 'Avg pace'}</span><b>${act.sport === 'Ride' ? (speed ? speed.toFixed(1) : '–') + '<small>km/h</small>' : fmtPace(pace) + '<small>/km</small>'}</b></div>
      <div><span>Elevation</span><b>${st.gain}<small>m</small></b></div>
      <div><span>Avg HR</span><b>${st.avgHr || '–'}<small>bpm</small></b></div>
      <div><span>Max HR</span><b>${st.maxHr || '–'}<small>bpm</small></b></div>
    </div>
    ${splitRows}
    ${buttons}
  </section>`;
}

function openStravaConnect() {
  openModal(`
    <h2>Connect Strava</h2>
    <p>Strava sign-in needs a small server to keep the Strava app secret safe, so it can't run inside a purely on-device app yet.</p>
    <div class="day-note"><p class="small"><b>What works today:</b> open the activity on strava.com → <b>⋯</b> → <b>Export GPX</b>, then tap <b>Import GPX</b> here. You get the full route map, splits, heart rate and coaching.</p></div>
    <p class="muted small">When the sync server is added, activities will appear here automatically after each upload.</p>
    <label class="btn btn-primary btn-block" style="margin:0">${svgIcon('upload')} Import a GPX file now<input type="file" accept=".gpx,application/gpx+xml" data-field="gpx" hidden></label>`);
}

/* ---------- Coach: critique + nutrition ---------- */
function maxHeartRate() {
  const acts = dashState().activities;
  const seen = Math.max.apply(null, [0].concat(acts.map((a) => a.stats.maxHr || 0)));
  return Math.max(num(state.settings.maxHr) || 190, seen);
}

function bodyWeight() {
  const h = latestHealth();
  return (h && h.weight) ? num(h.weight) : (num(state.settings.bodyWeight) || 75);
}

function classifySession(act) {
  const st = act.stats;
  const mins = st.duration ? st.duration / 60 : 0;
  const hrPct = st.avgHr ? st.avgHr / maxHeartRate() : null;
  const paces = st.splits.filter((s) => s.sec > 0).map((s) => s.sec);
  let cv = 0;
  if (paces.length >= 3) {
    const m = paces.reduce((a, b) => a + b, 0) / paces.length;
    cv = Math.sqrt(paces.reduce((a, b) => a + (b - m) ** 2, 0) / paces.length) / m;
  }
  if (act.sport === 'Hike') return { type: 'Active recovery / hike', zone: 'Zone 1–2', cv, hrPct, mins };
  if (mins >= (act.sport === 'Ride' ? 150 : 75)) return { type: act.sport === 'Ride' ? 'Long endurance ride' : 'Long run', zone: 'Zone 2', cv, hrPct, mins };
  if (cv > 0.08 && paces.length >= 4) return { type: 'Intervals / fartlek', zone: 'Zone 4–5', cv, hrPct, mins };
  if (hrPct != null && hrPct >= 0.84) return { type: 'Threshold / tempo', zone: 'Zone 4', cv, hrPct, mins };
  if (hrPct != null && hrPct >= 0.76) return { type: 'Steady aerobic', zone: 'Zone 3', cv, hrPct, mins };
  return { type: hrPct == null ? 'Aerobic session' : 'Easy aerobic', zone: hrPct == null ? 'HR not recorded' : 'Zone 1–2', cv, hrPct, mins };
}

const SESSION_TARGETS = {
  'Long run': ['Aerobic endurance & fatigue resistance', 'Fat oxidation (using fat as fuel)', 'Glycogen storage capacity', 'Muscle, tendon & joint durability'],
  'Long endurance ride': ['Aerobic endurance', 'Fat oxidation', 'Glycogen storage capacity', 'Pedalling efficiency under fatigue'],
  'Intervals / fartlek': ['VO₂ max (top-end aerobic power)', 'Running economy at speed', 'Lactate tolerance', 'Neuromuscular power'],
  'Threshold / tempo': ['Lactate threshold — hold a faster pace for longer', 'Race-pace confidence', 'Mental toughness'],
  'Steady aerobic': ['Aerobic capacity', 'Mitochondrial density & capillaries', 'Marathon-type pace control'],
  'Easy aerobic': ['Aerobic base', 'Recovery & blood flow', 'Mitochondrial density', 'Fat metabolism'],
  'Aerobic session': ['Aerobic base & general fitness'],
  'Active recovery / hike': ['Recovery & time on feet', 'Low-intensity fat metabolism', 'Leg & hip strength on climbs']
};

function estimateKcal(act, cls) {
  const kg = bodyWeight(), km = act.stats.distance / 1000;
  if (act.sport === 'Run') return Math.round(kg * km * 1.0);
  if (act.sport === 'Hike') return Math.round(kg * km * 0.75 + act.stats.gain * kg * 0.01);
  const mins = cls.mins || 0;
  const met = cls.hrPct == null ? 7 : cls.hrPct >= 0.84 ? 10 : cls.hrPct >= 0.76 ? 8 : 6;
  return Math.round(met * kg * (mins / 60));
}

function sessionVerdict(act, cls, ready) {
  const st = act.stats;
  const good = [], watch = [];
  let score = 7;
  if (st.splits.length >= 3 && cls.type !== 'Intervals / fartlek') {
    const half = Math.floor(st.splits.length / 2);
    const avg = (a) => a.reduce((s, x) => s + x.sec, 0) / a.length;
    const first = avg(st.splits.slice(0, half)), second = avg(st.splits.slice(half));
    const diff = (second - first) / first;
    if (diff < -0.01) { good.push(`Negative split — second half ${Math.round(-diff * 100)}% faster. Great pacing control.`); score += 1; }
    else if (diff > 0.05) { watch.push(`You faded: second half was ${Math.round(diff * 100)}% slower. Start a touch easier next time.`); score -= 1; }
    else good.push('Even pacing from start to finish.');
    if (cls.cv < 0.04) good.push('Very consistent km splits.');
  }
  if (st.drift != null) {
    if (st.drift > 8) { watch.push(`Cardiac drift of ${st.drift}% — heart rate climbed while pace held. Usually heat, dehydration or under-fuelling.`); score -= 1; }
    else if (st.drift < 4) good.push(`Low cardiac drift (${st.drift}%) — your aerobic engine handled this comfortably.`);
  }
  if (cls.type === 'Easy aerobic' && cls.hrPct && cls.hrPct > 0.75) watch.push('Heart rate crept above easy territory. Keep easy days truly easy.');
  if (cls.type === 'Threshold / tempo' || cls.type === 'Intervals / fartlek') { good.push('Quality, high-intensity work completed.'); score += 0.5; }
  if (ready) {
    if (ready.score < 55 && cls.hrPct && cls.hrPct > 0.8) { watch.push(`You pushed hard on a low-readiness day (${ready.score}/100: ${ready.notes.join(', ') || 'below baseline'}). Prioritise recovery.`); score -= 1; }
    else if (ready.score < 55) good.push(`Sensible effort for a low-readiness day (${ready.score}/100).`);
    else if (ready.score >= 80) good.push(`You went in well recovered (readiness ${ready.score}/100).`);
  }
  if (!st.avgHr) watch.push('No heart-rate data in this file — wear a HR strap or watch for sharper analysis.');
  return { score: Math.max(1, Math.min(10, Math.round(score))), good, watch };
}

function nutritionPlan(act, cls) {
  const kg = bodyWeight();
  const kcal = estimateKcal(act, cls);
  const hard = /Intervals|Threshold|Long/.test(cls.type);
  const mins = cls.mins || 0;
  const carbPerKg = mins >= 90 || /Long/.test(cls.type) ? 1.2 : hard ? 1.0 : mins >= 45 ? 0.8 : 0.5;
  const carbs = Math.round(kg * carbPerKg / 5) * 5;
  const protein = Math.round(Math.min(40, Math.max(20, kg * 0.3)) / 5) * 5;
  const fluidL = Math.round((mins / 60) * (act.sport === 'Ride' ? 0.6 : 0.8) * 1.5 * 10) / 10;
  const sodium = mins >= 75 || (act.stats.drift != null && act.stats.drift > 8);
  const todayIntake = (state.food[act.date] || []).reduce((s, f) => s + num(f.kcal), 0);
  const goal = num(state.settings.calorieGoal);
  const meals = carbPerKg >= 1
    ? ['Rice bowl with chicken or salmon and veg', 'Bagel with eggs + a glass of milk', 'Pasta with lean mince bolognese']
    : ['Greek yogurt with banana and granola', 'Wholemeal wrap with chicken and salad', 'Chocolate milk + a piece of fruit'];
  return { kcal, carbs, carbPerKg, protein, fluidL: Math.max(0.4, fluidL), sodium, todayIntake, goal, meals };
}

function renderCoachSection() {
  const acts = dashState().activities;
  const act = acts.find((a) => a.id === ui.activityId) || acts[0];
  const ready = act ? readiness(act.date) : readiness(todayKey());
  if (!act) {
    return `<section class="card dash-card coach">
      <h3>${svgIcon('spark')} Session coach</h3>
      <div class="empty">${svgIcon('spark', 'big')}<div>Import or sync an activity and the coach will review how it went, what it trained, and what to eat afterwards — using your health data too.</div></div>
      ${ready ? `<p class="small">Today's readiness: <b>${ready.score}/100 (${esc(ready.label)})</b>${ready.notes.length ? ` — ${esc(ready.notes.join(', '))}` : ''}.</p>` : ''}
    </section>`;
  }
  const cls = classifySession(act);
  const v = sessionVerdict(act, cls, ready);
  const n = nutritionPlan(act, cls);
  const targets = SESSION_TARGETS[cls.type] || SESSION_TARGETS['Aerobic session'];
  const balance = n.goal ? n.goal + n.kcal - n.todayIntake : null;
  return `<section class="card dash-card coach">
    <div class="row between"><h3>${svgIcon('spark')} Session coach</h3><span class="tag">${esc(act.name)}</span></div>
    <div class="coach-grid">
      <div class="coach-block">
        <div class="eyebrow">How it went</div>
        <div class="verdict"><span class="verdict-score">${v.score}<small>/10</small></span>
          <div><b>${esc(cls.type)}</b><div class="muted small">${esc(cls.zone)}${cls.hrPct ? ` · avg ${Math.round(cls.hrPct * 100)}% of max HR` : ''}</div></div></div>
        <ul class="coach-list">${v.good.map((g) => `<li class="good">${svgIcon('check')}<span>${esc(g)}</span></li>`).join('')}
          ${v.watch.map((w) => `<li class="watch">${svgIcon('warning')}<span>${esc(w)}</span></li>`).join('')}</ul>
      </div>
      <div class="coach-block">
        <div class="eyebrow">What it targeted</div>
        <ul class="coach-list">${targets.map((t) => `<li>${svgIcon('target')}<span>${esc(t)}</span></li>`).join('')}</ul>
        ${ready ? `<p class="small muted">Readiness that day: <b>${ready.score}/100</b> (${esc(ready.label)})</p>` : '<p class="small muted">Connect health data to factor in sleep, HRV and resting HR.</p>'}
      </div>
      <div class="coach-block nutrition">
        <div class="eyebrow">Recovery nutrition</div>
        <p class="small">Estimated burn: <b>~${n.kcal} kcal</b> (based on ${bodyWeight()} kg).</p>
        <div class="macro-row">
          <div><b>${n.carbs}g</b><span>carbs</span></div>
          <div><b>${n.protein}g</b><span>protein</span></div>
          <div><b>${n.fluidL}L</b><span>fluid</span></div>
        </div>
        <ul class="coach-list">
          <li>${svgIcon('bolt')}<span>Within 60 min: ~${n.carbs}g carbs (${n.carbPerKg} g/kg) + ${n.protein}g protein to refill glycogen and start muscle repair.</span></li>
          <li>${svgIcon('flame')}<span>Drink ~${n.fluidL} L over the next few hours${n.sodium ? ', with electrolytes or a salty meal to replace sodium' : ''}.</span></li>
          ${/Long|Intervals|Threshold/.test(cls.type) ? `<li>${svgIcon('moon')}<span>Before bed: 30–40g slow protein (Greek yogurt, cottage cheese or casein) to support overnight recovery.</span></li>` : ''}
        </ul>
        <p class="small"><b>Ideas:</b> ${n.meals.map(esc).join(' · ')}</p>
        ${balance != null ? `<p class="small muted">Calories on ${esc(fmtDate(act.date, { weekday: 'short' }))}: ${n.todayIntake} eaten of ${n.goal} goal + ~${n.kcal} burned → <b>${balance >= 0 ? `${balance} kcal left to eat` : `${-balance} kcal over`}</b>.</p>` : ''}
      </div>
    </div>
    <p class="muted small" style="margin-top:10px">General guidance, not medical advice. Adjust to your goals (e.g. fat loss vs. performance).</p>
  </section>`;
}

function renderDashboard() {
  dashState();
  const empty = !DEMO && !state.activities.length && !latestHealth();
  return `${viewTitle('Performance overview', 'Dashboard')}
    ${empty ? `<div class="demo-strip">Nothing connected yet. <a href="index.html?demo=1&amp;view=dashboard">See the dashboard with sample data</a> (your own data isn't touched).</div>` : ''}
    ${renderHealthSection()}
    ${renderStravaSection()}
    ${renderCoachSection()}`;
}

const DASH_ACTIONS = {
  'health-connect': () => openHealthConnect(),
  'health-source': (t) => { dashState().health.source = t.dataset.src; save(); closeModal(); render(); toast(`${t.dataset.src} selected`); },
  'health-entry': () => openHealthEntry(),
  'strava-connect': () => openStravaConnect(),
  'select-activity': (t) => { ui.activityId = t.dataset.id; render(); },
  'delete-activity': (t) => {
    const id = t.dataset.id;
    askConfirm('Remove this activity from the dashboard?', 'Remove activity', () => {
      state.activities = state.activities.filter((a) => a.id !== id);
      ui.activityId = null; save(); render(); toast('Activity removed');
    });
  }
};

/* ---------- Demo data ---------- */
// Builds a realistic looped GPS track: geometry first, then timestamps from a per-point speed so pace/HR are accurate.
function demoTrack(o) {
  const N = o.points || 600;
  const rDeg = (o.km * 1000) / (2 * Math.PI * 111320) / 1.08;
  const lonScale = 1 / Math.cos(toRad(o.lat));
  const geo = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const wob = 1 + (o.wobble || 0.22) * Math.sin(a * 3 + (o.phase || 0)) + 0.08 * Math.cos(a * 7);
    geo.push([o.lat + rDeg * wob * Math.sin(a) * (o.stretchLat || 1), o.lon + rDeg * wob * Math.cos(a) * lonScale * (o.stretchLon || 1),
      o.ele0 + o.hill * Math.max(0, Math.sin(a - 0.6)) + 3 * Math.sin(a * 11)]);
  }
  let t = o.start.getTime();
  return geo.map((g, i) => {
    const prog = i / N;
    if (i) t += (haversine(geo[i - 1], g) / o.speed(prog, i)) * 1000;
    return [g[0], g[1], g[2], Math.round(t), Math.round(o.hr(prog, i))];
  });
}

function demoDate(daysAgo, h, m) { const d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(h, m, 0, 0); return d; }

function seedDashboardDemo() {
  dashState();
  state.health.source = 'Apple Health';
  state.health.days = {};
  for (let i = 13; i >= 0; i--) {
    const k = keyOf(addDays(new Date(), -i));
    const wobble = Math.sin(i * 1.7);
    state.health.days[k] = {
      rhr: Math.round(52 + wobble * 2 + (i === 0 ? 3 : 0)), hrv: Math.round(68 + wobble * 6 - (i === 0 ? 9 : 0)),
      sleep: Math.round((7.4 + Math.cos(i) * 0.7 - (i === 0 ? 1.1 : 0)) * 10) / 10,
      steps: Math.round(9000 + Math.sin(i * 2.3) * 3000), active: Math.round(560 + Math.cos(i * 1.3) * 180),
      weight: Math.round((78.6 - i * 0.04 + wobble * 0.2) * 10) / 10, vo2: Math.round((50.6 + (13 - i) * 0.05) * 10) / 10
    };
  }
  state.activities = [];

  // 5 days ago: long hilly ride
  addActivity({ name: 'Sunday Long Ride – Valley loop', type: 'cycling', points: demoTrack({
    km: 72, lat: 51.718, lon: -2.152, ele0: 90, hill: 160, points: 760, wobble: 0.3, phase: 1.2, stretchLon: 1.25, start: demoDate(5, 8, 30),
    speed: (p, i) => (29 - 9 * Math.max(0, Math.sin(p * Math.PI * 2 - 0.6)) + Math.sin(i / 7)) / 3.6,
    hr: (p, i) => 132 + 16 * Math.max(0, Math.sin(p * Math.PI * 2 - 0.6)) + p * 6 + Math.sin(i / 5) * 2
  }) }, 'Strava (demo)');

  // 3 days ago: interval session — 6 × 1 km hard with easy recoveries
  const isHard = (p) => { const seg = Math.floor(p * 12); return seg >= 1 && seg <= 11 && seg % 2 === 1; };
  addActivity({ name: 'Track Intervals – 6 × 1 km', type: 'running', points: demoTrack({
    km: 12, lat: 51.4602, lon: -2.6061, ele0: 30, hill: 6, points: 720, wobble: 0.12, phase: 0.4, stretchLat: 0.7, start: demoDate(3, 18, 5),
    speed: (p, i) => (isHard(p) ? 1000 / 238 : 1000 / 352) + Math.sin(i / 4) * 0.05,
    hr: (p, i) => (isHard(p) ? 171 : 146) + p * 4 + Math.sin(i / 6) * 2
  }) }, 'Strava (demo)');

  // Yesterday: easy run with a hill and some late drift
  addActivity({ name: 'Morning Run – Harbourside loop', type: 'running', points: demoTrack({
    km: 10.4, lat: 51.4545, lon: -2.5879, ele0: 40, hill: 38, points: 640, start: demoDate(1, 7, 12),
    speed: (p, i) => 1000 / (322 + 40 * Math.max(0, Math.sin(p * Math.PI * 2 - 0.6)) + p * 14) + Math.sin(i / 9) * 0.03,
    hr: (p, i) => 136 + p * 15 + 7 * Math.max(0, Math.sin(p * Math.PI * 2 - 0.6)) + Math.sin(i / 9) * 2
  }) }, 'Strava (demo)');

  // Food logged on each activity day so the coach's calorie balance has data
  [[5, [['Porridge & berries', 480, 15, 'Breakfast'], ['Energy gels × 3', 300, 0, 'Snacks'], ['Chicken pasta', 820, 52, 'Dinner']]],
   [3, [['Bagel with eggs', 520, 26, 'Breakfast'], ['Tuna salad wrap', 540, 38, 'Lunch'], ['Salmon, rice & greens', 690, 44, 'Dinner']]],
   [1, [['Overnight oats', 450, 22, 'Breakfast'], ['Chicken burrito bowl', 640, 46, 'Lunch'], ['Protein shake', 180, 30, 'Snacks']]]]
    .forEach(([ago, foods]) => {
      const k = keyOf(addDays(new Date(), -ago));
      if (!(state.food[k] || []).length) state.food[k] = foods.map(([name, kcal, protein, meal]) => ({ id: uid(), name, kcal, protein, meal }));
    });

  state.stravaConnected = true;
  state.demoDashVersion = 2;
  save();
}
