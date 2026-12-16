import { SYMBOLS, PAYS, LINES, randomSymbol, makeGrid, evaluate } from './engine.js';
const THEMES = [
  { id:'buah', name:'Buah Tropis', root:0 },
  { id:'naga', name:'Naga Emas', root:2 },
  { id:'laut', name:'Harta Laut', root:-3 },
  { id:'candi', name:'Candi Permata', root:-5 },
];
const BETS = [1000,5000,10000,25000,50000,100000,500000,1000000];
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('id-ID');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let theme, grid, betI = 2, busy = false, auto = false, turbo = false, free = 0, session = 0;
let muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch {}
const src = (s) => `assets/${theme.id}/${s}.svg`;

/* ---------- suara & musik (dibuat dengan WebAudio, offline) ---------- */
let ac, musicTimer;
function tone(freq, dur = .15, type = 'triangle', vol = .12, delay = 0) {
  if (muted || !ac || document.hidden) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .015);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .03);
}
function startMusic() {
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  ac.resume(); clearInterval(musicTimer);
  const scale = [0,2,4,7,9,12,9,7,4,7,12,14,12,9,7,2]; let i = 0;
  musicTimer = setInterval(() => {
    const f = 261.6 * 2 ** ((scale[i % 16] + theme.root) / 12);
    tone(f, .32, 'sine', .035);
    if (i % 4 === 0) tone(f / 4, .7, 'triangle', .05);
    i++;
  }, 280);
}
const winSound = (big) => [0,4,7,12,16,19,24].slice(0, big ? 7 : 4).forEach((n, i) => tone(523 * 2 ** (n / 12), .3, 'square', .06, i * .09));

/* ---------- partikel koin ---------- */
const cv = $('fx'), cx = cv.getContext('2d'); let parts = [], raf = 0;
function burst(n) {
  cv.width = innerWidth; cv.height = innerHeight;
  for (let i = 0; i < n; i++) parts.push({ x:cv.width/2, y:cv.height*.5, vx:(Math.random()-.5)*13, vy:-6-Math.random()*13, a:Math.random()*6, r:8+Math.random()*9 });
  if (!raf) raf = requestAnimationFrame(draw);
}
function draw() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.y < cv.height + 40);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += .5; p.a += .2;
    cx.save(); cx.translate(p.x, p.y); cx.scale(Math.abs(Math.cos(p.a)) + .1, 1);
    cx.beginPath(); cx.arc(0, 0, p.r, 0, 7); cx.fillStyle = '#ffc629'; cx.fill();
    cx.lineWidth = 2.5; cx.strokeStyle = '#a86400'; cx.stroke();
    cx.beginPath(); cx.arc(0, 0, p.r * .55, 0, 7); cx.stroke(); cx.restore();
  }
  raf = parts.length ? requestAnimationFrame(draw) : 0;
}

/* ---------- gulungan ---------- */
function setReel(reel, syms) {
  reel.firstChild.innerHTML = syms.map((s) => `<img src="${src(s)}" alt="${s}">`).join('');
}
function buildReels() {
  $('reels').innerHTML = '<div class="reel"><div class="strip"></div></div>'.repeat(5);
  [...$('reels').children].forEach((r, c) => setReel(r, grid[c]));
}
async function animateTo(next) {
  const reels = [...$('reels').children];
  await Promise.all(reels.map(async (reel, c) => {
    const extra = (turbo ? 8 : 18) + c * (turbo ? 2 : 5);
    const syms = [...next[c], ...Array.from({ length: extra }, () => randomSymbol()), ...grid[c]];
    setReel(reel, syms);
    const strip = reel.firstChild, h = reel.clientWidth * (syms.length - 3);
    reel.classList.add('spinning');
    const a = strip.animate(
      [{ transform:`translateY(${-h}px)` }, { transform:'translateY(10px)', offset:.92 }, { transform:'translateY(0)' }],
      { duration:(turbo ? 500 : 1300) + c * (turbo ? 90 : 260), easing:'cubic-bezier(.3,.1,.2,1)' });
    await a.finished;
    reel.classList.remove('spinning');
    setReel(reel, next[c]);
    tone(180 + c * 40, .12, 'square', .07);
  }));
  grid = next;
}

/* ---------- alur permainan ---------- */
function showBig(title, amount) {
  return new Promise((res) => {
    const b = $('big'); b.hidden = false;
    b.querySelector('h2').textContent = title;
    b.querySelector('b').textContent = amount;
    winSound(true); burst(140);
    const t = setTimeout(done, auto || free ? 2600 : 6000);
    function done() { clearTimeout(t); b.hidden = true; res(); }
    b.onclick = done;
  });
}
function ui() {
  $('bet').textContent = fmt(BETS[betI]);
  $('free').hidden = !free; $('free').textContent = `FREE SPIN: ${free}  •  Menang x2`;
  $('spin').disabled = busy;
  $('minus').disabled = $('plus').disabled = busy || free > 0;
  $('auto').classList.toggle('on', auto); $('turbo').classList.toggle('on', turbo);
  $('mute').textContent = muted ? '🔇' : '🔊';
}
async function spin() {
  if (busy) return;
  busy = true;
  const me = session, isFree = free > 0, bet = BETS[betI];
  if (isFree) free--;
  $('reels').classList.remove('haswin'); $('win').textContent = isFree ? 'Free spin...' : 'Semoga beruntung!';
  ui();
  await animateTo(makeGrid());
  if (me !== session) return;
  const r = evaluate(grid, bet, isFree ? 2 : 1);
  const cells = r.wins.flatMap((w) => w.cells).concat(r.freeSpins ? r.scatters : []);
  if (cells.length) {
    $('reels').classList.add('haswin');
    for (const [c, row] of cells) $('reels').children[c].firstChild.children[row].classList.add('hit');
  }
  $('win').textContent = r.total ? `MENANG ${fmt(r.total)}` : 'Coba lagi';
  if (r.total) { winSound(false); burst(Math.min(60, 15 + r.wins.length * 12)); }
  if (r.total >= bet * 10) await showBig(r.total >= bet * 40 ? 'MEGA WIN!' : 'BIG WIN!', fmt(r.total));
  if (me !== session) return;
  if (r.freeSpins) { free += r.freeSpins; await showBig('FREE SPIN!', `+${r.freeSpins} putaran gratis`); }
  if (me !== session) return;
  busy = false; ui();
  if (auto || free) {
    await wait(cells.length ? 1300 : 450);
    if (me === session && !busy && (auto || free)) spin();
  }
}
function open(t) {
  theme = t; session++; grid = makeGrid(); busy = false; auto = false; free = 0;
  $('lobby').hidden = true; $('game').hidden = false;
  $('game').style.backgroundImage = `url(assets/${t.id}/bg.svg)`;
  $('title').textContent = t.name; $('win').textContent = 'Tekan PUTAR';
  buildReels(); startMusic(); ui();
}
$('themes').innerHTML = THEMES.map((t, i) => `<button class="theme" data-i="${i}" style="background-image:url(assets/${t.id}/bg.svg)"><img src="assets/${t.id}/wild.svg" alt="">${t.name}</button>`).join('');
document.querySelectorAll('.theme').forEach((b) => b.onclick = () => open(THEMES[b.dataset.i]));
$('back').onclick = () => { session++; auto = false; clearInterval(musicTimer); $('big').hidden = $('paytable').hidden = true; $('game').hidden = true; $('lobby').hidden = false; };
$('spin').onclick = spin;
$('minus').onclick = () => { betI = Math.max(0, betI - 1); ui(); };
$('plus').onclick = () => { betI = Math.min(BETS.length - 1, betI + 1); ui(); };
$('turbo').onclick = () => { turbo = !turbo; ui(); };
$('auto').onclick = () => { auto = !auto; ui(); if (auto && !busy) spin(); };
$('mute').onclick = () => { muted = !muted; try { localStorage.setItem('muted', muted ? '1' : '0'); } catch {} ui(); };
$('info').onclick = () => {
  const p = $('paytable'); p.hidden = false;
  p.firstElementChild.innerHTML = `<h3>Tabel Bayaran</h3>` + [...SYMBOLS].reverse().map((s) => `<div class="row"><img src="${src(s)}" alt=""><div>${
    s === 'sc' ? '3 atau lebih di mana saja: 10 free spin, kemenangan x2' :
    `3 = ${PAYS[s][0]}x &nbsp; 4 = ${PAYS[s][1]}x &nbsp; 5 = ${PAYS[s][2]}x${s === 'wild' ? '<br>Menggantikan semua simbol kecuali BONUS' : ''}`}</div></div>`).join('') +
    `<p style="font-size:12px;opacity:.7">${LINES.length} garis bayar, dari kiri ke kanan. Pengali dihitung dari taruhan per garis. Ketuk untuk menutup.</p>`;
  p.onclick = () => p.hidden = true;
};
