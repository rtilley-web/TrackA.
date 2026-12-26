'use strict';

/* ---------- Storage ---------- */
const DEMO = new URLSearchParams(window.location.search).has('demo');
const STORAGE_KEY = DEMO ? 'repwise-demo-v1' : 'repwise-data-v1';
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

function defaultState() {
  return {
    plan: {},            // { 'YYYY-MM-DD': { items: [...], completed: historyId|null, rest: bool } }
    history: [],         // completed workouts
    food: {},            // { 'YYYY-MM-DD': [ {id, name, kcal, protein, meal} ] }
    customExercises: [],
    myFoods: [],         // foods saved from barcode scans / online search / created by the user
    activeProgram: null, // { id, startKey }
    settings: {
      calorieGoal: 2200,
      proteinGoal: 150,
      weeklyTarget: 3,
      bodyWeight: 75,
      maxHr: 190,
      workoutReminder: '18:00',
      foodReminder: '20:30',
      notifications: false,
      units: 'kg'
    },
    notified: {}
  };
}

function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    return Object.assign(base, saved, { settings: Object.assign(base.settings, saved.settings || {}) });
  } catch (e) {
    return base;
  }
}

let state = loadState();
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

/* ---------- Helpers ---------- */
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return addDays(x, -((x.getDay() + 6) % 7)); };
const todayKey = () => keyOf(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const weekdayIdx = (k) => (fromKey(k).getDay() + 6) % 7;
const fmtDate = (k, opts) => fromKey(k).toLocaleDateString(undefined, opts || { weekday: 'short', day: 'numeric', month: 'short' });
const num = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function allExercises() { return EXERCISES.concat(state.customExercises); }
function exById(id) { return allExercises().find((e) => e.id === id); }

function getDay(key, create) {
  if (!state.plan[key] && create) state.plan[key] = { items: [], completed: null, rest: false };
  return state.plan[key];
}

function dayStatus(key) {
  const d = state.plan[key];
  if (!d) return '';
  if (d.completed) return 'done';
  if (d.items.length && key < todayKey()) return 'missed';
  if (d.items.length) return 'planned';
  if (d.rest) return 'rest';
  return '';
}

function workoutsInWeek(monday) {
  const start = keyOf(monday), end = keyOf(addDays(monday, 6));
  return state.history.filter((h) => h.date >= start && h.date <= end).length;
}

function weekStreak() {
  const target = Math.max(1, num(state.settings.weeklyTarget));
  let w = mondayOf(new Date());
  let streak = workoutsInWeek(w) >= target ? 1 : 0;
  w = addDays(w, -7);
  while (workoutsInWeek(w) >= target) { streak++; w = addDays(w, -7); }
  return streak;
}

function setVolume(sets, type) {
  if (type === 'cardio') return 0;
  return sets.reduce((sum, s) => sum + num(s.reps) * num(s.weight), 0);
}

/* ---------- UI state ---------- */
const ui = {
  view: 'week',
  weekStart: mondayOf(new Date()),
  selected: todayKey(),
  foodDate: todayKey(),
  exSearch: '',
  exMuscle: 'All',
  exEquip: 'All',
  pickerDay: null,
  pickerSearch: '',
  pickerMuscle: 'All',
  histOpen: {}
};
let deferredInstall = null;

const viewEl = document.getElementById('view');
const modalEl = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const toastEl = document.getElementById('toast');

let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
}

function openModal(html) { stopScanner(); modalBody.innerHTML = html; modalEl.hidden = false; }
function closeModal() { stopScanner(); modalEl.hidden = true; modalBody.innerHTML = ''; }

// In-app replacement for window.confirm(), which sandboxed previews and some installed apps silently block.
let pendingConfirm = null;
function askConfirm(message, yesLabel, onYes) {
  pendingConfirm = onYes;
  openModal(`<h2>Are you sure?</h2><p>${esc(message)}</p>
    <div class="row" style="margin-top:16px">
      <button class="btn grow" data-action="close-modal">Cancel</button>
      <button class="btn btn-danger grow" data-action="confirm-yes">${esc(yesLabel || 'Confirm')}</button>
    </div>`);
}

/* ---------- Render ---------- */
function render() {
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.view === ui.view));
  const views = { dashboard: renderDashboard, week: renderWeek, history: renderHistory, calories: renderCalories, exercises: renderExercises, programs: renderPrograms, settings: renderSettings };
  viewEl.innerHTML = (DEMO ? '<div class="demo-strip"><b>Demo mode</b> — sample data only, your real data is untouched. <a href="index.html">Exit demo</a></div>' : '') + views[ui.view]();
}

const MYTH_MOTTOS = [
  'Consistency beats intensity.',
  'Earn the recovery.',
  'Small gains. Every day.',
  'Data in. Performance out.',
  'The session you skip is the one you needed.',
  'Train with intent.',
  'Discipline is the shortcut.',
  'Show up. Log it. Repeat.',
  'Progress is measured, not guessed.'
];

function mythMotto() {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const dayOfYear = Math.floor((new Date() - start) / 86400000);
  return MYTH_MOTTOS[dayOfYear % MYTH_MOTTOS.length];
}

function viewTitle(greek, title, extra) {
  return `<div class="view-title"><div class="eyebrow greek">${greek}</div>${extra ? `<div class="row between"><h2>${title}</h2>${extra}</div>` : `<h2>${title}</h2>`}</div>`;
}

function accountabilityBanner() {
  const target = Math.max(1, num(state.settings.weeklyTarget));
  const monday = mondayOf(new Date());
  const done = workoutsInWeek(monday);
  const today = todayKey();
  const missed = [];
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(monday, i));
    if (k < today && dayStatus(k) === 'missed') missed.push(DAY_NAMES[i]);
  }
  const t = state.plan[today];
  const lines = [];
  let warn = false;
  if (done >= target) lines.push(`${svgIcon('trophy')} <b>${done}/${target}</b> workouts this week — target hit!`);
  else lines.push(`${svgIcon('flame')} <b>${done}/${target}</b> workouts this week — <b>${target - done}</b> to go.`);
  if (missed.length) { warn = true; lines.push(`${svgIcon('warning')} You missed <b>${missed.join(', ')}</b>. No excuses — get back on it today.`); }
  if (t && t.items.length && !t.completed) lines.push(`${svgIcon('bolt')} Today: <b>${t.items.length}</b> exercise${t.items.length > 1 ? 's' : ''} planned. Tick them off!`);
  else if (t && t.completed) lines.push(`${svgIcon('check')} Today's workout is done. Nice work.`);
  else if (!t || (!t.items.length && !t.rest)) lines.push(`${svgIcon('list')} Nothing planned today. Add a workout or mark it as a rest day.`);
  const streak = weekStreak();
  if (streak > 0) lines.push(`${svgIcon('calendar')} Weekly streak: <b>${streak}</b> week${streak > 1 ? 's' : ''} hitting your goal.`);
  return `<section class="banner ${warn ? 'warn' : ''}"><p class="motto">“${esc(mythMotto())}”</p>${lines.map((l) => `<p>${l}</p>`).join('')}</section>`;
}

function renderWeek() {
  const start = ui.weekStart;
  const end = addDays(start, 6);
  const today = todayKey();
  let days = '';
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(start, i));
    const d = state.plan[k];
    const st = dayStatus(k);
    const info = st === 'done' ? 'Done' : st === 'missed' ? 'Missed' : st === 'rest' ? 'Rest' : d && d.items.length ? `${d.items.length} ex` : '';
    days += `<button class="day ${st} ${k === today ? 'today' : ''} ${k === ui.selected ? 'selected' : ''}" data-action="select-day" data-key="${k}">
      <div class="dname">${DAY_NAMES[i]}</div>
      <div class="dnum">${fromKey(k).getDate()}</div>
      <div class="dinfo">${info}</div>
      ${st ? `<span class="dot ${st}"></span>` : ''}
    </button>`;
  }
  const isThisWeek = keyOf(start) === keyOf(mondayOf(new Date()));
  return `
    ${accountabilityBanner()}
    <div class="week-nav">
      <button class="btn btn-small" data-action="week-prev" aria-label="Previous week">‹ Prev</button>
      <div class="center">
        <strong>${fmtDate(keyOf(start), { day: 'numeric', month: 'short' })} – ${fmtDate(keyOf(end), { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
        ${isThisWeek ? '<div class="muted small">This week</div>' : '<div><button class="btn btn-ghost btn-small" data-action="week-today">Back to this week</button></div>'}
      </div>
      <button class="btn btn-small" data-action="week-next" aria-label="Next week">Next ›</button>
    </div>
    <div class="week-grid">${days}</div>
    ${renderDayPanel(ui.selected)}
    <div class="row">
      <button class="btn btn-small" data-action="copy-last-week">${svgIcon('repeat')} Copy last week's plan into this week</button>
    </div>`;
}

// Most recent logged performance of an exercise before a given day (used for the greyed "last time" hints).
function lastPerformance(exId, beforeKey) {
  let best = null;
  state.history.forEach((h) => {
    if (h.date >= beforeKey || (best && h.date <= best.date)) return;
    const e = h.exercises.find((x) => x.exId === exId && x.sets.length);
    if (e) best = { date: h.date, sets: e.sets, units: h.units || state.settings.units };
  });
  return best;
}

function renderSetsTable(item, ex, locked, prev) {
  const cardio = ex && ex.type === 'cardio';
  const units = state.settings.units;
  const prevVal = (i, field) => {
    if (!prev) return '';
    const p = prev.sets[i];
    if (!p || (p[field] === '' || p[field] == null)) return '<div class="prev-val">–</div>';
    const suffix = field === 'weight' ? (cardio ? ' km' : ` ${prev.units}`) : (cardio ? ' min' : '');
    return `<div class="prev-val">${esc(p[field])}${suffix}</div>`;
  };
  const rows = item.sets.map((s, i) => {
    const p = prev && prev.sets[i];
    return `
    <tr class="${s.done ? 'done' : ''}">
      <td class="setno">${i + 1}</td>
      <td><input type="number" inputmode="numeric" min="0" value="${esc(s.reps)}" data-field="reps" data-item="${item.id}" data-set="${i}" ${locked ? 'disabled' : ''} aria-label="${cardio ? 'Minutes' : 'Reps'}">${prevVal(i, 'reps')}</td>
      <td><input type="number" inputmode="decimal" min="0" step="0.5" value="${esc(s.weight)}" ${p && p.weight !== '' ? `placeholder="${esc(p.weight)}"` : ''} data-field="weight" data-item="${item.id}" data-set="${i}" ${locked ? 'disabled' : ''} aria-label="${cardio ? 'Distance' : 'Weight'}">${prevVal(i, 'weight')}</td>
      <td class="chk"><input type="checkbox" ${s.done ? 'checked' : ''} data-field="done" data-item="${item.id}" data-set="${i}" ${locked ? 'disabled' : ''} aria-label="Set done"></td>
      <td class="del">${locked ? '' : `<button class="icon-btn" data-action="remove-set" data-item="${item.id}" data-set="${i}" aria-label="Remove set">${svgIcon('close')}</button>`}</td>
    </tr>`;
  }).join('');
  return `${prev ? `<div class="prev-summary">Grey = last time (${esc(fmtDate(prev.date, { weekday: 'short', day: 'numeric', month: 'short' }))})</div>` : ''}
    <table class="sets">
    <thead><tr><th class="setno">Set</th><th>${cardio ? 'Minutes' : 'Reps'}</th><th>${cardio ? 'Distance (km)' : `Weight (${units})`}</th><th class="chk">${svgIcon('check')}</th><th class="del"></th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

function renderDayPanel(key) {
  const d = state.plan[key];
  const title = `${DAY_FULL[weekdayIdx(key)]} ${fmtDate(key, { day: 'numeric', month: 'long' })}`;
  if (d && d.completed) {
    const h = state.history.find((x) => x.id === d.completed);
    return `<section class="card">
      <div class="row between"><h2>${esc(title)}</h2><span class="tag" style="color:var(--accent);border-color:var(--accent)">${svgIcon('check')} Completed</span></div>
      ${h ? historyDetail(h) : ''}
      <div class="row" style="margin-top:12px">
        <button class="btn btn-small" data-action="uncomplete" data-key="${key}">Undo completion</button>
      </div>
    </section>`;
  }
  const items = d ? d.items : [];
  const body = items.length ? items.map((it) => {
    const ex = exById(it.exId);
    return `<div class="ex-card">
      <div class="ex-head">
        <div><div class="ex-name">${esc(ex ? ex.name : it.name || 'Exercise')}</div>
          ${ex ? `<span class="tag">${esc(ex.muscle)}</span><span class="tag">${esc(ex.equipment)}</span>` : ''}</div>
        <button class="icon-btn" data-action="remove-item" data-item="${it.id}" aria-label="Remove exercise">${svgIcon('trash')}</button>
      </div>
      ${renderSetsTable(it, ex, false, lastPerformance(it.exId, key))}
      <button class="btn btn-small btn-ghost" data-action="add-set" data-item="${it.id}">+ Add set</button>
    </div>`;
  }).join('') : `<div class="empty">${d && d.rest ? `${svgIcon('moon', 'big')}<div>Rest day. Recover well!</div>` : 'No exercises planned for this day yet.'}</div>`;

  return `<section class="card">
    <div class="row between"><h2>${esc(title)}</h2>
      <button class="btn btn-small btn-ghost" data-action="toggle-rest" data-key="${key}">${d && d.rest ? 'Unmark rest day' : 'Mark rest day'}</button>
    </div>
    ${d && (d.title || d.note) ? `<div class="day-note">${d.title ? `<b>${esc(d.title)}</b>` : ''}${d.programWeek ? ` <span class="tag">Program week ${d.programWeek}</span>` : ''}${d.note ? `<p class="small">${esc(d.note)}</p>` : ''}</div>` : ''}
    ${body}
    <div class="row" style="margin-top:8px">
      <button class="btn btn-primary grow" data-action="open-picker" data-key="${key}">+ Add exercise</button>
      ${items.length ? `<button class="btn btn-orange grow" data-action="complete-day" data-key="${key}">${svgIcon('check')} Finish workout</button>` : ''}
    </div>
  </section>`;
}

function historyDetail(h) {
  return `<div class="hist-detail"><ul>${h.exercises.map((e) => {
    const sets = e.sets.map((s) => e.type === 'cardio'
      ? `${esc(s.reps || 0)} min${num(s.weight) ? ` / ${esc(s.weight)} km` : ''}`
      : `${esc(s.reps || 0)}${num(s.weight) ? ` × ${esc(s.weight)}${esc(h.units || state.settings.units)}` : ' reps'}`).join(', ');
    return `<li><b>${esc(e.name)}</b> <span class="muted small">— ${sets || 'no sets logged'}</span></li>`;
  }).join('')}</ul></div>`;
}

function renderHistory() {
  const monday = mondayOf(new Date());
  const thisWeek = workoutsInWeek(monday);
  const weekVol = state.history
    .filter((h) => h.date >= keyOf(monday))
    .reduce((s, h) => s + (h.volume || 0), 0);
  const stats = `<div class="stats">
    <div class="stat"><div class="val">${state.history.length}</div><div class="lbl">Total workouts</div></div>
    <div class="stat"><div class="val">${thisWeek}/${state.settings.weeklyTarget}</div><div class="lbl">This week</div></div>
    <div class="stat"><div class="val">${weekStreak()}</div><div class="lbl">Week streak</div></div>
    <div class="stat"><div class="val">${Math.round(weekVol).toLocaleString()}</div><div class="lbl">Volume this week (${esc(state.settings.units)})</div></div>
  </div>`;
  if (!state.history.length) {
    return `${viewTitle('Training log', 'History')}${stats}<div class="card empty">No workouts logged yet. Plan one on the Week tab and press <b>Finish workout</b> when done.</div>`;
  }
  const sorted = state.history.slice().sort((a, b) => (b.date + b.completedAt).localeCompare(a.date + a.completedAt));
  let lastMonth = '';
  const list = sorted.map((h) => {
    const month = fmtDate(h.date, { month: 'long', year: 'numeric' });
    const label = month !== lastMonth ? `<div class="month-label">${esc(month)}</div>` : '';
    lastMonth = month;
    const setCount = h.exercises.reduce((s, e) => s + e.sets.length, 0);
    const open = ui.histOpen[h.id];
    return `${label}<div class="card hist-item" data-action="toggle-hist" data-id="${h.id}">
      <div class="row between">
        <div><b>${esc(fmtDate(h.date, { weekday: 'long', day: 'numeric', month: 'short' }))}</b>${h.title ? ` <span class="muted">· ${esc(h.title)}</span>` : ''}
          <div class="muted small">${h.exercises.length} exercises · ${setCount} sets${h.volume ? ` · ${Math.round(h.volume).toLocaleString()} ${esc(h.units || state.settings.units)} volume` : ''}</div>
        </div>
        <div class="row">
          <span class="muted">${open ? '▲' : '▼'}</span>
          <button class="icon-btn" data-action="delete-hist" data-id="${h.id}" aria-label="Delete workout">${svgIcon('trash')}</button>
        </div>
      </div>
      ${open ? historyDetail(h) : ''}
    </div>`;
  }).join('');
  return `${viewTitle('Training log', 'History')}${stats}${list}`;
}

function foodTotals(key) {
  const items = state.food[key] || [];
  return items.reduce((t, f) => ({ kcal: t.kcal + num(f.kcal), protein: t.protein + num(f.protein) }), { kcal: 0, protein: 0 });
}

function recentFoods() {
  const seen = new Map();
  Object.keys(state.food).sort().reverse().forEach((k) => {
    state.food[k].forEach((f) => { if (!seen.has(f.name.toLowerCase())) seen.set(f.name.toLowerCase(), f); });
  });
  return Array.from(seen.values()).slice(0, 10);
}

function renderCalories() {
  const key = ui.foodDate;
  const goal = Math.max(1, num(state.settings.calorieGoal));
  const pGoal = Math.max(1, num(state.settings.proteinGoal));
  const t = foodTotals(key);
  const pct = Math.min(100, Math.round((t.kcal / goal) * 100));
  const remaining = goal - t.kcal;
  const items = state.food[key] || [];
  const isToday = key === todayKey();

  const meals = MEALS.map((m) => {
    const list = items.filter((f) => f.meal === m);
    if (!list.length) return '';
    const sub = list.reduce((s, f) => s + num(f.kcal), 0);
    return `<div style="margin-bottom:10px"><div class="row between"><h3>${m}</h3><span class="muted small">${sub} kcal</span></div>
      ${list.map((f) => `<div class="food-row"><div>${esc(f.name)}${num(f.protein) ? ` <span class="muted small">· ${esc(f.protein)}g protein</span>` : ''}</div>
        <div class="row"><b>${esc(f.kcal)}</b><button class="icon-btn" data-action="delete-food" data-id="${f.id}" aria-label="Delete">${svgIcon('close')}</button></div></div>`).join('')}
    </div>`;
  }).join('');

  const recents = recentFoods();
  const chips = recents.length ? `<div class="field"><label>Quick add (recent)</label><div class="chips">${recents.map((f, i) =>
    `<button class="chip" data-action="quick-food" data-idx="${i}">${esc(f.name)} · ${esc(f.kcal)}</button>`).join('')}</div></div>` : '';

  let chart = '';
  let maxVal = goal;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const k = keyOf(addDays(fromKey(key), -i));
    const v = foodTotals(k).kcal;
    maxVal = Math.max(maxVal, v);
    days.push({ k, v });
  }
  maxVal *= 1.1;
  chart = days.map((d) => `<div class="col" title="${d.v} kcal">
      <div class="colbar ${d.v > goal ? 'over' : ''}" style="height:${(d.v / maxVal) * 100}%"></div></div>`).join('');
  const chartLabels = days.map((d) => `<div class="clabel">${DAY_NAMES[weekdayIdx(d.k)]}</div>`).join('');

  const now = new Date();
  const hour = now.getHours();
  const defMeal = hour < 11 ? 'Breakfast' : hour < 15 ? 'Lunch' : hour < 21 ? 'Dinner' : 'Snacks';

  return `
    <div class="week-nav">
      <button class="btn btn-small" data-action="food-prev">‹</button>
      <div class="center"><strong>${esc(fmtDate(key, { weekday: 'long', day: 'numeric', month: 'short' }))}</strong>
        ${isToday ? '<div class="muted small">Today</div>' : '<div><button class="btn btn-ghost btn-small" data-action="food-today">Go to today</button></div>'}</div>
      <button class="btn btn-small" data-action="food-next">›</button>
    </div>
    <section class="card">
      <div class="cal-summary">
        <div class="ring" style="--pct:${pct};--ring-color:${t.kcal > goal ? 'var(--orange)' : 'var(--accent)'}">
          <div class="ring-inner"><div><b>${t.kcal}</b><span class="muted small">of ${goal}</span></div></div>
        </div>
        <div class="grow">
          <p><b style="font-size:1.3rem;color:${remaining < 0 ? 'var(--orange)' : 'var(--accent)'}">${Math.abs(remaining)}</b> kcal ${remaining < 0 ? 'over goal' : 'remaining'}</p>
          <div class="muted small">Protein ${t.protein}g / ${pGoal}g</div>
          <div class="bar" style="margin-top:6px"><span style="width:${Math.min(100, (t.protein / pGoal) * 100)}%"></span></div>
        </div>
      </div>
    </section>
    <section class="card">
      <h3>Add food</h3>
      <div class="row" style="margin-bottom:12px">
        <button class="btn btn-primary grow" data-action="scan-barcode">${svgIcon('barcode')} Scan barcode</button>
        <button class="btn grow" data-action="food-search">${svgIcon('search')} Search food database</button>
      </div>
      <p class="muted small">Or enter it manually:</p>
      <form data-form="food">
        <div class="grid-3">
          <div class="field"><label for="f-name">Food</label><input id="f-name" name="name" required placeholder="e.g. Chicken wrap" autocomplete="off"></div>
          <div class="field"><label for="f-kcal">Calories</label><input id="f-kcal" name="kcal" type="number" inputmode="numeric" min="0" required></div>
          <div class="field"><label for="f-protein">Protein (g)</label><input id="f-protein" name="protein" type="number" inputmode="decimal" min="0"></div>
        </div>
        <div class="row">
          <select name="meal" class="grow" aria-label="Meal">${MEALS.map((m) => `<option ${m === defMeal ? 'selected' : ''}>${m}</option>`).join('')}</select>
          <button class="btn btn-primary" type="submit">Add</button>
        </div>
      </form>
      <div style="margin-top:12px">${chips}</div>
    </section>
    <section class="card">
      <h3>Food log</h3>
      ${items.length ? meals : '<div class="empty">Nothing logged for this day.</div>'}
    </section>
    <section class="card">
      <div class="row between"><h3>Last 7 days</h3><span class="muted small">Goal ${goal} kcal</span></div>
      <div class="chart"><div class="goal-line" style="bottom:${(goal / maxVal) * 100}%"></div>${chart}</div>
      <div class="chart-labels">${chartLabels}</div>
    </section>`;
}

function filteredExercises(search, muscle, equip) {
  const q = search.trim().toLowerCase();
  return allExercises().filter((e) =>
    (muscle === 'All' || e.muscle === muscle) &&
    (!equip || equip === 'All' || e.equipment === equip) &&
    (!q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q) || e.equipment.toLowerCase().includes(q))
  ).sort((a, b) => a.name.localeCompare(b.name));
}

function exerciseListHtml(list, action) {
  if (!list.length) return '<div class="empty">No exercises match.</div>';
  return list.map((e) => `<button class="ex-item" data-action="${action}" data-ex="${e.id}">
    <div class="ex-name">${esc(e.name)}</div>
    <span class="tag">${esc(e.muscle)}</span><span class="tag">${esc(e.equipment)}</span>${e.custom ? '<span class="tag custom">Custom</span>' : ''}
  </button>`).join('');
}

function renderExercises() {
  const list = filteredExercises(ui.exSearch, ui.exMuscle, ui.exEquip);
  return `
    ${viewTitle('Movement library', 'Exercise library', '<button class="btn btn-small btn-primary" data-action="new-custom">+ Custom exercise</button>')}
    <p class="muted small">${allExercises().length} exercises. Tap one for tips, your best lift, and to add it to a day.</p>
    <div class="field"><input type="search" placeholder="Search exercises…" value="${esc(ui.exSearch)}" data-field="ex-search" aria-label="Search exercises"></div>
    <div class="chips" style="margin-bottom:10px">${['All'].concat(MUSCLE_GROUPS).map((m) =>
      `<button class="chip ${ui.exMuscle === m ? 'active' : ''}" data-action="ex-muscle" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>
    <div class="field"><select data-field="ex-equip" aria-label="Equipment">${['All'].concat(EQUIPMENT_TYPES).map((q) =>
      `<option value="${esc(q)}" ${ui.exEquip === q ? 'selected' : ''}>${q === 'All' ? 'All equipment' : esc(q)}</option>`).join('')}</select></div>
    <p class="muted small" id="ex-count">${list.length} shown</p>
    <div class="ex-list" id="ex-list">${exerciseListHtml(list, 'ex-detail')}</div>`;
}

function notifStatusText() {
  if (!('Notification' in window)) return 'This browser does not support notifications. On iPhone, install the app to your Home Screen first (iOS 16.4+).';
  if (Notification.permission === 'granted') return `${svgIcon('check')} Notifications are on.`;
  if (Notification.permission === 'denied') return `${svgIcon('ban')} Notifications are blocked. Allow them for this site in your browser/phone settings.`;
  return 'Notifications are not enabled yet.';
}

function renderSettings() {
  const s = state.settings;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `
    ${viewTitle('Accountability', 'Reminders & settings')}
    <section class="card">
      <h3>${svgIcon('bell')} Accountability notifications</h3>
      <p class="muted small">${notifStatusText()}</p>
      <div class="row" style="margin-bottom:12px">
        <button class="btn btn-primary" data-action="enable-notifs">Enable notifications</button>
        <button class="btn" data-action="test-notif">Send test</button>
      </div>
      <div class="grid-2">
        <div class="field"><label for="s-wr">Workout nudge time</label><input id="s-wr" type="time" value="${esc(s.workoutReminder)}" data-setting="workoutReminder"></div>
        <div class="field"><label for="s-fr">Food log nudge time</label><input id="s-fr" type="time" value="${esc(s.foodReminder)}" data-setting="foodReminder"></div>
      </div>
      <p class="muted small">You'll be nudged if today's planned workout isn't finished by the workout time, if you haven't logged food by the food time, if you missed yesterday's workout, and on Sunday if you're behind your weekly goal.</p>
      <p class="muted small">Web apps can only check reminders while the app is open or running in the background. For alarms that always fire, even when the app is closed, add your plan to your phone's calendar:</p>
      <button class="btn btn-block" data-action="export-ics">${svgIcon('calendar-plus')} Add this week's workouts to my calendar (.ics)</button>
    </section>
    <section class="card">
      <h3>${svgIcon('target')} Goals</h3>
      <div class="grid-2">
        <div class="field"><label for="s-wt">Workouts per week</label><input id="s-wt" type="number" min="1" max="7" value="${esc(s.weeklyTarget)}" data-setting="weeklyTarget"></div>
        <div class="field"><label for="s-un">Weight units</label><select id="s-un" data-setting="units"><option ${s.units === 'kg' ? 'selected' : ''}>kg</option><option ${s.units === 'lb' ? 'selected' : ''}>lb</option></select></div>
        <div class="field"><label for="s-cg">Daily calorie goal</label><input id="s-cg" type="number" min="500" step="50" value="${esc(s.calorieGoal)}" data-setting="calorieGoal"></div>
        <div class="field"><label for="s-pg">Daily protein goal (g)</label><input id="s-pg" type="number" min="0" step="5" value="${esc(s.proteinGoal)}" data-setting="proteinGoal"></div>
        <div class="field"><label for="s-bw">Body weight (kg)</label><input id="s-bw" type="number" min="30" step="0.5" value="${esc(s.bodyWeight)}" data-setting="bodyWeight"></div>
        <div class="field"><label for="s-mhr">Max heart rate (bpm)</label><input id="s-mhr" type="number" min="120" max="230" value="${esc(s.maxHr)}" data-setting="maxHr"></div>
      </div>
      <p class="muted small">Body weight and max heart rate are used by the Dashboard coach (synced health data overrides body weight).</p>
    </section>
    <section class="card">
      <h3>${svgIcon('phone')} Install on your phone</h3>
      ${standalone ? `<p>${svgIcon('check')} You are using the installed app.</p>` : deferredInstall
        ? '<button class="btn btn-primary" data-action="install">Install TrackA.</button>'
        : isIOS
          ? '<p class="small">On iPhone/iPad: open this site in <b>Safari</b>, tap the <b>Share</b> button, then <b>Add to Home Screen</b>.</p>'
          : '<p class="small">On Android (Chrome/Edge): open the browser menu <b>⋮</b> and tap <b>Install app</b> or <b>Add to Home screen</b>. On desktop, use the install icon in the address bar.</p>'}
    </section>
    <section class="card">
      <h3>${svgIcon('database')} Your data</h3>
      <p class="muted small">Everything is stored privately on this device. Export a backup to move it to another device.</p>
      <div class="row">
        <button class="btn" data-action="export-data">Export backup</button>
        <label class="btn" style="margin:0;color:var(--text);font-size:1rem">Import backup<input type="file" accept="application/json" data-field="import" hidden></label>
        <button class="btn btn-danger" data-action="reset-data">Reset all data</button>
      </div>
    </section>`;
}

/* ---------- Programs & pre-made workouts ---------- */
function programById(id) { return PROGRAMS.find((p) => p.id === id); }
const daysBetween = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 86400000);

function programProgress() {
  const ap = state.activeProgram;
  if (!ap) return null;
  const prog = programById(ap.id);
  if (!prog) return null;
  let total = 0, done = 0;
  Object.keys(state.plan).forEach((k) => {
    const d = state.plan[k];
    if (d.program === ap.id && k >= ap.startKey && d.items.length) { total++; if (d.completed) done++; }
  });
  const week = Math.min(prog.weeks, Math.max(1, Math.floor(daysBetween(ap.startKey, todayKey()) / 7) + 1));
  const started = todayKey() >= ap.startKey;
  return { prog, total, done, week, started };
}

function sessionSummary(sess) {
  if (!sess) return '<span class="muted">Rest</span>';
  const names = sess.items.map((it) => (exById(it.exId) || {}).name).filter(Boolean);
  return `<b>${esc(sess.name)}</b><div class="muted small">${esc(names.join(' · '))}</div>${sess.note ? `<div class="small">${esc(sess.note)}</div>` : ''}`;
}

function renderPrograms() {
  const pp = programProgress();
  const active = pp ? `<section class="card card-accent">
      <div class="row between"><div><div class="eyebrow">Active program</div><h2>${esc(pp.prog.name)}</h2></div>
        <span class="tag">${pp.started ? `Week ${pp.week} of ${pp.prog.weeks}` : `Starts ${esc(fmtDate(state.activeProgram.startKey))}`}</span></div>
      <div class="muted small" style="margin:6px 0">${pp.done} of ${pp.total} sessions completed</div>
      <div class="bar"><span style="width:${pp.total ? (pp.done / pp.total) * 100 : 0}%"></span></div>
      <div class="row" style="margin-top:12px">
        <button class="btn btn-primary btn-small" data-action="program-goto-week">View this week's sessions</button>
        <button class="btn btn-danger btn-small" data-action="stop-program">Stop program</button>
      </div>
    </section>` : '';
  const progCatList = ['All', 'Triathlon', 'Cycling', 'Swimming', 'Running', 'Strength', 'Hybrid'];
  const pf = ui.progCat || 'All';
  const progMatches = (p) => pf === 'All' || p.tags.some((t) => t.toLowerCase().includes(pf.toLowerCase()));
  const progCards = PROGRAMS.filter(progMatches).map((p) => `<button class="prog-card" data-action="program-detail" data-id="${p.id}">
      <div class="row between"><span class="prog-weeks">${p.weeks} weeks</span><span class="muted small">${esc(p.level)}</span></div>
      <h3>${esc(p.name)}</h3>
      <p class="muted small">${esc(p.summary)}</p>
      <div>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}<span class="tag">${p.daysPerWeek} days/wk</span></div>
    </button>`).join('');
  const cats = ['All'].concat(Array.from(new Set(WORKOUT_TEMPLATES.map((w) => w.category))));
  const wf = ui.workoutCat || 'All';
  const workoutCards = WORKOUT_TEMPLATES.filter((w) => wf === 'All' || w.category === wf).map((w) => `<button class="ex-item" data-action="workout-detail" data-id="${w.id}">
      <div class="row between"><div class="ex-name">${esc(w.name)}</div><span class="muted small">${w.minutes} min</span></div>
      <div class="muted small" style="margin:4px 0">${esc(w.description)}</div>
      <span class="tag">${esc(w.category)}</span><span class="tag">${esc(w.level)}</span>
    </button>`).join('');
  return `
    ${viewTitle('Training blocks', 'Programs')}
    <p class="muted small">Multi-week plans from 4 to 16 weeks. Starting one fills in your Week calendar automatically.</p>
    ${active}
    <div class="chips" style="margin-bottom:12px">${progCatList.map((c) => `<button class="chip ${pf === c ? 'active' : ''}" data-action="prog-cat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="prog-grid">${progCards || '<div class="card empty">No programs in this category yet.</div>'}</div>
    <h2 style="margin-top:24px">Pre-made workouts</h2>
    <p class="muted small">Single sessions you can drop into any day.</p>
    <div class="chips" style="margin-bottom:10px">${cats.map((c) => `<button class="chip ${wf === c ? 'active' : ''}" data-action="workout-cat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="ex-list">${workoutCards}</div>`;
}

function programPreviewHtml(prog, week) {
  const days = prog.build(week);
  return days.map((s, i) => `<div class="preview-day"><div class="preview-dname">${DAY_NAMES[i]}</div><div>${sessionSummary(s)}</div></div>`).join('');
}

function defaultProgramStart() {
  const monday = mondayOf(new Date());
  return keyOf(monday) === todayKey() ? keyOf(monday) : keyOf(addDays(monday, 7));
}

function openProgramDetail(id) {
  const p = programById(id);
  if (!p) return;
  ui.programWeek = 1;
  const isActive = state.activeProgram && state.activeProgram.id === id;
  const other = state.activeProgram && !isActive ? programById(state.activeProgram.id) : null;
  openModal(`
    <div class="eyebrow">${p.weeks}-week program · ${esc(p.level)} · ${p.daysPerWeek} days/wk</div>
    <h2>${esc(p.name)}</h2>
    <p>${esc(p.summary)}</p>
    <div class="phases">${p.phases.map((ph) => `<div class="phase"><div class="muted small">Weeks ${esc(ph.weeks)}</div><b>${esc(ph.name)}</b><div class="small">${esc(ph.focus)}</div></div>`).join('')}</div>
    <div class="row between" style="margin:14px 0 8px"><h3 style="margin:0">Week preview</h3>
      <select data-field="prog-week" style="width:auto" aria-label="Preview week">${Array.from({ length: p.weeks }, (_, i) => `<option value="${i + 1}">Week ${i + 1}</option>`).join('')}</select></div>
    <div id="prog-preview">${programPreviewHtml(p, 1)}</div>
    <div class="card" style="margin-top:14px">
      <h3>Start this program</h3>
      <div class="field"><label for="prog-start">Start week (Monday)</label><input id="prog-start" type="date" value="${defaultProgramStart()}"></div>
      <label class="check-row"><input type="checkbox" id="prog-overwrite"> Replace workouts I've already planned in those weeks</label>
      ${other ? `<p class="small warn-text">This will stop your current program (${esc(other.name)}) and remove its upcoming sessions.</p>` : ''}
      ${isActive ? '<p class="small warn-text">This program is already active — starting again will rebuild it from the chosen date.</p>' : ''}
      <button class="btn btn-primary btn-block" data-action="start-program" data-id="${p.id}">Start ${esc(p.name)}</button>
    </div>`);
}

// Removes every unfinished session belonging to a program (past and future); completed ones stay.
function removeProgramDays(programId) {
  let removed = 0;
  Object.keys(state.plan).forEach((k) => {
    const d = state.plan[k];
    if (d.program !== programId || d.completed) return;
    if (d.items.length) removed++;
    delete state.plan[k];
  });
  return removed;
}

function removeUpcomingProgramDays(programId) {
  const today = todayKey();
  Object.keys(state.plan).forEach((k) => {
    const d = state.plan[k];
    if (d.program === programId && !d.completed && k >= today) delete state.plan[k];
  });
}

function startProgram(id) {
  const p = programById(id);
  const input = document.getElementById('prog-start');
  if (!p || !input || !input.value) { toast('Pick a start date'); return; }
  const startKey = keyOf(mondayOf(fromKey(input.value)));
  const overwrite = document.getElementById('prog-overwrite').checked;
  if (state.activeProgram) removeUpcomingProgramDays(state.activeProgram.id);
  let added = 0, skipped = 0;
  for (let w = 1; w <= p.weeks; w++) {
    const days = p.build(w);
    for (let i = 0; i < 7; i++) {
      const key = keyOf(addDays(fromKey(startKey), (w - 1) * 7 + i));
      const existing = state.plan[key];
      if (existing && (existing.completed || (existing.items.length && !overwrite))) { if (days[i]) skipped++; continue; }
      const sess = days[i];
      state.plan[key] = sess
        ? { items: sess.items.map((it) => ({ id: uid(), exId: it.exId, sets: it.sets.map((s) => ({ reps: s.reps, weight: s.weight, done: false })) })),
            completed: null, rest: false, title: sess.name, note: sess.note, program: p.id, programWeek: w }
        : { items: [], completed: null, rest: true, program: p.id, programWeek: w };
      if (sess) added++;
    }
  }
  state.activeProgram = { id: p.id, startKey };
  save();
  closeModal();
  ui.weekStart = fromKey(startKey);
  ui.selected = startKey;
  ui.view = 'week';
  render();
  toast(`${p.name} started: ${added} sessions planned${skipped ? `, ${skipped} days kept as you had them` : ''}.`);
}

function openWorkoutDetail(id) {
  const w = WORKOUT_TEMPLATES.find((x) => x.id === id);
  if (!w) return;
  const opts = [];
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(ui.weekStart, i));
    opts.push(`<option value="${k}" ${k === ui.selected ? 'selected' : ''}>${DAY_NAMES[i]} ${fromKey(k).getDate()} ${fromKey(k).toLocaleDateString(undefined, { month: 'short' })}</option>`);
  }
  openModal(`
    <div class="eyebrow">${esc(w.category)} · ${w.minutes} min · ${esc(w.level)}</div>
    <h2>${esc(w.name)}</h2>
    <p>${esc(w.description)}</p>
    ${w.session.note ? `<div class="day-note"><p class="small">${esc(w.session.note)}</p></div>` : ''}
    <ul class="plain-list">${w.session.items.map((it) => {
      const e = exById(it.exId) || { name: it.exId, type: 'strength' };
      const s = it.sets[0];
      return `<li><b>${esc(e.name)}</b><span class="muted small">${e.type === 'cardio' ? `${s.reps} min${s.weight ? ` · ${s.weight} km` : ''}` : `${it.sets.length} × ${s.reps}`}</span></li>`;
    }).join('')}</ul>
    <label for="wk-day-sel">Add to a day this week</label>
    <div class="row"><select id="wk-day-sel" class="grow">${opts.join('')}</select>
      <button class="btn btn-primary" data-action="add-workout" data-id="${w.id}">Add workout</button></div>`);
}

function addWorkoutToDay(id) {
  const w = WORKOUT_TEMPLATES.find((x) => x.id === id);
  const key = document.getElementById('wk-day-sel').value;
  const day = getDay(key, true);
  if (day.completed) { toast('That day is already completed. Undo it first to edit.'); return; }
  day.rest = false;
  w.session.items.forEach((it) => day.items.push({ id: uid(), exId: it.exId, sets: it.sets.map((s) => ({ reps: s.reps, weight: s.weight, done: false })) }));
  if (!day.title) { day.title = w.session.name; day.note = w.session.note; }
  save();
  closeModal();
  ui.selected = key;
  toast(`${w.name} added to ${DAY_FULL[weekdayIdx(key)]}`);
}

/* ---------- Modals ---------- */
function openPicker(key) {
  ui.pickerDay = key;
  ui.pickerSearch = '';
  ui.pickerMuscle = 'All';
  openModal(`
    <h2>Add exercise</h2>
    <p class="muted small">${esc(DAY_FULL[weekdayIdx(key)])} ${esc(fmtDate(key, { day: 'numeric', month: 'short' }))}</p>
    <input type="search" placeholder="Search…" data-field="picker-search" aria-label="Search exercises">
    <div class="chips" style="margin-top:10px">${['All'].concat(MUSCLE_GROUPS).map((m) =>
      `<button class="chip ${m === 'All' ? 'active' : ''}" data-action="picker-muscle" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>
    <div class="picker-list" id="picker-list">${exerciseListHtml(filteredExercises('', 'All'), 'pick-exercise')}</div>`);
  setTimeout(() => { const i = modalBody.querySelector('[data-field="picker-search"]'); if (i && window.innerWidth > 640) i.focus(); }, 50);
}

function refreshPicker() {
  const el = document.getElementById('picker-list');
  if (el) el.innerHTML = exerciseListHtml(filteredExercises(ui.pickerSearch, ui.pickerMuscle), 'pick-exercise');
  modalBody.querySelectorAll('[data-action="picker-muscle"]').forEach((c) => c.classList.toggle('active', c.dataset.m === ui.pickerMuscle));
}

function exerciseStats(exId) {
  let times = 0, best = 0, last = null;
  state.history.forEach((h) => h.exercises.forEach((e) => {
    if (e.exId !== exId) return;
    times++;
    if (!last || h.date > last) last = h.date;
    e.sets.forEach((s) => { best = Math.max(best, num(s.weight)); });
  }));
  return { times, best, last };
}

function openExerciseDetail(exId) {
  const ex = exById(exId);
  if (!ex) return;
  const st = exerciseStats(exId);
  const opts = [];
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(ui.weekStart, i));
    opts.push(`<option value="${k}" ${k === ui.selected ? 'selected' : ''}>${DAY_NAMES[i]} ${fromKey(k).getDate()} ${fromKey(k).toLocaleDateString(undefined, { month: 'short' })}</option>`);
  }
  const bestLabel = ex.type === 'cardio' ? `${st.best} km` : `${st.best} ${esc(state.settings.units)}`;
  openModal(`
    <h2>${esc(ex.name)}</h2>
    <div style="margin-bottom:10px"><span class="tag">${esc(ex.muscle)}</span><span class="tag">${esc(ex.equipment)}</span>${ex.custom ? '<span class="tag custom">Custom</span>' : ''}</div>
    ${ex.tip ? `<p>${esc(ex.tip)}</p>` : ''}
    <div class="stats" style="grid-template-columns:repeat(3,1fr)">
      <div class="stat"><div class="val">${st.times}</div><div class="lbl">Times done</div></div>
      <div class="stat"><div class="val">${st.best ? bestLabel : '–'}</div><div class="lbl">${ex.type === 'cardio' ? 'Longest' : 'Best weight'}</div></div>
      <div class="stat"><div class="val" style="font-size:1rem">${st.last ? esc(fmtDate(st.last)) : '–'}</div><div class="lbl">Last done</div></div>
    </div>
    <label for="add-day-sel">Add to a day this week</label>
    <div class="row"><select id="add-day-sel" class="grow">${opts.join('')}</select>
      <button class="btn btn-primary" data-action="add-to-day" data-ex="${ex.id}">Add</button></div>
    ${ex.custom ? `<button class="btn btn-danger btn-small" style="margin-top:14px" data-action="delete-custom" data-ex="${ex.id}">Delete custom exercise</button>` : ''}`);
}

function openCustomForm() {
  openModal(`
    <h2>New custom exercise</h2>
    <form data-form="custom">
      <div class="field"><label for="c-name">Name</label><input id="c-name" name="name" required></div>
      <div class="grid-2">
        <div class="field"><label for="c-m">Muscle group</label><select id="c-m" name="muscle">${MUSCLE_GROUPS.map((m) => `<option>${m}</option>`).join('')}</select></div>
        <div class="field"><label for="c-e">Equipment</label><select id="c-e" name="equipment">${EQUIPMENT_TYPES.map((m) => `<option>${m}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label for="c-tip">Notes / tips (optional)</label><textarea id="c-tip" name="tip" rows="3"></textarea></div>
      <button class="btn btn-primary btn-block" type="submit">Save exercise</button>
    </form>`);
}

/* ---------- Food database & barcode scanning ---------- */
const OFF_BASE = 'https://world.openfoodfacts.org';
const OFF_FIELDS = 'code,product_name,generic_name,brands,nutriments,serving_size,serving_quantity';
const ZXING_URL = 'https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js';
const round1 = (n) => Math.round(n * 10) / 10;
let scanner = null;
let scanToken = 0;

function offToFood(p, barcode) {
  const n = p.nutriments || {};
  let kcal = n['energy-kcal_100g'];
  if (kcal == null && n.energy_100g != null) kcal = n.energy_100g / 4.184; // kJ -> kcal
  if (kcal == null) return null;
  const brand = p.brands ? String(p.brands).split(',')[0].trim() : '';
  const name = (p.product_name || p.generic_name || 'Unnamed product').trim();
  return {
    id: 'off-' + (barcode || p.code),
    name: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} (${brand})` : name,
    kcal100: Math.round(num(kcal)),
    protein100: round1(num(n.proteins_100g)),
    serving: num(p.serving_quantity) || 100,
    servingLabel: p.serving_size || '100g',
    barcode: String(barcode || p.code || ''),
    source: 'off'
  };
}

async function lookupBarcode(code) {
  const mine = state.myFoods.find((f) => f.barcode === code);
  if (mine) return mine;
  const res = await fetch(`${OFF_BASE}/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Food database unavailable');
  const data = await res.json();
  return data.status === 1 && data.product ? offToFood(data.product, code) : null;
}

async function searchFoodsOnline(q) {
  const url = `${OFF_BASE}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=25&fields=${OFF_FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Food database unavailable');
  const data = await res.json();
  return (data.products || []).map((p) => offToFood(p, p.code)).filter((f) => f && f.name !== 'Unnamed product');
}

function localFoodMatches(q) {
  const s = q.trim().toLowerCase();
  const pool = state.myFoods.concat(FOODS);
  return (s ? pool.filter((f) => f.name.toLowerCase().includes(s) || (f.barcode && f.barcode === s)) : pool).slice(0, 40);
}

function foodResultsHtml(list, emptyMsg) {
  ui.foodResults = list;
  if (!list.length) return `<div class="empty">${emptyMsg || 'No foods found.'}</div>`;
  return list.map((f, i) => `<button class="ex-item" data-action="pick-food" data-idx="${i}">
    <div class="ex-name">${esc(f.name)}</div>
    <span class="tag">${esc(f.kcal100)} kcal / 100g</span><span class="tag">${esc(f.protein100)}g protein</span>
    ${f.source === 'my' || state.myFoods.some((m) => m.id === f.id) ? '<span class="tag custom">My foods</span>' : f.source === 'off' ? '<span class="tag">Online</span>' : ''}
  </button>`).join('');
}

function openFoodSearch() {
  ui.foodQuery = '';
  openModal(`
    <h2>Food database</h2>
    <p class="muted small">${FOODS.length} common foods built in, plus millions of products online via Open Food Facts.</p>
    <input type="search" placeholder="Search e.g. banana, Greek yogurt…" data-field="food-q" aria-label="Search foods">
    <div class="row" style="margin-top:10px">
      <button class="btn btn-small" data-action="food-online">${svgIcon('globe')} Search online database</button>
      <button class="btn btn-small" data-action="scan-barcode">${svgIcon('barcode')} Scan barcode</button>
      <button class="btn btn-small btn-ghost" data-action="new-food">+ Create food</button>
    </div>
    <div class="picker-list" id="food-results">${foodResultsHtml(localFoodMatches(''))}</div>`);
}

function openPortion(food) {
  ui.portionFood = food;
  const hour = new Date().getHours();
  const defMeal = hour < 11 ? 'Breakfast' : hour < 15 ? 'Lunch' : hour < 21 ? 'Dinner' : 'Snacks';
  const isMine = state.myFoods.some((m) => m.id === food.id);
  openModal(`
    <h2>${esc(food.name)}</h2>
    <p class="muted small">${esc(food.kcal100)} kcal · ${esc(food.protein100)}g protein per 100g${food.barcode ? ` · Barcode ${esc(food.barcode)}` : ''}</p>
    <div class="chips" style="margin-bottom:10px">
      <button class="chip" data-action="portion-set" data-g="${esc(food.serving)}">1 serving${food.servingLabel ? ` (${esc(food.servingLabel)})` : ''} · ${esc(food.serving)}g</button>
      <button class="chip" data-action="portion-set" data-g="${esc(food.serving * 2)}">2 servings</button>
      <button class="chip" data-action="portion-set" data-g="100">100g</button>
    </div>
    <div class="grid-2">
      <div class="field"><label for="portion-g">Amount (g or ml)</label><input id="portion-g" type="number" inputmode="decimal" min="0" value="${esc(food.serving)}" data-field="portion-g"></div>
      <div class="field"><label for="portion-meal">Meal</label><select id="portion-meal">${MEALS.map((m) => `<option ${m === defMeal ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
    </div>
    <p id="portion-calc" style="font-size:1.1rem"></p>
    <button class="btn btn-primary btn-block" data-action="add-portion">Add to ${esc(fmtDate(ui.foodDate, { weekday: 'short', day: 'numeric', month: 'short' }))}</button>
    ${isMine ? `<button class="btn btn-danger btn-small" style="margin-top:12px" data-action="delete-myfood" data-id="${esc(food.id)}">Remove from My foods</button>` : ''}`);
  updatePortionCalc();
}

function portionValues() {
  const f = ui.portionFood;
  const g = num((document.getElementById('portion-g') || {}).value);
  return { g, kcal: Math.round((f.kcal100 * g) / 100), protein: round1((f.protein100 * g) / 100) };
}

function updatePortionCalc() {
  const el = document.getElementById('portion-calc');
  if (!el) return;
  const v = portionValues();
  el.innerHTML = `<b>${v.kcal}</b> kcal · <b>${v.protein}</b>g protein`;
}

function openNewFood(barcode, message) {
  openModal(`
    <h2>${barcode ? 'Product not found' : 'Create food'}</h2>
    ${message ? `<p class="muted small">${esc(message)}</p>` : ''}
    ${barcode ? `<p class="small">Barcode <b>${esc(barcode)}</b> isn't in the database yet. Copy the values from the label and it'll be saved to <b>My foods</b>, so next scan is instant.</p>` : ''}
    <form data-form="newfood">
      <input type="hidden" name="barcode" value="${esc(barcode || '')}">
      <div class="field"><label for="nf-name">Name</label><input id="nf-name" name="name" required></div>
      <div class="grid-2">
        <div class="field"><label for="nf-kcal">Calories per 100g</label><input id="nf-kcal" name="kcal100" type="number" inputmode="decimal" min="0" required></div>
        <div class="field"><label for="nf-p">Protein per 100g</label><input id="nf-p" name="protein100" type="number" inputmode="decimal" min="0" step="0.1"></div>
        <div class="field"><label for="nf-s">Serving size (g)</label><input id="nf-s" name="serving" type="number" inputmode="decimal" min="1" value="100"></div>
      </div>
      <button class="btn btn-primary btn-block" type="submit">Save food</button>
    </form>`);
}

function rememberFood(food) {
  if (state.myFoods.some((m) => m.id === food.id)) return;
  state.myFoods.unshift(Object.assign({}, food));
  save();
}

function openScanner() {
  openModal(`
    <h2>Scan barcode</h2>
    <div class="scanner"><video id="scan-video" playsinline muted></video><div class="scan-frame"></div></div>
    <p id="scan-status" class="muted small">Starting camera…</p>
    <form data-form="barcode">
      <div class="row"><input name="code" class="grow" inputmode="numeric" pattern="[0-9]*" placeholder="Or type the barcode number" aria-label="Barcode number">
        <button class="btn" type="submit">Look up</button></div>
    </form>`);
  startScanner();
}

function setScanStatus(msg) { const el = document.getElementById('scan-status'); if (el) el.textContent = msg; }

function loadZxing() {
  if (window.ZXing) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = ZXING_URL;
    sc.onload = resolve;
    sc.onerror = () => reject(new Error('Could not load the scanner (are you offline?)'));
    document.head.appendChild(sc);
  });
}

async function startScanner() {
  const token = ++scanToken;
  const video = document.getElementById('scan-video');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) {
    setScanStatus('Camera scanning needs the app to be opened over https (or installed). You can type the barcode number below.');
    return;
  }
  const constraints = { video: { facingMode: { ideal: 'environment' } }, audio: false };
  try {
    if ('BarcodeDetector' in window) {
      const supported = await window.BarcodeDetector.getSupportedFormats();
      const formats = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'].filter((f) => supported.includes(f));
      const detector = new window.BarcodeDetector({ formats });
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (token !== scanToken) { stream.getTracks().forEach((t) => t.stop()); return; }
      scanner = { stream, timer: null };
      video.srcObject = stream;
      await video.play();
      setScanStatus('Point the camera at a barcode…');
      const tick = async () => {
        if (!scanner || token !== scanToken) return;
        try {
          const codes = await detector.detect(video);
          if (codes.length) { onBarcode(codes[0].rawValue); return; }
        } catch (e) { /* frame not ready */ }
        if (scanner) scanner.timer = setTimeout(tick, 250);
      };
      tick();
    } else {
      setScanStatus('Loading scanner…');
      await loadZxing();
      if (token !== scanToken) return;
      const reader = new window.ZXing.BrowserMultiFormatReader();
      scanner = { reader };
      setScanStatus('Point the camera at a barcode…');
      await reader.decodeFromConstraints(constraints, video, (result) => {
        if (result && scanner && token === scanToken) onBarcode(result.getText());
      });
    }
  } catch (e) {
    if (token !== scanToken) return;
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    setScanStatus(denied
      ? 'Camera permission was denied. Allow camera access for this site, or type the barcode number below.'
      : `Camera unavailable (${e && e.message ? e.message : 'unknown error'}). You can type the barcode number below.`);
  }
}

function stopScanner() {
  scanToken++;
  if (!scanner) return;
  const s = scanner;
  scanner = null;
  clearTimeout(s.timer);
  if (s.stream) s.stream.getTracks().forEach((t) => t.stop());
  if (s.reader) { try { s.reader.reset(); } catch (e) { /* already stopped */ } }
}

async function onBarcode(raw) {
  const code = String(raw || '').replace(/\D/g, '');
  if (!code) return;
  stopScanner();
  if (navigator.vibrate) navigator.vibrate(80);
  setScanStatus(`Found ${code} — looking it up…`);
  try {
    const food = await lookupBarcode(code);
    if (food) openPortion(food);
    else openNewFood(code);
  } catch (e) {
    openNewFood(code, "Couldn't reach the online food database (are you offline?). You can add it manually.");
  }
}

/* ---------- Actions ---------- */
function addExerciseToDay(key, exId) {
  const ex = exById(exId);
  if (!ex) return;
  const day = getDay(key, true);
  if (day.completed) { toast('That workout is already completed. Undo it first to edit.'); return; }
  day.rest = false;
  const sets = ex.type === 'cardio'
    ? [{ reps: 20, weight: '', done: false }]
    : [1, 2, 3].map(() => ({ reps: 10, weight: '', done: false }));
  day.items.push({ id: uid(), exId: ex.id, sets });
  save();
  toast(`Added ${ex.name} to ${DAY_FULL[weekdayIdx(key)]}`);
}

function findItem(itemId) {
  const d = state.plan[ui.selected];
  return d ? d.items.find((i) => i.id === itemId) : null;
}

function completeDay(key, confirmed) {
  if (key > todayKey()) { toast("You can't finish a workout in the future — nice try."); return; }
  const day = state.plan[key];
  if (!day || !day.items.length) return;
  const anyDone = day.items.some((it) => it.sets.some((s) => s.done));
  if (!anyDone && !confirmed) {
    askConfirm('No sets are ticked. Log all planned sets as completed?', 'Log all sets', () => { completeDay(key, true); render(); });
    return;
  }
  const exercises = day.items.map((it) => {
    const ex = exById(it.exId) || { name: 'Exercise', muscle: '', type: 'strength' };
    const sets = (anyDone ? it.sets.filter((s) => s.done) : it.sets).map((s) => ({ reps: s.reps, weight: s.weight }));
    return { exId: it.exId, name: ex.name, muscle: ex.muscle, type: ex.type, sets };
  }).filter((e) => e.sets.length);
  const volume = exercises.reduce((sum, e) => sum + setVolume(e.sets, e.type), 0);
  const entry = { id: uid(), date: key, title: day.title || '', completedAt: new Date().toISOString(), exercises, volume, units: state.settings.units };
  state.history.push(entry);
  day.completed = entry.id;
  save();
  const monday = mondayOf(fromKey(key));
  const done = workoutsInWeek(monday);
  toast(`Workout logged! ${done}/${state.settings.weeklyTarget} this week.`);
}

function copyLastWeek() {
  let copied = 0;
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(ui.weekStart, i));
    const prev = state.plan[keyOf(addDays(ui.weekStart, i - 7))];
    const cur = state.plan[k];
    if (!prev || (!prev.items.length && !prev.rest)) continue;
    if (cur && (cur.items.length || cur.completed)) continue;
    const day = getDay(k, true);
    day.rest = prev.rest;
    day.title = prev.title;
    day.note = prev.note;
    day.items = prev.items.map((it) => ({ id: uid(), exId: it.exId, sets: it.sets.map((s) => ({ reps: s.reps, weight: s.weight, done: false })) }));
    copied++;
  }
  save();
  toast(copied ? `Copied ${copied} day${copied > 1 ? 's' : ''} from last week` : 'Nothing to copy (last week empty or this week already planned)');
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportIcs() {
  const [hh, mm] = (state.settings.workoutReminder || '18:00').split(':');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const icsEsc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TrackA//Training//EN', 'CALSCALE:GREGORIAN'];
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const k = keyOf(addDays(ui.weekStart, i));
    const d = state.plan[k];
    if (!d || !d.items.length || d.completed || k < todayKey()) continue;
    const names = d.items.map((it) => (exById(it.exId) || {}).name).filter(Boolean);
    const ymd = k.replace(/-/g, '');
    const endH = pad((Number(hh) + 1) % 24);
    lines.push('BEGIN:VEVENT',
      `UID:${ymd}-${uid()}@tracka`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${ymd}T${pad(hh)}${pad(mm)}00`,
      `DTEND:${ymd}T${endH}${pad(mm)}00`,
      `SUMMARY:${icsEsc('Workout: ' + names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : ''))}`,
      `DESCRIPTION:${icsEsc('Planned in TrackA:\n' + names.join('\n') + '\n\nThe gods are watching — open TrackA and tick off your sets!')}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to train!', 'TRIGGER:-PT30M', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Workout starting now', 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT');
    count++;
  }
  lines.push('END:VCALENDAR');
  if (!count) { toast('No upcoming planned workouts in the selected week to add.'); return; }
  downloadFile(`tracka-week-${keyOf(ui.weekStart)}.ics`, lines.join('\r\n'), 'text/calendar');
  toast(`Calendar file with ${count} workout${count > 1 ? 's' : ''} downloaded — open it to add reminders.`);
}

/* ---------- Notifications / accountability ---------- */
async function notify(title, body, tag) {
  toast(`${title} — ${body}`);
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) { await reg.showNotification(title, opts); return; }
  } catch (e) { /* fall through to page notification */ }
  try { new Notification(title, opts); } catch (e) { /* unsupported in this context */ }
}

function nowHHMM() { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; }

function once(key, fn) {
  if (state.notified[key]) return;
  state.notified[key] = true;
  save();
  fn();
}

function checkReminders() {
  const today = todayKey();
  const now = nowHHMM();
  const s = state.settings;
  const day = state.plan[today];

  const yKey = keyOf(addDays(new Date(), -1));
  if (dayStatus(yKey) === 'missed') {
    once(`missed-${yKey}`, () => notify('You missed yesterday', "Yesterday's workout didn't get done. Make up for it today!", 'missed'));
  }
  if (day && day.items.length && !day.completed && now >= s.workoutReminder) {
    once(`workout-${today}`, () => notify('Workout time', `You have ${day.items.length} exercise${day.items.length > 1 ? 's' : ''} planned today. Don't skip it!`, 'workout'));
  }
  if (!(state.food[today] || []).length && now >= s.foodReminder) {
    once(`food-${today}`, () => notify('Log your food', "You haven't tracked any calories today. Quick — add your meals.", 'food'));
  }
  const monday = mondayOf(new Date());
  const done = workoutsInWeek(monday);
  if (new Date().getDay() === 0 && now >= s.workoutReminder && done < num(s.weeklyTarget)) {
    once(`weekly-${keyOf(monday)}`, () => notify('Weekly goal check', `You've done ${done}/${s.weeklyTarget} workouts this week. Finish strong!`, 'weekly'));
  }

  // Keep the dedupe log small (only last ~2 weeks).
  const cutoff = keyOf(addDays(new Date(), -14));
  Object.keys(state.notified).forEach((k) => { const d = k.slice(-10); if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d < cutoff) delete state.notified[k]; });
}

async function enableNotifications() {
  if (!('Notification' in window)) { toast('Notifications are not supported here. On iPhone, install the app to the Home Screen first.'); return; }
  const result = await Notification.requestPermission();
  state.settings.notifications = result === 'granted';
  save();
  render();
  if (result === 'granted') notify('Notifications on', "We'll keep you accountable.", 'enabled');
  else toast('Notifications were not allowed.');
}

/* ---------- Event wiring ---------- */
const actions = {
  'toggle-sidebar': () => setNav(!document.body.classList.contains('nav-open'), false),
  nav: (t) => {
    ui.view = t.dataset.view; closeModal(); render(); window.scrollTo(0, 0);
    setNav(false);
  },
  'select-day': (t) => { ui.selected = t.dataset.key; render(); },
  'week-prev': () => { ui.weekStart = addDays(ui.weekStart, -7); ui.selected = keyOf(ui.weekStart); render(); },
  'week-next': () => { ui.weekStart = addDays(ui.weekStart, 7); ui.selected = keyOf(ui.weekStart); render(); },
  'week-today': () => { ui.weekStart = mondayOf(new Date()); ui.selected = todayKey(); render(); },
  'copy-last-week': () => { copyLastWeek(); render(); },
  'open-picker': (t) => openPicker(t.dataset.key),
  'picker-muscle': (t) => { ui.pickerMuscle = t.dataset.m; refreshPicker(); },
  'pick-exercise': (t) => { addExerciseToDay(ui.pickerDay, t.dataset.ex); closeModal(); render(); },
  'remove-item': (t) => {
    const d = state.plan[ui.selected];
    d.items = d.items.filter((i) => i.id !== t.dataset.item);
    save(); render();
  },
  'add-set': (t) => {
    const it = findItem(t.dataset.item);
    const last = it.sets[it.sets.length - 1] || { reps: 10, weight: '' };
    it.sets.push({ reps: last.reps, weight: last.weight, done: false });
    save(); render();
  },
  'remove-set': (t) => { const it = findItem(t.dataset.item); it.sets.splice(Number(t.dataset.set), 1); save(); render(); },
  'toggle-rest': (t) => { const d = getDay(t.dataset.key, true); d.rest = !d.rest; save(); render(); },
  'complete-day': (t) => { completeDay(t.dataset.key); render(); },
  uncomplete: (t) => {
    const d = state.plan[t.dataset.key];
    state.history = state.history.filter((h) => h.id !== d.completed);
    d.completed = null;
    save(); render(); toast('Workout reopened');
  },
  'toggle-hist': (t, e) => { if (e.target.closest('[data-action="delete-hist"]')) return; ui.histOpen[t.dataset.id] = !ui.histOpen[t.dataset.id]; render(); },
  'delete-hist': (t, e) => {
    e.stopPropagation();
    const id = t.dataset.id;
    askConfirm('Delete this workout from your history?', 'Delete workout', () => {
      state.history = state.history.filter((h) => h.id !== id);
      Object.values(state.plan).forEach((d) => { if (d.completed === id) d.completed = null; });
      save(); render(); toast('Workout deleted');
    });
  },
  'food-prev': () => { ui.foodDate = keyOf(addDays(fromKey(ui.foodDate), -1)); render(); },
  'food-next': () => { ui.foodDate = keyOf(addDays(fromKey(ui.foodDate), 1)); render(); },
  'food-today': () => { ui.foodDate = todayKey(); render(); },
  'quick-food': (t) => {
    const f = recentFoods()[Number(t.dataset.idx)];
    const mealSel = viewEl.querySelector('select[name="meal"]');
    (state.food[ui.foodDate] = state.food[ui.foodDate] || []).push({ id: uid(), name: f.name, kcal: f.kcal, protein: f.protein, meal: mealSel ? mealSel.value : f.meal });
    save(); render(); toast(`Added ${f.name}`);
  },
  'delete-food': (t) => { state.food[ui.foodDate] = (state.food[ui.foodDate] || []).filter((f) => f.id !== t.dataset.id); save(); render(); },
  'food-search': () => openFoodSearch(),
  'scan-barcode': () => openScanner(),
  'new-food': () => openNewFood(''),
  'food-online': async () => {
    const q = (ui.foodQuery || '').trim();
    const box = document.getElementById('food-results');
    if (!q) { toast('Type a food name first'); return; }
    box.innerHTML = '<div class="empty">Searching online…</div>';
    try {
      const list = await searchFoodsOnline(q);
      if (document.getElementById('food-results') === box) box.innerHTML = foodResultsHtml(list, 'No online matches. Try different words, or create the food.');
    } catch (e) {
      box.innerHTML = '<div class="empty">Couldn\'t reach the online database. Check your connection.</div>';
    }
  },
  'pick-food': (t) => { const f = ui.foodResults[Number(t.dataset.idx)]; if (f) openPortion(f); },
  'portion-set': (t) => { const i = document.getElementById('portion-g'); i.value = t.dataset.g; updatePortionCalc(); },
  'add-portion': () => {
    const f = ui.portionFood;
    const v = portionValues();
    if (!v.g) { toast('Enter an amount'); return; }
    const meal = document.getElementById('portion-meal').value;
    (state.food[ui.foodDate] = state.food[ui.foodDate] || []).push({ id: uid(), name: `${f.name} (${v.g}g)`, kcal: v.kcal, protein: v.protein, meal });
    if (f.source === 'off') rememberFood(f);
    save(); closeModal(); render(); toast(`Added ${f.name}`);
  },
  'delete-myfood': (t) => {
    state.myFoods = state.myFoods.filter((m) => m.id !== t.dataset.id);
    save(); closeModal(); toast('Removed from My foods');
  },
  'ex-muscle': (t) => { ui.exMuscle = t.dataset.m; render(); },
  'program-detail': (t) => openProgramDetail(t.dataset.id),
  'start-program': (t) => startProgram(t.dataset.id),
  'stop-program': () => {
    if (!state.activeProgram) return;
    const prog = programById(state.activeProgram.id);
    askConfirm(`Stop ${prog ? prog.name : 'this program'}? All unfinished sessions from this program are removed from your calendar. Completed workouts stay in your history.`, 'Stop program', () => {
      const removed = removeProgramDays(state.activeProgram.id);
      state.activeProgram = null;
      save(); render(); toast(`Program stopped — ${removed} unfinished session${removed === 1 ? '' : 's'} removed`);
    });
  },
  'program-goto-week': () => {
    const start = fromKey(state.activeProgram.startKey);
    const now = new Date();
    ui.weekStart = now < start ? start : mondayOf(now);
    ui.selected = now < start ? state.activeProgram.startKey : todayKey();
    ui.view = 'week'; render(); window.scrollTo(0, 0);
  },
  'workout-cat': (t) => { ui.workoutCat = t.dataset.c; render(); },
  'prog-cat': (t) => { ui.progCat = t.dataset.c; render(); },
  'workout-detail': (t) => openWorkoutDetail(t.dataset.id),
  'add-workout': (t) => addWorkoutToDay(t.dataset.id),
  'ex-detail': (t) => openExerciseDetail(t.dataset.ex),
  'add-to-day': (t) => {
    const key = document.getElementById('add-day-sel').value;
    addExerciseToDay(key, t.dataset.ex);
    closeModal();
    ui.selected = key;
  },
  'new-custom': () => openCustomForm(),
  'delete-custom': (t) => {
    const exId = t.dataset.ex;
    askConfirm('Delete this custom exercise? Past history is kept.', 'Delete exercise', () => {
      state.customExercises = state.customExercises.filter((e) => e.id !== exId);
      save(); render(); toast('Custom exercise deleted');
    });
  },
  'confirm-yes': () => { const fn = pendingConfirm; pendingConfirm = null; closeModal(); if (fn) fn(); },
  'close-modal': () => closeModal(),
  'enable-notifs': () => enableNotifications(),
  'test-notif': () => notify('Test reminder', 'This is how your accountability nudges will look.', 'test'),
  'export-ics': () => exportIcs(),
  install: async () => {
    if (!deferredInstall) { ui.view = 'settings'; render(); return; }
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    document.getElementById('install-btn').hidden = true;
    render();
  },
  'export-data': () => downloadFile(`tracka-backup-${todayKey()}.json`, JSON.stringify(state, null, 2), 'application/json'),
  'reset-data': () => {
    askConfirm('This permanently deletes all your workouts, plans and food logs on this device. Continue?', 'Delete everything', () => {
      state = defaultState(); save(); render(); toast('All data reset');
    });
  }
};

document.addEventListener('click', (e) => {
  Object.assign(actions, DASH_ACTIONS);
  const t = e.target.closest('[data-action]');
  if (!t || !actions[t.dataset.action]) return;
  actions[t.dataset.action](t, e);
});

document.addEventListener('input', (e) => {
  const f = e.target.dataset && e.target.dataset.field;
  if (f === 'ex-search') {
    ui.exSearch = e.target.value;
    const list = filteredExercises(ui.exSearch, ui.exMuscle, ui.exEquip);
    document.getElementById('ex-list').innerHTML = exerciseListHtml(list, 'ex-detail');
    document.getElementById('ex-count').textContent = `${list.length} shown`;
  } else if (f === 'picker-search') {
    ui.pickerSearch = e.target.value;
    refreshPicker();
  } else if (f === 'food-q') {
    ui.foodQuery = e.target.value;
    document.getElementById('food-results').innerHTML = foodResultsHtml(localFoodMatches(ui.foodQuery),
      'No matches in the built-in list — tap <b>Search online database</b>.');
  } else if (f === 'portion-g') {
    updatePortionCalc();
  } else if (f === 'reps' || f === 'weight') {
    const it = findItem(e.target.dataset.item);
    if (it) { it.sets[Number(e.target.dataset.set)][f] = e.target.value; save(); }
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  const f = el.dataset && el.dataset.field;
  if (f === 'done') {
    const it = findItem(el.dataset.item);
    if (it) { it.sets[Number(el.dataset.set)].done = el.checked; save(); el.closest('tr').classList.toggle('done', el.checked); }
  } else if (f === 'ex-equip') {
    ui.exEquip = el.value; render();
  } else if (f === 'prog-week') {
    const id = (modalBody.querySelector('[data-action="start-program"]') || {}).dataset;
    const p = id && programById(id.id);
    if (p) document.getElementById('prog-preview').innerHTML = programPreviewHtml(p, Number(el.value));
  } else if (f === 'gpx') {
    const file = el.files && el.files[0];
    if (file) { closeModal(); importGpxFile(file); }
    el.value = '';
  } else if (f === 'import') {
    const file = el.files && el.files[0];
    if (!file) return;
    file.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || typeof data !== 'object' || !data.settings) throw new Error('bad file');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      state = loadState(); render(); toast('Backup imported');
    }).catch(() => toast('That file is not a valid TrackA backup.'));
  } else if (el.dataset && el.dataset.setting) {
    const k = el.dataset.setting;
    const numeric = ['calorieGoal', 'proteinGoal', 'weeklyTarget', 'bodyWeight', 'maxHr'];
    state.settings[k] = numeric.includes(k) ? num(el.value) : el.value;
    save(); toast('Saved');
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target;
  const type = form.dataset.form;
  if (!type) return;
  e.preventDefault();
  const fd = new FormData(form);
  if (type === 'food') {
    const name = String(fd.get('name')).trim();
    if (!name) return;
    (state.food[ui.foodDate] = state.food[ui.foodDate] || []).push({
      id: uid(), name, kcal: Math.round(num(fd.get('kcal'))), protein: num(fd.get('protein')), meal: fd.get('meal')
    });
    save(); render(); toast(`Added ${name}`);
  } else if (type === 'custom') {
    const name = String(fd.get('name')).trim();
    if (!name) return;
    const muscle = fd.get('muscle');
    state.customExercises.push({
      id: 'custom-' + uid(), name, muscle, equipment: fd.get('equipment'), tip: String(fd.get('tip') || '').trim(),
      type: muscle === 'Cardio' ? 'cardio' : 'strength', custom: true
    });
    save(); closeModal(); render(); toast(`${name} added to your library`);
  } else if (type === 'health') {
    saveHealthForm(fd);
  } else if (type === 'barcode') {
    const code = String(fd.get('code') || '').replace(/\D/g, '');
    if (code.length < 6) { toast('Enter a valid barcode number'); return; }
    onBarcode(code);
  } else if (type === 'newfood') {
    const name = String(fd.get('name')).trim();
    if (!name) return;
    const barcode = String(fd.get('barcode') || '');
    const food = {
      id: 'my-' + uid(), name, kcal100: Math.round(num(fd.get('kcal100'))), protein100: round1(num(fd.get('protein100'))),
      serving: num(fd.get('serving')) || 100, servingLabel: '', barcode, source: 'my'
    };
    state.myFoods.unshift(food);
    save();
    toast(`${name} saved to My foods`);
    openPortion(food);
  }
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modalEl.hidden) closeModal(); });

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstall = e;
  document.getElementById('install-btn').hidden = false;
  if (ui.view === 'settings') render();
});

document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); render(); } });

if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support unavailable */ });
}
// Hidden slide-out menu: opens when the mouse reaches the left edge, a left-edge swipe, or the menu button.
let navByHover = false;
let navCloseTimer = null;
function setNav(open, viaHover) {
  clearTimeout(navCloseTimer);
  if (open && typeof closeCommunity === 'function') closeCommunity();
  document.body.classList.toggle('nav-open', open);
  navByHover = open && !!viaHover;
  const btn = document.querySelector('.sidebar-toggle');
  if (btn) btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
document.addEventListener('mousemove', (e) => {
  if (e.clientX <= 16 && !document.body.classList.contains('nav-open') && modalEl.hidden) setNav(true, true);
});
const sidebarEl = document.getElementById('sidebar');
sidebarEl.addEventListener('mouseleave', () => {
  if (!navByHover) return;
  navCloseTimer = setTimeout(() => setNav(false), 280);
});
sidebarEl.addEventListener('mouseenter', () => clearTimeout(navCloseTimer));
let swipeStartX = null;
document.addEventListener('touchstart', (e) => { const x = e.touches[0].clientX; swipeStartX = x <= 24 ? x : null; }, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (swipeStartX != null && e.touches[0].clientX - swipeStartX > 40) { setNav(true); swipeStartX = null; }
}, { passive: true });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) setNav(false); });

// Sample data for ?demo=1 (stored under a separate key, never mixed with real data).
function seedDemo() {
  const today = new Date();
  const k = (n) => keyOf(addDays(today, n));
  const logged = (date, title, exs) => {
    const id = uid();
    const exercises = exs.map(([exId, sets]) => {
      const ex = exById(exId);
      return { exId, name: ex.name, muscle: ex.muscle, type: ex.type, sets: sets.map(([reps, weight]) => ({ reps, weight })) };
    });
    state.history.push({ id, date, title, completedAt: new Date(fromKey(date).getTime() + 18 * 3600e3).toISOString(),
      exercises, volume: exercises.reduce((s, e) => s + setVolume(e.sets, e.type), 0), units: 'kg' });
    state.plan[date] = { title, completed: id, rest: false,
      items: exs.map(([exId, sets]) => ({ id: uid(), exId, sets: sets.map(([reps, weight]) => ({ reps, weight, done: true })) })) };
  };
  logged(k(-7), 'Push Day', [
    ['barbell-bench-press', [[8, 60], [8, 62.5], [7, 62.5]]],
    ['incline-dumbbell-press', [[10, 22], [10, 22], [9, 22]]],
    ['lateral-raise', [[15, 8], [15, 8], [12, 8]]]]);
  logged(k(-5), 'Leg Day', [['back-squat', [[6, 90], [6, 90], [5, 95]]], ['romanian-deadlift', [[10, 70], [10, 70], [10, 70]]]]);
  logged(k(-3), 'Pull Day', [['deadlift', [[5, 120], [5, 120], [5, 125]]], ['pull-up', [[8, ''], [7, ''], [6, '']]]]);
  logged(k(-2), 'Easy 5K Run', [['running', [[30, 5]]]]);
  state.plan[k(0)] = {
    title: 'Push Day', note: "Grey numbers under each box = what you lifted in last week's Push Day.", completed: null, rest: false,
    items: [
      { id: uid(), exId: 'barbell-bench-press', sets: [{ reps: 8, weight: 62.5, done: true }, { reps: 8, weight: '', done: false }, { reps: 8, weight: '', done: false }] },
      { id: uid(), exId: 'incline-dumbbell-press', sets: [10, 10, 10].map((r) => ({ reps: r, weight: '', done: false })) },
      { id: uid(), exId: 'lateral-raise', sets: [15, 15, 15, 15].map((r) => ({ reps: r, weight: '', done: false })) }
    ]
  };
  state.food[k(0)] = [
    { id: uid(), name: 'Porridge with banana', kcal: 420, protein: 14, meal: 'Breakfast' },
    { id: uid(), name: 'Chicken wrap', kcal: 560, protein: 42, meal: 'Lunch' },
    { id: uid(), name: 'Greek yogurt', kcal: 150, protein: 17, meal: 'Snacks' }
  ];
  for (let i = 1; i <= 6; i++) state.food[k(-i)] = [{ id: uid(), name: 'Day total', kcal: 1850 + ((i * 173) % 650), protein: 120 + i * 6, meal: 'Dinner' }];
  state.notified = { [`food-${k(0)}`]: true, [`workout-${k(0)}`]: true };
  save();
}
if (DEMO && !state.history.length) seedDemo();
if (DEMO && (state.demoDashVersion || 0) < 2) seedDashboardDemo();
const startView = new URLSearchParams(window.location.search).get('view');
if (startView && ['dashboard', 'week', 'history', 'calories', 'exercises', 'programs', 'settings'].includes(startView)) ui.view = startView;

hydrateIcons();
render();
checkReminders();
setInterval(checkReminders, 60 * 1000);
