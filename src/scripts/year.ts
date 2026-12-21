// P200: one teletext page at a time, with a block picture for each.
// Pictures are drawn on an 80x48 grid (40x16 characters of 2x3 blocks) and, as on
// a real set, each character cell is held to two colours.
const $ = (id: string) => document.getElementById(id) as any;
const secs = [...document.querySelectorAll<HTMLElement>('.yr-p')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sec = (k: string) => secs.find((s) => s.dataset.kind === k)!;
let cur = 0;
let t0 = performance.now();
const say = (s: HTMLElement, m: string) => { s.querySelector('.yr-msg')!.textContent = m; };
const done = (s: HTMLElement) => s.classList.add('done');

// ---------- Block graphics ----------
const W = 80, H = 48;
const [K, R, G, Y, B, M, C, X] = [0, 1, 2, 3, 4, 5, 6, 7]; // X = white
const RGB = [[0, 0, 0], [255, 0, 0], [0, 255, 0], [255, 255, 0], [0, 0, 255], [255, 0, 255], [0, 255, 255], [255, 255, 255]];
const buf = new Uint8Array(W * H);
const ctx = $('yr-c').getContext('2d');
const img = ctx.createImageData(W, H);
const px = (x: number, y: number, c: number) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
const rect = (x: number, y: number, w: number, h: number, c: number) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
const disc = (cx: number, cy: number, r: number, c: number, r0 = 0) => {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r && d >= r0) px(cx + x, cy + y, c); }
};
const line = (x0: number, y0: number, x1: number, y1: number, c: number) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
};
const sprite = (x: number, y: number, rows: string[], c: number, s = 1) =>
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ' ') rect(x + i * s, y + j * s, s, s, ch === '#' ? c : +ch); }));
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const hills = (base: number, amp: number, f: number, ph: number, c: number) => {
  for (let x = 0; x < W; x++) {
    const h = base - amp * (0.6 * Math.sin(x * f + ph) + 0.4 * Math.sin(x * f * 2.3 + ph * 1.7));
    for (let y = Math.round(h); y < H; y++) px(x, y, c);
  }
};
function blit() {
  for (let cy = 0; cy < H; cy += 3) for (let cx = 0; cx < W; cx += 2) {
    const n = new Array(8).fill(0);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) n[buf[(cy + j) * W + cx + i]]++;
    let a = 0, b = -1;
    for (let c = 1; c < 8; c++) if (n[c] > n[a]) a = c;
    for (let c = 0; c < 8; c++) if (c !== a && n[c] && (b < 0 || n[c] > n[b])) b = c;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) {
      const p = (cy + j) * W + cx + i;
      const c = RGB[buf[p] === b ? b : a];
      img.data.set([c[0], c[1], c[2], 255], p * 4);
    }
  }
  ctx.putImageData(img, 0, 0);
}

// ---------- State shared by pictures and controls ----------
const want = (i: number) => [2, 3, 1, 0][(i % 4 % 2) + (((i / 4) | 0) % 2) * 2]; // corner facing its roundel's centre
const rot = Array.from({ length: 16 }, (_, i) => want(i));
[1, 4, 6, 9, 11, 14].forEach((i, k) => { rot[i] = (rot[i] + 1 + (k % 3)) % 4; });
let laid = false, years = 0, tuned = -1, km = 0, sorted = 0;
const lanes = [false, false, false, false];
const isDone = () => secs[cur].classList.contains('done');

const D: Record<string, string[]> = {
  0: ['###', '# #', '# #', '# #', '###'], 2: ['###', '  #', '###', '#  ', '###'], 6: ['###', '#  ', '###', '# #', '###'],
};
const MAN = [
  ['  ##  ', '  ##  ', '1###  ', '11### ', '11##  ', ' ###  ', ' # #  ', '#   # ', '#   ##'],
  ['  ##  ', '  ##  ', '1###  ', '11### ', '11##  ', ' ##   ', ' ##   ', ' ##   ', ' ###  '],
];
const DOG = ['         ## ', '#       ####', ' #      ### ', ' ########   ', '  ########  ', '  ########  ', '  #  #  # # ', '  #  #   # #'];
const Q = [' ### ', '#   #', '   # ', '  #  ', '     ', '  #  '];

const pics: Record<number, (t: number) => void> = {
  200(t) {
    const cols = [R, Y, G, C, M, X];
    for (let x = 0; x < W; x += 2) { // carousel of colour bars falling behind the date
      const y = ((rnd(x) * 60 + t * (6 + rnd(x + 9) * 10)) % 64) - 8;
      rect(x, y, 2, 3 + rnd(x + 3) * 6, B);
    }
    [2, 0, 2, 6].forEach((d, i) => {
      const k = Math.min(1, Math.max(0, t * 1.8 - i * 0.3));
      D[d].forEach((r, j) => [...r].forEach((ch, x) => {
        if (ch === '#' && j < k * 5.01) rect(4 + i * 18.7 + x * 5, 9 + j * 6, 5, 6, cols[(j + i + Math.floor(t * 1.5)) % 6]);
      }));
    });
  },
  201() {
    for (let i = 0; i < 16; i++) {
      const tx = 16 + (i % 4) * 12, ty = ((i / 4) | 0) * 12;
      const alt = laid ? R : (i % 2 ^ ((i / 4) | 0) % 2 ? R : R);
      const cx = rot[i] === 1 || rot[i] === 2 ? 11.5 : -0.5, cy = rot[i] >= 2 ? 11.5 : -0.5;
      for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
        const d = Math.hypot(x - cx, y - cy);
        px(tx + x, ty + y, d < 3.6 ? (laid ? X : Y) : d > 6.6 && d < 9.7 ? Y : alt);
      }
      if (!laid && rot[i] === want(i)) continue;
    }
    for (let y = 0; y < H; y += 6) { rect(4, y + 1, 6, 4, laid ? G : B); rect(70, y + 1, 6, 4, laid ? G : B); }
  },
  202(t) {
    const a = (years / 26000) * Math.PI * 2;
    for (let i = 0; i < 90; i++) { // an impression of precession, not a star chart
      const r = 4 + rnd(i) * 62, th = rnd(i + 200) * 6.283 + a + t * 0.006;
      const x = 34 + Math.cos(th) * r, y = 12 + Math.sin(th) * r;
      if (rnd(i + Math.floor(t * 2)) > 0.04) px(x, y, i % 9 === 0 ? Y : i % 7 === 0 ? C : X);
    }
    disc(62, 10, 5, X); disc(64, 9, 4, K);
    const live = years > 9900 ? 2 : 0.4;
    hills(33, 4, 0.07, t * 0.12, B);
    hills(38, 2.5 + Math.sin(t * 1.1) * live * 0.5, 0.11, 2 + t * 0.2, M);
    hills(43, 2 + Math.sin(t * 1.7) * live * 0.5, 0.17, 5 + t * 0.3, K);
    for (let x = 0; x < W; x++) px(x, 43 - (2 + Math.sin(t * 1.7) * live * 0.5) * (0.6 * Math.sin(x * 0.17 + 5 + t * 0.3) + 0.4 * Math.sin(x * 0.39 + (5 + t * 0.3) * 1.7)), C);
  },
  203(t) {
    disc(64, 11, 6, Y); hills(34, 3, 0.06, 1, G); rect(0, 40, W, 8, K); rect(0, 40, W, 1, G);
    [8, 26, 50, 74].forEach((x, i) => { const s = (x - t * 3 + 800) % 88 - 4; rect(s, 30, 1, 10, Y); disc(s, 27, 4 + (i % 2), G); });
    sprite(34, 31, MAN[Math.floor(t * 3) % 2].map((r) => r.replace(/1/g, ' ')), X);
  },
  204(t) {
    for (let i = 0; i < 26; i++) px(rnd(i) * W, rnd(i + 50) * 22, X);
    disc(18, 47, 17, G); rect(14, 39, 8, 9, K); rect(16, 41, 4, 7, Y); // a barrow with the lights on
    for (let i = 0; i < 10; i++) { // ring of beads
      const a = i * 0.6283 + t * 0.4; disc(56 + Math.cos(a) * 14, 20 + Math.sin(a) * 14, 2, [R, Y, C, M, G][i % 5]);
    }
    const w = (t * 5) % 12; disc(56, 20, w, C, Math.max(0, w - 1.2));
    sprite(4 + ((t * 5) % 70), 43, [' ## ', '####', ' ## '], X);
  },
  205(t) {
    if (tuned < 0) { for (let i = 0; i < 1100; i++) { const n = i + Math.floor(t * 12) * 37; px(rnd(n) * W, rnd(n + 5000) * H, rnd(n + 9) > 0.6 ? X : rnd(n + 7) > 0.5 ? C : B); } return; }
    if (tuned === 0) { // a buff folder, stamped
      rect(14, 8, 20, 6, Y); rect(14, 12, 52, 32, Y); rect(17, 15, 46, 26, K); rect(18, 16, 44, 24, Y);
      disc(40, 28, 10, R, 7); rect(36, 27, 9, 2, R);
      if (Math.floor(t * 2) % 5 === 0) rect(18, 16 + ((t * 40) % 22), 44, 2, X);
    } else {
      disc(40, 24, 13, Y); hills(31, 1, 0.3, t * 0.8, B); hills(38, 1, 0.24, -t, C); hills(43, 1, 0.2, t, B);
      const s = Math.sin(t) * 1.2; rect(33, 29 + s, 16, 3, R); rect(35, 32 + s, 12, 1, R); rect(40, 14 + s, 1, 15, X);
      for (let y = 0; y < 11; y++) rect(41, 16 + y + s, 2 + y * 0.8, 1, X);
    }
  },
  206(t) {
    const N = 16;
    for (let i = 0; i < N; i++) {
      const ring = i % 3, a = (i / N) * 6.283 + ring * 0.5 + t * 0.05, r = 10 + ring * 6;
      const x = 40 + Math.cos(a) * r * 1.6, y = 24 + Math.sin(a) * r;
      line(40, 24, x, y, B);
      const p = (t * 0.5 + rnd(i)) % 1; disc(40 + (x - 40) * p, 24 + (y - 24) * p, 1, X);
      disc(x, y, 2, [C, G, Y][ring]);
    }
    disc(40, 24, 6, R); disc(40, 24, 2, K); if (isDone()) disc(40, 24, 9 + Math.sin(t * 4), M, 7.5);
  },
  207(t) {
    [C, G, M].forEach((c, i) => {
      const x = 6 + i * 25; rect(x, 44, 19, 2, c); rect(x, 28, 2, 18, c); rect(x + 17, 28, 2, 18, c);
      const slot = [1, 0, 2][i]; if (sorted > slot) { rect(x + 4, 35, 11, 9, X); rect(x + 6, 37, 7, 1, K); rect(x + 6, 40, 5, 1, K); }
    });
    if (sorted < 3) { const y = 7 + Math.sin(t * 2) * 3; rect(34, y, 11, 11, X); rect(36, y + 3, 7, 1, K); rect(36, y + 6, 5, 1, K); }
  },
  208(t) {
    [6, 22, 66].forEach((x) => { rect(x, 0, 5, 30, R); disc(x + 2, 2, 9, G); });
    rect(0, 30, W, 18, Y); rect(0, 30, W, 2, G);
    disc(54, 32, 7, K); rect(46, 24, 16, 6, K);
    const f = Math.floor(t * 8) % 2; sprite(36, 22 + f, DOG, X, 1.0); rect(47, 23 + f, 3, 2, X);
    for (let i = 0; i < 9; i++) { const p = (t * 1.4 + i / 9) % 1; px(48 - p * 22, 30 - Math.sin(p * 3.1) * (9 + rnd(i) * 8), Y); }
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) rect(8 + i * 20 + k, 41 + Math.round(Math.sin(k + t * 3 + i)), 1, 2, M);
  },
  209(t) {
    [C, M, Y, G].forEach((c, i) => {
      const y0 = 6 + i * 12;
      for (let x = 0; x < W; x++) {
        const on = lanes[i];
        const v = !on ? 0 : i === 0 ? Math.sin(x * 0.09 + t) * 4 : i === 1 ? ((x + Math.floor(t * 10)) % 20 < 7 ? 3 : -3)
          : i === 2 ? Math.sin(x * 0.7 - t * 6) * 4 * Math.abs(Math.sin(x * 0.05 + t)) : (Math.sin(x * 0.16 + t * 0.8) + Math.sin(x * 0.23 - t)) * 2;
        px(x, y0 + v, c); px(x, y0 + v + 1, on ? c : K);
      }
    });
  },
  210(t) {
    if (!isDone()) { sprite(28 + Math.sin(t * 2) * 2, 6, Q, Y, 6 > 5 ? 5 : 5); return; }
    // a bow, and a book left open
    for (let a = -1.25; a <= 1.25; a += 0.02) { const r = 21; px(14 + Math.cos(a) * r, 24 + Math.sin(a) * r, G); px(15 + Math.cos(a) * r, 24 + Math.sin(a) * r, G); }
    line(20.6, 4, 20.6, 44, X); rect(8, 24, 32, 1, Y); rect(38, 23, 3, 3, R);
    rect(46, 20, 14, 20, X); rect(62, 20, 14, 20, X); rect(60, 19, 2, 23, R);
    for (let i = 0; i < 5; i++) { rect(48, 23 + i * 3, 10 - (i % 3) * 2, 1, K); if (t * 2 > i) rect(64, 23 + i * 3, 10 - ((i + 1) % 3) * 2, 1, K); }
  },
  211(t) {
    for (let i = 0; i <= 4; i++) rect(3 + i * 18, 8, 1, 34, X);
    rect(3, 8, 73, 1, X);
    sprite(9, 14, ['  ##  ', ' #### ', '######', '# ## #', '  ##  ', ' #### ', '#    #'], C, 1.7); // a team
    disc(30, 32, 7, G); rect(22, 32, 16, 9, K); rect(29, 28, 4, 4, Y); // a barrow
    rect(42, 14, 13, 10, X); rect(44, 16, 9, 6, K); rect(41, 26, 15, 4, X); if (t % 1 > 0.5) rect(45, 18, 2, 2, G); // a computer
    disc(66.5, 18, 6, M); rect(60, 18, 14, 4, M); rect(64, 24, 6, 3, t % 0.6 > 0.3 ? R : Y); // a ship, engine ticking over
    [8, 26, 44, 62].forEach((x, i) => { if (Math.floor(t * 2 + i) % 3) rect(x, 38, 8, 1, Y); });
  },
  212(t) {
    const p = km / 15;
    disc(66, 10 + p * 22, 7, p > 0.7 ? R : Y);
    hills(33, 5, 0.06, p * 5, B); hills(39, 1.4, 0.13, p * 16, G);
    const moving = holding && km < 15;
    const x = 30, f = moving ? Math.floor(t * 5) % 2 : 1;
    const y = 39 - 1.4 * (0.6 * Math.sin(x * 0.13 + p * 16) + 0.4 * Math.sin(x * 0.299 + p * 27));
    sprite(x - 4, y - 17, MAN[f], X, 2);
    rect(4, 4, 30, 2, B); rect(4, 4, 30 * p, 2, Y);
  },
  213(t) {
    const chair = (x: number, d: number, c: number) => { rect(x, 24, 3, 20, c); rect(d > 0 ? x : x - 11, 34, 14, 3, c); rect(d > 0 ? x + 11 : x - 11, 34, 3, 10, c); };
    chair(12, 1, C); chair(65, -1, M); disc(18, 21, 4, X); rect(15, 26, 7, 9, X); disc(61, 21, 4, X); rect(58, 26, 7, 9, X);
    disc(40, 11, 10, Y); rect(46, 18, 8, 3, Y); sprite(35, 4, Q, K, 2);
    if (Math.floor(t * 1.5) % 2) rect(22, 21, 2, 1, R);
  },
  214(t) {
    rect(4, 14, 34, 26, X); rect(7, 17, 24, 19, K); rect(33, 18, 3, 3, R); rect(33, 24, 3, 3, K); rect(9, 40, 4, 4, X); rect(29, 40, 4, 4, X);
    [R, Y, G, C, M].forEach((c, i) => rect(9 + i * 4, 20, 4, 13 - ((i + Math.floor(t * 2)) % 3) * 3, c));
    line(14, 6, 21, 13, X); line(28, 5, 21, 13, X);
    rect(56, 4, 20, 40, Y); rect(58, 6, 16, 38, C); disc(66, 15, 5, Y); for (let j = 0; j < 12; j++) rect(58, 32 + j, 16, 1, G);
    rect(0, 44, W, 4, B);
    const x = 38 + ((t * 4) % 26); sprite(x, 35, MAN[Math.floor(t * 4) % 2].map((r) => r.replace(/1/g, ' ')), X);
  },
};
const draw = (t: number) => { buf.fill(K); pics[+secs[cur].dataset.n!](t); blit(); };
let last = 0;
function loop(now: number) {
  if (now - last > 66 && !document.hidden) { last = now; walkStep(); draw(reduced ? 3 : (now - t0) / 1000); }
  requestAnimationFrame(loop);
}

// ---------- Moving between pages ----------
let rowTimers: number[] = [];
function show(i: number, focus = true) {
  i = Math.max(0, Math.min(secs.length - 1, i));
  hush(); holding = false;
  secs[cur].classList.remove('on');
  cur = i;
  const s = secs[i];
  s.classList.add('on');
  t0 = performance.now();
  $('m7-pg').textContent = `P${s.dataset.n}`; $('m7-rx').textContent = s.dataset.n;
  $('yr-count').textContent = `${i + 1}/${secs.length}`;
  $('yr-prev').disabled = i === 0; $('yr-prev').style.visibility = i ? '' : 'hidden';
  $('yr-next').style.visibility = i < secs.length - 1 ? '' : 'hidden';
  $('yr-tiles').hidden = s.dataset.kind !== 'floor' || laid;
  try { history.replaceState(null, '', i ? `#${s.id}` : '#p200'); } catch { /* sandboxed */ }
  rowTimers.forEach(clearTimeout); rowTimers = [];
  if (focus) {
    s.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    if ($('yr').getBoundingClientRect().top < 0) $('yr').scrollIntoView();
    if (!reduced) [...s.children].forEach((el, k) => { // rows arrive top to bottom
      el.classList.add('bld'); rowTimers.push(window.setTimeout(() => el.classList.remove('bld'), 60 + k * 60));
    });
  }
  draw(reduced ? 3 : 0);
}
$('yr-prev').onclick = () => show(cur - 1);
$('yr-next').onclick = () => show(cur + 1);
document.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => (b.onclick = () => show(+b.dataset.go!)));
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || $('yr-dlg').open || !$('yr-black').hidden || (e.target as HTMLElement).matches('input, .mines-cell')) return;
  if (e.key === 'ArrowRight') show(cur + 1);
  if (e.key === 'ArrowLeft') show(cur - 1);
});
let sx = 0, sy = 0;
$('yr').addEventListener('touchstart', (e: TouchEvent) => { sx = (e.target as Element).closest('input, button') ? NaN : e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('yr').addEventListener('touchend', (e: TouchEvent) => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
}, { passive: true });
const fromHash = () => secs.findIndex((s) => `#${s.id}` === location.hash);
addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0 && i !== cur) show(i); });

// ---------- Quizzes ----------
secs.forEach((s) => {
  const opts = [...s.querySelectorAll<HTMLButtonElement>('.opt')];
  opts.forEach((b) => (b.onclick = () => {
    opts.forEach((o) => { o.disabled = true; if (o.dataset.ok) o.classList.add('right'); });
    if (!b.dataset.ok) b.classList.add('wrong');
    say(s, b.dataset.ok ? 'CORRECT.' : 'NO, BUT NICE TRY.');
    done(s);
  }));
});

// ---------- P201 floor ----------
const tiles = $('yr-tiles');
rot.forEach((_, i) => {
  const b = document.createElement('button'); b.type = 'button';
  const name = () => b.setAttribute('aria-label', `Tile ${i + 1}, ${rot[i] === want(i) ? 'right' : 'laid wrong'}`);
  name(); b.onclick = () => { turn(i); name(); }; tiles.append(b);
});
function turn(i: number) {
  if (laid) return;
  rot[i] = (rot[i] + 1) % 4;
  if (rot.every((r, k) => r === want(k))) {
    laid = true; tiles.hidden = true; $('yr-hand').hidden = true;
    say(sec('floor'), 'FLOOR RESTORED.'); done(sec('floor'));
  }
}
let hand = 0;
$('yr-hand').onclick = () => { // makes the moves slowly, as the button in the game does
  if (hand) return;
  hand = window.setInterval(() => {
    const i = rot.findIndex((r, k) => r !== want(k));
    if (i < 0) { clearInterval(hand); hand = 0; } else turn(i);
  }, 280);
};

// ---------- P202 sky ----------
$('yr-year').oninput = (e: any) => {
  years = +e.target.value * 100;
  const y = 2026 - years, s = years >= 10000 ? '8000 BCE' : y > 0 ? `${y} CE` : `${1 - y} BCE`;
  $('yr-yr').textContent = s; e.target.setAttribute('aria-valuetext', s);
  if (years >= 10000) { say(sec('sky'), 'YOU HAVE ARRIVED. NOBODY IS ABOUT.'); done(sec('sky')); }
};

// ---------- P203 ignore, P214 switch off ----------
const black = $('yr-black');
$('yr-ign').onclick = () => {
  const from = performance.now(), p = black.querySelector('p');
  p.textContent = 'Look up. Touch anything when you want to come back.'; black.hidden = false;
  const fade = window.setTimeout(() => (p.textContent = ''), 3500);
  const back = (e: Event) => {
    if (performance.now() - from < 500) return;
    e.preventDefault(); clearTimeout(fade); black.hidden = true;
    removeEventListener('pointerup', back); removeEventListener('keydown', back);
    const n = Math.round((performance.now() - from) / 1000);
    say(sec('ignore'), `YOU IGNORED IT FOR ${n} SECOND${n === 1 ? '' : 'S'}. ${n < 10 ? 'IT WILL TAKE PRACTICE.' : n < 60 ? 'PROMISING.' : 'YOU ARE READY FOR THE APP.'}`);
    done(sec('ignore')); $('yr-ign').focus();
  };
  addEventListener('pointerup', back); addEventListener('keydown', back);
};
$('yr-off').onclick = () => {
  const b = black.querySelector('button')!;
  black.querySelector('p').textContent = ''; black.classList.add('crt'); black.hidden = false;
  setTimeout(() => { black.querySelector('p').textContent = 'Goodnight. There is a perfectly good outside, and it is on now.'; b.hidden = false; b.focus(); }, reduced ? 0 : 1100);
  b.onclick = () => { black.hidden = true; black.classList.remove('crt'); b.hidden = true; $('yr-off').focus(); };
};

// ---------- P205 tuning ----------
const heard = new Set<string>();
document.querySelectorAll<HTMLElement>('[data-tune]').forEach((b) => (b.onclick = () => {
  tuned = +b.dataset.tune!; heard.add(b.dataset.tune!); const s = sec('tune');
  [...s.querySelectorAll<HTMLElement>('.yr-a p')].forEach((p, i) => (p.hidden = i !== tuned));
  done(s);
}));

// ---------- P207 sorting ----------
const items: string[][] = JSON.parse($('yr-item').dataset.items);
document.querySelectorAll<HTMLButtonElement>('[data-pile]').forEach((b) => (b.onclick = () => {
  const s = sec('sort'), [name, pile] = items[sorted];
  const why: Record<string, string> = { Proven: 'four decades of research', Plausible: 'makes sense, but nobody has proved it', Pretend: 'all the trappings of evidence, very little of it' };
  say(s, `${b.dataset.pile === pile ? 'Yes.' : 'He says not.'} ${name}: ${pile}. That means ${why[pile]}.`);
  sorted++;
  if (sorted < items.length) $('yr-item').textContent = items[sorted][0];
  else { $('yr-item').hidden = true; document.querySelectorAll<HTMLButtonElement>('[data-pile]').forEach((x) => (x.disabled = true)); done(s); }
}));

// ---------- P209 sound: four small generative layers, all original ----------
let ac: AudioContext | null = null, beat = 0, step = 0;
let gains: GainNode[] = [];
function audio() {
  if (ac) return ac;
  ac = new AudioContext();
  const out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
  gains = lanes.map(() => { const g = ac!.createGain(); g.gain.value = 0; g.connect(out); return g; });
  const pad = (f: number, type: OscillatorType, to: GainNode, cut: number, v: number) => {
    const o = ac!.createOscillator(), l = ac!.createBiquadFilter(), g = ac!.createGain();
    o.type = type; o.frequency.value = f; l.frequency.value = cut; g.gain.value = v; o.connect(l).connect(g).connect(to); o.start();
    const lfo = ac!.createOscillator(), d = ac!.createGain(); lfo.frequency.value = 0.05 + Math.random() * 0.08; d.gain.value = cut * 0.4; lfo.connect(d).connect(l.frequency); lfo.start();
  };
  [73.4, 73.7, 110.2].forEach((f) => pad(f, 'sawtooth', gains[0], 260, 0.16));
  [293.7, 349.2, 440, 523.3].forEach((f) => { pad(f, 'triangle', gains[3], 900, 0.05); pad(f * 1.004, 'sawtooth', gains[3], 700, 0.02); });
  return ac;
}
function ping(f: number, to: GainNode, len: number, v: number, type: OscillatorType) {
  const o = ac!.createOscillator(), g = ac!.createGain(), n = ac!.currentTime;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + 0.02); g.gain.exponentialRampToValueAtTime(0.001, n + len);
  o.connect(g).connect(to); o.start(); o.stop(n + len);
}
function tick() {
  const s = step++ % 16;
  if ([0, 6, 10].includes(s)) ping(s === 10 ? 87.3 : 73.4, gains[1], 0.7, 0.5, 'sine');
  if (s % 8 === 4) ping(1900, gains[1], 0.05, 0.08, 'square');
  if (Math.random() < 0.4) ping([587.3, 698.5, 880, 1046.5, 1174.7][(Math.random() * 5) | 0], gains[2], 1.6, 0.12, 'sine');
}
function hush() {
  lanes.fill(false); clearInterval(beat); beat = 0; ac?.suspend();
  document.querySelectorAll('[data-lane]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
}
document.querySelectorAll<HTMLElement>('[data-lane]').forEach((b) => (b.onclick = () => {
  const i = +b.dataset.lane!; const a = audio(); a.resume();
  lanes[i] = !lanes[i]; b.setAttribute('aria-pressed', String(lanes[i]));
  gains.forEach((g, k) => g.gain.setTargetAtTime(lanes[k] ? 1 : 0, a.currentTime, 0.4));
  if (!beat) beat = window.setInterval(tick, 210);
  done(sec('lanes'));
}));
document.addEventListener('visibilitychange', () => { if (document.hidden && beat) hush(); });

// ---------- P212 walking ----------
let holding = false, stepAt = 0;
function walkStep() {
  const now = performance.now(), dt = Math.min(0.2, (now - stepAt) / 1000); stepAt = now;
  if (!holding || km >= 15) return;
  km = Math.min(15, km + dt * 3.2); $('yr-km').textContent = `${Math.floor(km)} km`;
  if (km >= 15) { holding = false; say(sec('walk'), 'YOU MAY PUT THE RUCKSACK DOWN.'); done(sec('walk')); $('yr-hold').hidden = true; }
}
const hold = $('yr-hold');
hold.onpointerdown = () => (holding = true);
hold.oncontextmenu = (e: Event) => e.preventDefault();
['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, () => (holding = false)));
hold.onkeydown = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holding = true; } };
hold.onkeyup = () => (holding = false);

// ---------- P213 coaching ----------
const asks = ['What would you like to be different?', 'What have you already tried?', 'What are you hoping I will say?', 'If you knew the answer, what would it be?'];
let asked = 0;
document.querySelectorAll<HTMLElement>('[data-ask]').forEach((b) => (b.onclick = () => {
  $('yr-coach').textContent = asks[asked++ % asks.length]; if (asked > 1) done(sec('ask'));
}));

// ---------- Share card ----------
const own = location.hostname.endsWith('laurencetimms.com');
const link = () => `https://laurencetimms.com/p100/2026/#${secs[cur].id}`;
let file: File | null = null, url = '';
$('yr-share').onclick = async () => {
  try { await document.fonts.load('60px VT323'); } catch { /* fallback font */ }
  const s = secs[cur], c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const g = c.getContext('2d')!; g.imageSmoothingEnabled = false;
  g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1350);
  const text = (t: string, x: number, y: number, size: number, col: string) => { g.font = `${size}px VT323, monospace`; g.fillStyle = col; g.fillText(t, x, y); };
  const wrap = (t: string, size: number) => {
    g.font = `${size}px VT323, monospace`; const out: string[] = []; let l = '';
    for (const w of t.split(' ')) { if (l && g.measureText(`${l} ${w}`).width > 1000) { out.push(l); l = w; } else l = l ? `${l} ${w}` : w; }
    return [...out, l];
  };
  text(`P${s.dataset.n}`, 40, 76, 56, '#fff'); text('LT-FAX', 440, 76, 56, '#ff0'); text('2026', 950, 76, 56, '#fff');
  g.fillStyle = '#00f'; g.fillRect(0, 100, 1080, 110); text('A YEAR WITH CLAUDE', 40, 184, 96, '#ff0');
  g.drawImage($('yr-c'), 40, 236, 1000, 600);
  let y = 920;
  for (const l of wrap(s.querySelector('h2')!.textContent!, 84)) { text(l, 40, y, 84, '#ff0'); y += 78; }
  y += 4;
  for (const l of wrap(s.dataset.card!, 62)) { text(l, 40, y, 62, '#fff'); y += 60; }
  ['#f00', '#ff0', '#0f0', '#0ff', '#f0f', '#fff'].forEach((k, i) => { g.fillStyle = k; g.fillRect(i * 180, 1256, 180, 14); });
  text('laurencetimms.com/p100/2026', 40, 1326, 56, '#0ff');
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
  URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
  file = new File([blob], `year-with-claude-P${s.dataset.n}.png`, { type: 'image/png' });
  $('yr-img').src = url; $('yr-img').alt = `Teletext card. ${s.querySelector('h2')!.textContent}: ${s.dataset.card}`;
  $('yr-save').href = url; $('yr-save').download = file.name;
  $('yr-save').hidden = !own; $('yr-send').hidden = !(own && navigator.canShare?.({ files: [file] }));
  $('yr-copy').textContent = 'COPY LINK'; $('yr-dlg').showModal();
};
$('yr-send').onclick = () => navigator.share({ files: [file!], text: secs[cur].dataset.card, url: link() }).catch(() => {});
$('yr-copy').onclick = async () => { try { await navigator.clipboard.writeText(link()); $('yr-copy').textContent = 'COPIED'; } catch { $('yr-tip').textContent = link(); } };
$('yr-close').onclick = () => $('yr-dlg').close();

// ---------- Go ----------
show(Math.max(0, fromHash()), false);
// The shared build-up script resets the header to P200 when it finishes; put it back.
[1800, 4200].forEach((ms) => setTimeout(() => { $('m7-pg').textContent = `P${secs[cur].dataset.n}`; $('m7-rx').textContent = secs[cur].dataset.n; }, ms));
requestAnimationFrame(loop);
