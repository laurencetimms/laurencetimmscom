// Teletext page acquisition, as a Ceefax set did it. See DECISIONS.md → Mode 7.
//
// 1. SEARCH: the header's received-page counter (#m7-rx) rolls through the
//    pages going past in the broadcast carousel, while the clock keeps ticking.
// 2. FOUND: the counter lands on the requested page; the page is erased.
// 3. BUILD: rows arrive top to bottom, one raster line at a time.
//
// Progressive enhancement only. The full page is in the HTML; an inline script
// in <head> adds `m7-building` (never under reduced motion) so nothing flashes
// before this runs, and a CSS fail-safe reveals everything after 4s regardless.
// Clicking a /p100/ link "keys in" its page number before navigating.

const html = document.documentElement;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const pgEl = document.getElementById('m7-pg');
const rxEl = document.getElementById('m7-rx');
const ownPage = pgEl?.textContent?.replace(/\D/g, '') || '100';

const ROW_MS = 32;          // one raster row of the page every ~32ms
const ROLL_MS = 55;         // header counter: one page header every ~55ms
const BLOCKS =
  '.m7-band, .m7-strip, .m7-fastext > a, ' +
  'main :is(p, h2, h3, h4, li, dt, dd, figure, pre, blockquote, table, img, .fx-row, .fx-ctl, .mines, .mines-head, .mines-actions, .mines-grid, .mines-grid > *)';

// ---------- Header counter ----------

let rollTimer = 0;
let rolling = 100 + Math.floor(Math.random() * 700);

/** Pages arrive in transmission order: mostly consecutive, jumping magazine now and then. */
function nextRx() {
  rolling = Math.random() < 0.18 ? 100 * (1 + Math.floor(Math.random() * 8)) + Math.floor(Math.random() * 30) : rolling + 1;
  if (rolling > 899) rolling = 100;
  return String(rolling);
}

function startRoll() {
  if (!rxEl || rollTimer) return;
  rxEl.classList.add('is-search');
  rollTimer = window.setInterval(() => { rxEl.textContent = nextRx(); }, ROLL_MS);
}

function stopRoll(on: string) {
  window.clearInterval(rollTimer);
  rollTimer = 0;
  if (rxEl) { rxEl.textContent = on; rxEl.classList.remove('is-search'); }
}

// ---------- Build ----------

let buildTimers: number[] = [];
let hidden: HTMLElement[] = [];

function finish() {
  buildTimers.forEach((t) => window.clearTimeout(t));
  buildTimers = [];
  hidden.forEach((el) => el.classList.remove('bld'));
  hidden = [];
  stopRoll(ownPage);
  html.classList.remove('m7-building');
  document.getElementById('main')?.removeAttribute('aria-busy');
  window.removeEventListener('keydown', finish);
  window.removeEventListener('pointerdown', finish);
}

/** Group visible blocks into raster rows by their top edge, top to bottom. */
function rasterRows(els: HTMLElement[]) {
  const vh = window.innerHeight;
  const measured = els
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.height > 0 && r.width > 0)
    .sort((a, b) => a.r.top - b.r.top);
  const rows: HTMLElement[][] = [];
  const below: HTMLElement[] = [];
  let lastTop = -Infinity;
  for (const { el, r } of measured) {
    if (r.top > vh) { below.push(el); continue; }   // off screen: arrives with the last row
    if (r.top - lastTop > 4) { rows.push([]); lastTop = r.top; }
    rows[rows.length - 1].push(el);
  }
  if (below.length) rows.push(below);
  return rows;
}

function build() {
  if (!html.classList.contains('m7-building')) return;
  if (reduced()) return finish();

  const els = Array.from(document.querySelectorAll<HTMLElement>(BLOCKS));
  els.forEach((el) => el.classList.add('bld'));
  hidden = els;
  html.classList.remove('m7-building');        // individual rows are now hidden instead
  document.getElementById('main')?.setAttribute('aria-busy', 'true');
  window.addEventListener('keydown', finish, { once: true });
  window.addEventListener('pointerdown', finish, { once: true });

  // A first visit waits longer, as if the page had just gone past in the carousel.
  const seen = (() => { try { return sessionStorage.getItem('m7-seen') === '1'; } catch { return true; } })();
  try { sessionStorage.setItem('m7-seen', '1'); } catch { /* storage unavailable */ }
  const search = seen ? 350 + Math.random() * 450 : 900 + Math.random() * 700;

  startRoll();
  buildTimers.push(window.setTimeout(() => {
    stopRoll(ownPage);
    const rows = rasterRows(els);
    rows.forEach((row, i) => {
      buildTimers.push(window.setTimeout(() => row.forEach((el) => el.classList.remove('bld')), 40 + i * ROW_MS));
    });
    buildTimers.push(window.setTimeout(finish, 80 + rows.length * ROW_MS));
  }, search));
}

// ---------- Keying in a page number ----------

function keyIn(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-pg]');
  if (!a || !pgEl || reduced() || a.target) return;
  const digits = a.dataset.pg ?? '';
  if (!/^\d{3}$/.test(digits) || digits === ownPage) return;
  e.preventDefault();
  finish();
  const href = a.href;
  pgEl.textContent = 'P';
  startRoll();
  [...digits].forEach((d, i) => window.setTimeout(() => { pgEl.textContent += d; }, 70 * (i + 1)));
  window.setTimeout(() => { window.location.href = href; }, 70 * 3 + 90);
}

document.addEventListener('click', keyIn);

// Back/forward cache: put the header back as it was.
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  if (pgEl) pgEl.textContent = `P${ownPage}`;
  stopRoll(ownPage);
});

// Run after the other islands (mines) have laid themselves out.
requestAnimationFrame(() => requestAnimationFrame(build));
