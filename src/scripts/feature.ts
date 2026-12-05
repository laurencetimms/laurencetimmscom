// P100 feature panel: a rotating teletext page. Every project is a subpage
// (1/10, 2/10...) on the same page; every ROTATE_MS the next subpage arrives
// and overwrites the panel row by row, top to bottom, without clearing it first.
// See DECISIONS.md → Mode 7.
//
// Accessibility: HOLD (the teletext remote's own button) stops rotation
// (WCAG 2.2.2); rotation also pauses while the pointer or focus is in the panel
// and while the tab is hidden. No auto-rotation under reduced motion. Inactive
// subpages are aria-hidden and inert. Only button presses are announced.

const ROTATE_MS = 10000;
const ROW_MS = 45;

const panel = document.querySelector<HTMLElement>('.fx');
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (panel) {
  const subs = Array.from(panel.querySelectorAll<HTMLElement>('.fx-sub'));
  const ctl = panel.querySelector<HTMLElement>('.fx-ctl');
  const hold = panel.querySelector<HTMLButtonElement>('.fx-hold');
  const live = panel.querySelector<HTMLElement>('#fx-live');
  let cur = Math.max(0, Number(panel.dataset.cur) || 0);
  let held = false;
  let hovering = false;
  let focused = false;
  let rowTimers: number[] = [];
  let pending: (() => void) | null = null;

  const rows = (i: number) => Array.from(subs[i].querySelectorAll<HTMLElement>('.fx-row'));

  /** Bring subpage `next` in, row by row. A transition in flight is completed first. */
  function show(next: number, animate: boolean) {
    pending?.();
    const prev = cur;
    if (next === prev) return;
    cur = next;
    const oldRows = rows(prev);
    const newRows = rows(next);
    subs[prev].setAttribute('aria-hidden', 'true');
    subs[prev].inert = true;
    subs[next].removeAttribute('aria-hidden');
    subs[next].inert = false;

    const swap = (i: number) => { oldRows[i]?.classList.add('off'); newRows[i]?.classList.remove('off'); };
    const all = () => { rowTimers.forEach((t) => clearTimeout(t)); rowTimers = []; newRows.forEach((_, i) => swap(i)); pending = null; };

    if (!animate || reduced()) return all();
    pending = all;
    newRows.forEach((_, i) => rowTimers.push(window.setTimeout(() => swap(i), i * ROW_MS)));
    rowTimers.push(window.setTimeout(() => { pending = null; rowTimers = []; }, newRows.length * ROW_MS));
  }

  const announce = () => {
    if (live) live.textContent = subs[cur].getAttribute('aria-label') ?? '';
  };

  let timer = 0;
  function tick() {
    if (held || hovering || focused || document.hidden || reduced()) return;
    show((cur + 1) % subs.length, true);
  }
  function restart() {
    window.clearInterval(timer);
    timer = window.setInterval(tick, ROTATE_MS);
  }

  panel.querySelector('.fx-next')?.addEventListener('click', () => {
    show((cur + 1) % subs.length, true); announce(); restart();
  });
  panel.querySelector('.fx-prev')?.addEventListener('click', () => {
    show((cur - 1 + subs.length) % subs.length, true); announce(); restart();
  });
  hold?.addEventListener('click', () => {
    held = !held;
    hold.setAttribute('aria-pressed', String(held));
    restart();
  });

  panel.addEventListener('pointerenter', () => { hovering = true; });
  panel.addEventListener('pointerleave', () => { hovering = false; });
  panel.addEventListener('focusin', (e) => { focused = (e.target as Element).matches(':focus-visible'); });
  panel.addEventListener('focusout', (e) => {
    if (!panel.contains(e.relatedTarget as Node | null)) focused = false;
  });

  if (ctl) ctl.hidden = false;
  if (subs.length > 1) restart();
}
