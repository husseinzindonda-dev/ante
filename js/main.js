import { LEVELS } from './questions.js';
import { SECS, MAX, BASE, norm, isCorrect, mark } from './logic.js';
import { puzzleNumber, dailyGame, endlessGame } from './daily.js';
import { load, save, recordDaily, currentStreak } from './store.js';
import { au, SFX, setMuted } from './sound.js';

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const g = $('game');
const fmt = n => n.toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
const CHIP = { 6: '#ff4747', 5: '#ffd23f', 4: '#2f8cff', 3: '#fffdf8', 2: '#ff5ca8', 1: '#7b5cff' };
const chip = (n, sz = 40) => {
  const c = CHIP[n], dk = (n == 3 || n == 5) ? '#141217' : '#fff';
  let d = '';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = 20 + Math.cos(a) * 14.5, y = 20 + Math.sin(a) * 14.5;
    d += `<rect x="${x - 1.6}" y="${y - 3.2}" width="3.2" height="6.4" rx="1" fill="${n == 3 ? '#ff4747' : '#fff'}" transform="rotate(${i * 45 + 90} ${x} ${y})"/>`;
  }
  return `<svg class="chip" width="${sz}" height="${sz}" viewBox="0 0 42 42" aria-label="${n} chip"><circle cx="22" cy="22" r="18.5" fill="#141217"/><circle cx="20" cy="20" r="18" fill="${c}" stroke="#141217" stroke-width="2.5"/>${d}<circle cx="20" cy="20" r="10" fill="${c}" stroke="#141217" stroke-width="2"/><text x="20" y="25.5" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="15" fill="${dk}">${n}</text></svg>`;
};

/* ---------- state ---------- */
const D = load();
const blankRun = cats => ({ cats, ph: 'bet', ci: 0, qi: 0, bets: Array(6).fill(0), res: cats.map(() => []), typed: '', gs: [], end: 0, last: null, hint: null, hq: false, recorded: false });
const newDaily = () => { const n = puzzleNumber(); return { mode: 'daily', n, ...blankRun(dailyGame(n)) }; };
const newEndless = () => {
  const skip = new Set(dailyGame(puzzleNumber()).flatMap(c => c.q.map(q => q.id)));
  return { mode: 'endless', n: 0, ...blankRun(endlessGame(Math.random, skip)) };
};
const games = { daily: D.daily && D.daily.n === puzzleNumber() ? D.daily.state : newDaily(), endless: null };
let S = games.daily, tok = 0, lastSec = 99;

const C = () => S.cats;
const Q = () => S.cats[S.ci].q[S.qi];
const avail = () => [6, 5, 4, 3, 2, 1].filter(n => !S.bets.includes(n));
const catPts = i => S.res[i].reduce((a, r) => a + (r && r.ok ? r.p : 0), 0) * S.bets[i];
const total = () => C().reduce((a, _, i) => a + catPts(i), 0);

function persist() { if (S.mode === 'daily') { D.daily = { n: S.n, state: S }; save(D); } }
function applySettings() {
  setMuted(D.settings.muted);
  document.documentElement.classList.toggle('cb', D.settings.colorblind);
}

/* ---------- pieces ---------- */
function paint() {
  const c = C()[Math.min(S.ci, 5)], r = document.documentElement.style;
  r.setProperty('--cat', c.c); r.setProperty('--catk', c.k);
}
function cats() {
  $('cats').innerHTML = C().map((c, i) => {
    const dn = i < S.ci || S.ph === 'done';
    const st = S.ph === 'done' ? '' : i === S.ci ? 'now' : i > S.ci ? 'later' : '';
    return `<div class="ct ${st}" style="background:${c.c};color:${c.k}"><span>${c.t}</span><span>${S.bets[i] ? chip(S.bets[i], 22) : '<i></i>'}<span>${dn ? fmt(catPts(i)) : ''}</span></span></div>`;
  }).join('');
}
function top() {
  $('score').textContent = fmt(total());
  const dn = games.daily.ph === 'done';
  $('mode-daily').innerHTML = `Daily #${games.daily.n}${dn ? ' <span class="tick">done</span>' : ''}`;
  $('mode-daily').setAttribute('aria-pressed', String(S.mode === 'daily'));
  $('mode-endless').setAttribute('aria-pressed', String(S.mode === 'endless'));
}
const tl = (s, cls, delay) => `<div class="tiles">${[...s].map((ch, i) => ch === ' ' ? '<div class="sp"></div>' : `<div class="t ${cls ? cls[i] : ''}" style="animation-delay:${delay ? i * 70 : 0}ms">${esc(ch)}</div>`).join('')}</div>`;
function head(c, b) {
  return `<div class="rhead"><div><span class="tag">${c.t}</span><div class="pips">${c.q.map((_, i) => { const r = S.res[S.ci][i]; return `<i class="${r ? (r.ok ? 'y' : 'n') : (i === S.qi ? 'c' : '')}"></i>`; }).join('')}</div></div><div class="mult">${chip(b, 44)}<span>×${b}</span></div></div>`;
}
const keyState = () => { const k = {}, rank = { G: 3, Y: 2, X: 1 }; S.gs.forEach(x => [...x.w].forEach((ch, i) => { const v = x.m[i]; if (!k[ch] || rank[v] > rank[k[ch]]) k[ch] = v; })); return k; };
const KB = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function kb() {
  const ks = keyState();
  return `<div class="kb">${KB.map((r, i) => `<div class="kr">${i === 2 ? '<button class="k w go" data-k="enter">Enter</button>' : ''}${[...r].map(ch => `<button class="k ${ks[ch] || ''}" data-k="${ch}">${ch}</button>`).join('')}${i === 2 ? '<button class="k w" data-k="back" aria-label="Delete">Del</button>' : ''}</div>`).join('')}<div class="kr"><button class="k space" data-k="space">Space</button></div></div>`;
}
const inputRow = () => S.typed ? `${tl(S.typed)}<span class="caret"></span>` : '<span class="caret"></span><span class="ph">Type your answer</span>';

/* ---------- screens ---------- */
function bet() {
  const c = C()[S.ci], left = avail();
  g.innerHTML = `<span class="tag">Category ${S.ci + 1} of 6</span><h2 style="margin-top:10px">${c.t}</h2>
  <p class="lead">${left.length > 1 ? 'Six questions, easy to hard. Your chip multiplies every right answer, and each chip can be used once.' : `Last category. Your final chip goes on ${c.t}.`}</p>
  <div class="rack">${left.map(n => `<button data-c="${n}" aria-label="Bet ${n}">${chip(n, 60)}<small>worth up to ${n * 60}</small></button>`).join('')}</div>`;
}
function q() {
  const c = C()[S.ci], { p, a } = Q(), b = S.bets[S.ci];
  g.innerHTML = head(c, b) + `<div class="clock"><div class="bar" id="bar"><i style="width:100%"></i></div><span class="secs" id="secs">${SECS}</span></div>
  <div class="lvl l${S.qi >> 1}">${LEVELS[S.qi]}</div><p class="q">${esc(p)}</p>${S.hq ? `<div class="hintchip">Starts with ${a[0][0].toUpperCase()}</div>` : ''}
  <div class="guesses">${S.gs.map((x, j) => `<div class="gr">${tl(x.w, x.m, j === S.gs.length - 1)}<span class="hint">${x.hint}</span></div>`).join('')}</div>
  <div class="input" id="inp">${inputRow()}</div>
  <div class="row" style="margin-top:10px"><button class="ghost" id="pass">Pass</button><button class="ghost" id="hint" ${S.hint !== null ? 'disabled' : ''}>${S.hq ? 'Hint used' : S.hint !== null ? 'Hint used' : 'Hint'}</button><span class="hint">${S.gs.length ? `${S.gs.length} guess${S.gs.length > 1 ? 'es' : ''}` : S.hint === null ? 'One hint per game, it halves the points' : 'Unlimited guesses'}</span></div>${kb()}`;
}
function ans() {
  const c = C()[S.ci], { p, a, f } = Q(), b = S.bets[S.ci], r = S.last, n = S.gs.length;
  const rows = S.gs.slice(-3).map((x, j, arr) => { const lastOk = r.ok && j === arr.length - 1; return `<div class="gr">${tl(x.w, lastOk ? [...x.w].map(() => 'G') : x.m, j === arr.length - 1)}${lastOk ? '' : `<span class="hint">${x.hint}</span>`}</div>`; }).join('');
  g.innerHTML = head(c, b) + `<div class="clock"><div class="bar"><i style="width:${r.ok ? Math.max(0, r.left / SECS / 10) : 0}%"></i></div><span class="secs">${r.ok ? Math.ceil(r.left / 1000) : 0}</span></div>
  <p class="q">${esc(p)}</p><div class="guesses">${rows}${r.ok ? '' : `<div class="gr">${tl(a[0], [...a[0]].map(() => 'ans'), true)}<span class="hint">The answer</span></div>`}</div>
  <div class="res ${r.ok ? 'y' : 'n'}">${r.ok ? `<span class="plus">+${r.p * b}</span>${r.close ? 'Close enough, that counts. ' : ''}${n === 1 ? 'First guess, full 10' : `${n} guesses, ${BASE(n)} points`}${r.hint ? ', halved by the hint' : ''} × ${b}.` : (r.pass ? 'Passed.' : 'Time’s up.')}</div>
  <div class="fact"><b>Did you know?</b> ${esc(f)}</div>
  <div class="row"><button class="btn" id="next">${S.qi < 5 ? 'Next question' : 'Category result'}</button><span class="hint">or press Enter</span></div>`;
}
function sum() {
  const c = C()[S.ci], n = S.res[S.ci].filter(r => r.ok).length, b = S.bets[S.ci], bp = S.res[S.ci].reduce((a, r) => a + (r.ok ? r.p : 0), 0);
  g.innerHTML = `<span class="tag">${c.t} complete</span><h2 style="margin-top:10px">${n === 6 ? 'Clean sweep.' : n >= 4 ? 'Strong round.' : n >= 2 ? 'Some points on the board.' : 'Rough one.'}</h2>
  <div class="sum"><div><b>${n}/6</b><small>correct</small></div><div><b>×${b}</b><small>your chip</small></div><div><b>${fmt(catPts(S.ci))}</b><small>of ${b * 60} possible</small></div></div>
  <p class="lead">${bp} points from ${n} right answer${n === 1 ? '' : 's'} × ${b} = ${fmt(catPts(S.ci))}</p>
  <div class="row"><button class="btn" id="cont">${S.ci < 5 ? `On to ${C()[S.ci + 1].t}` : 'Final results'}</button><span class="hint">or press Enter</span></div>`;
}
function shareText() {
  const fs = ' ', pad = v => String(v).padStart(3, fs), t = total();
  const head = S.mode === 'daily' ? `ANTE #${S.n} · ${fmt(t)}/${fmt(MAX)}` : `ANTE Endless · ${fmt(t)}/${fmt(MAX)}`;
  const link = location.protocol.startsWith('http') ? `\n${location.origin}${location.pathname}` : '';
  return head + '\n' + C().map((c, i) => `${S.res[i].map(r => r.ok ? '■' : '□').join('')} x${S.bets[i]} ${pad(catPts(i))} ${c.s}`).join('\n') + link;
}
function done() {
  const t = total(), right = S.res.flat().filter(r => r.ok).length, daily = S.mode === 'daily';
  g.innerHTML = `<span class="tag">${daily ? `Daily #${S.n}` : 'Endless'}</span><div class="big">${fmt(t)}<span> / ${fmt(MAX)}</span></div>
  <p class="lead">${right} of 36 correct.${daily ? ` Next Daily in <b id="cd"></b>.` : ''}</p>
  <div class="bars">${C().map((c, i) => `<div class="br"><span>${c.t}</span><div class="tk"><i style="width:${catPts(i) / 360 * 100}%;background:${c.c}"></i></div><span class="v">${fmt(catPts(i))}</span></div>`).join('')}</div>
  <div class="share" id="sh"></div>
  <div class="row"><button class="btn" id="copy">Copy result</button>${daily ? '<button class="ghost" id="go-endless">Play Endless</button><button class="ghost" id="go-stats">Stats</button>' : '<button class="ghost" id="again">New Endless game</button>'}</div>`;
  $('sh').textContent = shareText(); cd();
}
function cd() {
  const el = $('cd'); if (!el) return;
  const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0);
  const s = Math.floor((m - n) / 1000);
  el.textContent = `${Math.floor(s / 3600)}h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}m`;
}

/* ---------- modals ---------- */
const BUCKETS = [0, 200, 400, 600, 800, 1000, 1200];
const MODALS = {
  help: () => `<h2 id="modal-title">How to play</h2>
    <ol class="steps">
      <li><b style="background:#2f8cff;color:#fff">1</b><span>Six categories, six questions each, easy to hard. Before each category, bet a chip from 6 to 1. Each chip can be used once.</span></li>
      <li><b style="background:#ff5ca8;color:#fff">2</b><span>Type your answer. You have 30 seconds and unlimited guesses.</span></li>
      <li><b style="background:#ffd23f">3</b><span>Right on the first guess scores 10, the second 7, later 5, times your chip. One hint per game shows the first letter and halves the points.</span></li>
    </ol>
    <div class="legend"><span><i style="background:var(--g)"></i>right letter, right spot</span><span><i style="background:var(--y)"></i>in the answer, wrong spot</span><span><i style="background:var(--x)"></i>not in the answer</span></div>
    <p class="lead" style="margin:14px 0 0">A new <b>Daily</b> arrives every midnight, the same for everyone. <b>Endless</b> deals random questions whenever you want more.</p>`,
  stats: () => {
    const st = D.stats, today = puzzleNumber(), h = st.history;
    const avg = h.length ? Math.round(h.reduce((a, x) => a + x.score, 0) / h.length) : 0;
    const counts = BUCKETS.map((b, i) => h.filter(x => x.score >= b && (i === BUCKETS.length - 1 || x.score < BUCKETS[i + 1])).length);
    const top = Math.max(1, ...counts), mine = h.find(x => x.n === today);
    const tiles = [['Played', st.played], ['Streak', currentStreak(st, today)], ['Max streak', st.maxStreak], ['Average', fmt(avg)], ['Best', fmt(st.best)]];
    return `<h2 id="modal-title">Statistics</h2><div class="stats">${tiles.map(([a, b]) => `<div><b>${b}</b><small>${a}</small></div>`).join('')}</div>
      <h3 class="mh">Your Daily scores</h3>${h.length ? `<div class="dist">${BUCKETS.map((b, i) => { const on = mine && mine.score >= b && (i === BUCKETS.length - 1 || mine.score < BUCKETS[i + 1]); return `<div class="dr"><span>${b === 1200 ? '1,200+' : `${fmt(b)}–${fmt(BUCKETS[i + 1] - 1)}`}</span><div class="dt"><i class="${on ? 'on' : ''}" style="width:${Math.max(8, counts[i] / top * 100)}%">${counts[i]}</i></div></div>`; }).join('')}</div>` : '<p class="lead">Finish a Daily to start your stats. Endless games don’t count.</p>'}`;
  },
  settings: () => `<h2 id="modal-title">Settings</h2>
    <div class="set"><div><b>Sound</b><small>Clicks, chimes and the countdown tick</small></div><button class="switch" id="set-sound" aria-pressed="${!D.settings.muted}"><i></i></button></div>
    <div class="set"><div><b>Colorblind mode</b><small>Orange and blue in place of green and yellow</small></div><button class="switch" id="set-cb" aria-pressed="${D.settings.colorblind}"><i></i></button></div>`,
};
let modal = null;
function openModal(name) { modal = name; $('modal-body').innerHTML = MODALS[name](); $('overlay').hidden = false; $('close-modal').focus(); }
function closeModal() { modal = null; $('overlay').hidden = true; }

/* ---------- flow ---------- */
function render() { paint(); cats(); ({ bet, q, ans, sum, done })[S.ph](); top(); persist(); }
function startQ() { S.ph = 'q'; S.typed = ''; S.gs = []; S.hq = false; S.end = Date.now() + SECS * 1000; lastSec = 99; render(); }
function finish(ok, close, pass) {
  const left = Math.max(0, S.end - Date.now());
  let p = ok ? BASE(S.gs.length) : 0; if (ok && S.hq) p = Math.ceil(p / 2);
  S.res[S.ci][S.qi] = { ok, close, p }; S.last = { ok, close, pass, left, p, hint: S.hq }; S.ph = 'ans'; S.end = 0;
  buzz(ok ? [30, 40, 30] : 120);
  if (ok) { S.gs[S.gs.length - 1].w.split('').forEach((_, i) => SFX.tile(i)); setTimeout(SFX.right, 250); } else SFX.out();
  render();
}
function guess() {
  if (S.ph !== 'q' || !S.typed) return;
  const A = Q().a, w = norm(S.typed); if (!w) return;
  const { ok, close } = isCorrect(w, A), mk = mark(w, A);
  S.gs.push({ w, m: mk.m, hint: mk.hint }); S.typed = '';
  if (ok) { finish(true, close, false); return; }
  SFX.miss(); buzz(60); render();
  const gr = g.querySelector('.guesses .gr:last-child'); if (gr) gr.classList.add('shake');
}
function next() { tok++; if (S.qi < 5) { S.qi++; startQ(); } else { S.ph = 'sum'; SFX.fan(); render(); } }
function cont() {
  if (S.ci < 5) { S.ci++; S.ph = 'bet'; render(); }
  else {
    S.ph = 'done';
    if (S.mode === 'daily' && !S.recorded) { D.stats = recordDaily(D.stats, S.n, total()); S.recorded = true; }
    SFX.fan(); render();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function key(k) {
  if (S.ph !== 'q') return;
  if (k === 'enter') { if (S.typed) guess(); else { const i = $('inp'); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); } return; }
  if (k === 'back') S.typed = S.typed.slice(0, -1);
  else if (k === 'space') { if (!S.typed || S.typed.endsWith(' ')) return; S.typed += ' '; }
  else if (/^[a-z0-9]$/.test(k) && S.typed.length < 24) S.typed += k;
  else return;
  SFX.key(); $('inp').innerHTML = inputRow(); persist();
}
function switchMode(m) {
  if (m === S.mode) return;
  if (m === 'endless' && !games.endless) games.endless = newEndless();
  S = games[m]; tok++; render();
}

/* ---------- timer ---------- */
setInterval(() => {
  cd();
  if (S.mode === 'daily' && S.ph === 'done' && puzzleNumber() !== S.n) { games.daily = S = newDaily(); render(); return; }
  if (S.ph !== 'q' || !S.end) return;
  const left = Math.max(0, S.end - Date.now()), bar = $('bar'), s = $('secs'), sec = Math.ceil(left / 1000);
  if (bar) { bar.firstChild.style.width = (left / SECS / 10) + '%'; bar.classList.toggle('hot', left < 5000); }
  if (s) s.textContent = sec;
  if (sec <= 5 && sec > 0 && sec !== lastSec) SFX.tick();
  lastSec = sec;
  if (left <= 0) finish(false, false, false);
}, 100);

/* ---------- events ---------- */
g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; au();
  if (b.dataset.c && S.ph === 'bet') { S.bets[S.ci] = +b.dataset.c; S.qi = 0; SFX.chip(); startQ(); return; }
  if (b.dataset.k) { key(b.dataset.k); return; }
  if (b.id === 'pass') { finish(false, false, true); return; }
  if (b.id === 'hint' && S.hint === null && S.ph === 'q') { S.hint = [S.ci, S.qi]; S.hq = true; SFX.chip(); render(); return; }
  if (b.id === 'next') { next(); return; }
  if (b.id === 'cont') { cont(); return; }
  if (b.id === 'copy') { try { navigator.clipboard.writeText(shareText()).then(() => b.textContent = 'Copied', () => b.textContent = 'Copy blocked'); } catch (_) { b.textContent = 'Copy blocked'; } return; }
  if (b.id === 'go-endless') { switchMode('endless'); return; }
  if (b.id === 'go-stats') { openModal('stats'); return; }
  if (b.id === 'again') { games.endless = S = newEndless(); render(); }
});
$('mode-daily').addEventListener('click', () => switchMode('daily'));
$('mode-endless').addEventListener('click', () => switchMode('endless'));
$('open-help').addEventListener('click', () => openModal('help'));
$('open-stats').addEventListener('click', () => openModal('stats'));
$('open-settings').addEventListener('click', () => openModal('settings'));
$('close-modal').addEventListener('click', closeModal);
$('overlay').addEventListener('click', e => {
  if (e.target === $('overlay')) { closeModal(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'set-sound') { D.settings.muted = !D.settings.muted; applySettings(); save(D); if (!D.settings.muted) { au(); SFX.key(); } openModal('settings'); }
  if (b.id === 'set-cb') { D.settings.colorblind = !D.settings.colorblind; applySettings(); save(D); openModal('settings'); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (modal) { if (e.key === 'Escape') closeModal(); return; }
  const k = e.key.toLowerCase();
  if (S.ph === 'q') {
    au();
    if (k === ' ') { e.preventDefault(); key('space'); }
    else if (k === 'enter') { e.preventDefault(); key('enter'); }
    else if (k === 'backspace') { e.preventDefault(); key('back'); }
    else if (/^[a-z0-9]$/.test(k)) key(k);
  } else if (S.ph === 'ans' && (k === 'enter' || k === ' ')) { e.preventDefault(); next(); }
  else if (S.ph === 'sum' && k === 'enter') { e.preventDefault(); cont(); }
});

/* ---------- start ---------- */
applySettings();
if (S.ph === 'q' && S.end && S.end <= Date.now()) finish(false, false, false); // no extra time from refreshing
else render();
if (!D.seenHelp) { D.seenHelp = true; save(D); openModal('help'); }
