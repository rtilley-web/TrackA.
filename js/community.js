'use strict';
/* Community: right-hand slide-out team panel (feed, today's stats, weekly leaderboard).
   Uses sample team members for now; real syncing between phones needs an online service (not connected yet).
   Loaded before app.js; only touches app.js globals (state, save, esc, ...) at call time. */

const SAMPLE_TEAM = [
  { id: 'jess', name: 'Jess Carter', color: '#c6ff3d' },
  { id: 'tom', name: 'Tom Hughes', color: '#2de2ff' },
  { id: 'priya', name: 'Priya Shah', color: '#ff6a3d' },
  { id: 'marcus', name: 'Marcus Lee', color: '#5b8cff' },
  { id: 'ellie', name: 'Ellie Brooks', color: '#ffb43d' }
];

// Sample "today" stats and week totals per member
const SAMPLE_TODAY = {
  jess: { session: 'Lower Body', mins: 62, kcal: 540, km: 0, volume: 8420 },
  tom: { session: 'Tempo Run', mins: 41, kcal: 610, km: 8.2, volume: 0 },
  priya: { session: 'HIIT 20', mins: 24, kcal: 310, km: 0, volume: 0 },
  marcus: { session: 'Push Day', mins: 58, kcal: 460, km: 0, volume: 9730 },
  ellie: null
};
const SAMPLE_WEEK = { jess: { sessions: 4, km: 12, volume: 26400 }, tom: { sessions: 5, km: 41.5, volume: 6200 },
  priya: { sessions: 3, km: 9, volume: 11800 }, marcus: { sessions: 4, km: 0, volume: 38100 }, ellie: { sessions: 2, km: 15, volume: 4300 } };

function communityState() {
  if (!state.community) state.community = { myName: 'You', posts: [], seeded: false };
  if (!state.community.seeded) {
    const ago = (mins) => Date.now() - mins * 60000;
    state.community.posts = [
      { id: uid(), by: 'tom', at: ago(25), kind: 'workout', title: 'Tempo Run', text: 'Legs felt heavy for the first 2k then clicked. Negative split!',
        stats: [['Distance', '8.2 km'], ['Pace', '5:00 /km'], ['Avg HR', '162']], kudos: ['jess', 'marcus'] },
      { id: uid(), by: 'jess', at: ago(70), kind: 'workout', title: 'Lower Body', text: 'New squat PB — 100 kg × 5.',
        stats: [['Volume', '8,420 kg'], ['Sets', '18'], ['Time', '62 min']], kudos: ['tom', 'priya', 'ellie'] },
      { id: uid(), by: 'marcus', at: ago(130), kind: 'message', text: 'Anyone up for the Saturday 10k parkrun? Meeting at 8:45 by the café.', kudos: ['tom'] },
      { id: uid(), by: 'priya', at: ago(190), kind: 'workout', title: '20-Minute HIIT', text: 'Short on time but got it done.',
        stats: [['Time', '24 min'], ['Calories', '310 kcal'], ['Rounds', '4']], kudos: [] },
      { id: uid(), by: 'ellie', at: ago(60 * 20), kind: 'message', text: 'Rest day today — back on the bike tomorrow. Keep the streaks going team!', kudos: ['jess'] }
    ].map((p) => Object.assign({ comments: [] }, p));
    state.community.seeded = true;
    save();
  }
  return state.community;
}

function member(id) {
  if (id === 'me') return { id: 'me', name: communityState().myName || 'You', color: '#eaf0f6' };
  return SAMPLE_TEAM.find((m) => m.id === id) || { id, name: 'Team member', color: '#9aa8bb' };
}
const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
function avatar(id, size) {
  const m = member(id);
  return `<span class="c-avatar" style="--c:${m.color};${size ? `width:${size}px;height:${size}px;font-size:${size * 0.38}px` : ''}">${esc(initials(m.name))}</span>`;
}
function timeAgo(ts) {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

/* ---------- My stats (from the user's own data) ---------- */
function myToday() {
  const today = todayKey();
  const hist = state.history.filter((h) => h.date === today);
  const acts = (state.activities || []).filter((a) => a.date === today);
  if (!hist.length && !acts.length) return null;
  const volume = hist.reduce((s, h) => s + (h.volume || 0), 0);
  const sets = hist.reduce((s, h) => s + h.exercises.reduce((n, e) => n + e.sets.length, 0), 0);
  const km = acts.reduce((s, a) => s + a.stats.distance / 1000, 0);
  const mins = acts.reduce((s, a) => s + (a.stats.duration || 0) / 60, 0);
  const session = hist[0] ? (hist[0].title || `${hist[0].exercises.length} exercises`) : acts[0].name;
  return { session, volume, sets, km, mins: Math.round(mins), kcal: null };
}
function myWeek() {
  const monday = mondayOf(new Date());
  const start = keyOf(monday);
  const vol = state.history.filter((h) => h.date >= start).reduce((s, h) => s + (h.volume || 0), 0);
  const km = (state.activities || []).filter((a) => a.date >= start).reduce((s, a) => s + a.stats.distance / 1000, 0);
  return { sessions: workoutsInWeek(monday) + (state.activities || []).filter((a) => a.date >= start).length, km: Math.round(km * 10) / 10, volume: Math.round(vol) };
}

/* ---------- Render ---------- */
function todayChip(id, t) {
  const m = member(id);
  const line = !t ? '<span class="muted">Rest / not logged</span>'
    : [t.km ? `${t.km.toFixed ? t.km.toFixed(1) : t.km} km` : '', t.volume ? `${Math.round(t.volume).toLocaleString()} kg` : '', t.mins ? `${t.mins} min` : '']
      .filter(Boolean).join(' · ') || 'Logged';
  return `<div class="c-today">${avatar(id, 34)}<div class="c-today-txt"><b>${esc(id === 'me' ? 'You' : m.name.split(' ')[0])}</b>
    <span>${t ? esc(t.session) : ''}</span><small>${line}</small></div></div>`;
}

function renderLeaderboard() {
  const metric = ui.cMetric || 'sessions';
  const rows = SAMPLE_TEAM.map((m) => ({ id: m.id, v: SAMPLE_WEEK[m.id][metric] })).concat([{ id: 'me', v: myWeek()[metric] }])
    .sort((a, b) => b.v - a.v);
  const max = Math.max(1, rows[0].v);
  const fmt = (v) => metric === 'km' ? `${v} km` : metric === 'volume' ? `${Math.round(v / 1000 * 10) / 10}t` : String(v);
  return `<div class="c-tabs">${[['sessions', 'Sessions'], ['km', 'Distance'], ['volume', 'Volume']].map(([k, l]) =>
      `<button class="chip ${metric === k ? 'active' : ''}" data-c-action="metric" data-m="${k}">${l}</button>`).join('')}</div>
    <ol class="c-board">${rows.map((r, i) => `<li class="${r.id === 'me' ? 'me' : ''}"><span class="c-rank">${i + 1}</span>${avatar(r.id, 28)}
      <span class="c-name">${esc(r.id === 'me' ? 'You' : member(r.id).name)}</span>
      <span class="c-bar"><i style="width:${(r.v / max) * 100}%"></i></span><b>${fmt(r.v)}</b></li>`).join('')}</ol>`;
}

function renderPost(p) {
  const m = member(p.by);
  const mine = p.kudos.includes('me');
  return `<article class="c-post">
    <header>${avatar(p.by, 36)}<div><b>${esc(p.by === 'me' ? `${m.name} (you)` : m.name)}</b><small>${timeAgo(p.at)}${p.kind === 'workout' ? ' · shared a workout' : ''}</small></div>
      ${p.by === 'me' ? `<button class="icon-btn" data-c-action="delete" data-id="${p.id}" aria-label="Delete post">${svgIcon('trash')}</button>` : ''}</header>
    ${p.title ? `<div class="c-post-title">${svgIcon('bolt')} ${esc(p.title)}</div>` : ''}
    ${p.stats && p.stats.length ? `<div class="c-stats">${p.stats.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
    ${p.text ? `<p>${esc(p.text)}</p>` : ''}
    <footer>
      <button class="c-kudos ${mine ? 'on' : ''}" data-c-action="kudos" data-id="${p.id}">${svgIcon('flame')} ${p.kudos.length || ''} Kudos</button>
      ${p.kudos.length ? `<span class="c-kudos-by">${p.kudos.slice(0, 4).map((k) => avatar(k, 20)).join('')}</span>` : ''}
    </footer>
  </article>`;
}

function renderCommunity() {
  const c = communityState();
  const el = document.getElementById('community-body');
  if (!el) return;
  const posts = c.posts.slice().sort((a, b) => b.at - a.at);
  el.innerHTML = `
    <div class="c-head">
      <div><div class="eyebrow">Community</div><h3>Team TrackA.</h3></div>
      <span class="tag">${SAMPLE_TEAM.length + 1} members</span>
    </div>
    <div class="c-sample">Sample team for preview — live syncing between phones isn't connected yet.</div>

    <section class="c-section">
      <div class="c-sec-title">Today</div>
      <div class="c-today-row">${todayChip('me', myToday())}${SAMPLE_TEAM.map((m) => todayChip(m.id, SAMPLE_TODAY[m.id])).join('')}</div>
    </section>

    <section class="c-section">
      <div class="c-sec-title">This week</div>
      ${renderLeaderboard()}
    </section>

    <section class="c-section">
      <div class="c-sec-title">Feed</div>
      <form class="c-compose" data-c-form="post">
        ${avatar('me', 32)}
        <input name="text" placeholder="Message the team…" maxlength="400" autocomplete="off" aria-label="Message">
        <button class="btn btn-primary btn-small" type="submit" aria-label="Post">${svgIcon('send')}</button>
      </form>
      <button class="btn btn-small btn-block" data-c-action="share" style="margin-bottom:12px">${svgIcon('upload')} Share today's workout</button>
      ${posts.map(renderPost).join('')}
    </section>

    <section class="c-section">
      <label for="c-myname">Your display name</label>
      <input id="c-myname" data-c-field="name" value="${esc(c.myName === 'You' ? '' : c.myName)}" placeholder="e.g. Rhys" maxlength="30">
    </section>`;
  hydrateIcons(el);
}

/* ---------- Sharing ---------- */
function shareTodayPost() {
  const today = todayKey();
  const h = state.history.filter((x) => x.date === today).pop() || state.history.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  const a = (state.activities || []).find((x) => x.date === today) || null;
  if (!h && !a) { toast('Finish a workout or import an activity first, then share it.'); return; }
  const stats = [];
  let title;
  if (a && (!h || h.date !== today)) {
    const st = a.stats, km = st.distance / 1000;
    title = a.name;
    stats.push(['Distance', `${km.toFixed(1)} km`]);
    if (st.duration) stats.push([a.sport === 'Ride' ? 'Speed' : 'Pace', a.sport === 'Ride' ? `${(km / (st.duration / 3600)).toFixed(1)} km/h` : `${fmtPace(st.duration / km)} /km`]);
    if (st.avgHr) stats.push(['Avg HR', String(st.avgHr)]);
  } else {
    title = h.title || 'Workout';
    const sets = h.exercises.reduce((n, e) => n + e.sets.length, 0);
    if (h.volume) stats.push(['Volume', `${Math.round(h.volume).toLocaleString()} ${h.units || 'kg'}`]);
    stats.push(['Exercises', String(h.exercises.length)], ['Sets', String(sets)]);
  }
  communityState().posts.push({ id: uid(), by: 'me', at: Date.now(), kind: 'workout', title, text: '', stats, kudos: [], comments: [] });
  save(); renderCommunity(); toast('Shared with the team');
}

/* ---------- Open / close ---------- */
let communityByHover = false;
let communityCloseTimer = null;
function openCommunity(viaHover) {
  clearTimeout(communityCloseTimer);
  if (typeof setNav === 'function') setNav(false);
  renderCommunity();
  document.body.classList.add('community-open');
  communityByHover = !!viaHover;
}
function closeCommunity() {
  clearTimeout(communityCloseTimer);
  document.body.classList.remove('community-open');
  communityByHover = false;
}
const communityIsOpen = () => document.body.classList.contains('community-open');

document.addEventListener('mousemove', (e) => {
  const modal = document.getElementById('modal');
  if (e.clientX >= window.innerWidth - 16 && !communityIsOpen() && (!modal || modal.hidden)) openCommunity(true);
});
document.addEventListener('DOMContentLoaded', () => {
  const panel = document.getElementById('community');
  if (!panel) return;
  panel.addEventListener('mouseleave', () => { if (communityByHover) communityCloseTimer = setTimeout(closeCommunity, 280); });
  panel.addEventListener('mouseenter', () => clearTimeout(communityCloseTimer));
  if (new URLSearchParams(window.location.search).has('team')) openCommunity(false);
});
let cSwipeX = null;
document.addEventListener('touchstart', (e) => { const x = e.touches[0].clientX; cSwipeX = x >= window.innerWidth - 24 ? x : null; }, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (cSwipeX != null && cSwipeX - e.touches[0].clientX > 40) { openCommunity(false); cSwipeX = null; }
}, { passive: true });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && communityIsOpen()) closeCommunity(); });

/* ---------- Interactions ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-c-action]');
  if (!t) return;
  const c = communityState();
  const act = t.dataset.cAction;
  if (act === 'toggle') { communityIsOpen() ? closeCommunity() : openCommunity(false); return; }
  if (act === 'close') { closeCommunity(); return; }
  if (act === 'metric') { ui.cMetric = t.dataset.m; renderCommunity(); return; }
  if (act === 'share') { shareTodayPost(); return; }
  const post = c.posts.find((p) => p.id === t.dataset.id);
  if (!post) return;
  if (act === 'kudos') {
    post.kudos = post.kudos.includes('me') ? post.kudos.filter((k) => k !== 'me') : post.kudos.concat('me');
    save(); renderCommunity();
  } else if (act === 'delete') {
    c.posts = c.posts.filter((p) => p.id !== post.id);
    save(); renderCommunity(); toast('Post deleted');
  }
});
document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-c-form="post"]');
  if (!form) return;
  e.preventDefault();
  const text = String(new FormData(form).get('text') || '').trim();
  if (!text) return;
  communityState().posts.push({ id: uid(), by: 'me', at: Date.now(), kind: 'message', text, kudos: [], comments: [] });
  save(); renderCommunity();
  const input = document.querySelector('#community-body .c-compose input');
  if (input) input.focus();
});
document.addEventListener('change', (e) => {
  if (e.target.dataset && e.target.dataset.cField === 'name') {
    communityState().myName = e.target.value.trim() || 'You';
    save(); renderCommunity(); toast('Name saved');
  }
});
