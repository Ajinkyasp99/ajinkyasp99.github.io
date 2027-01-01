// The stage: one project at a time. Each has a landscape (three ridges) and a sun position,
// keyed by the section id in index.html. Colours live in styles.css under [data-world].
const sin = Math.sin;
const peaks = (x) => Math.abs((((x % 1) + 1) % 1) * 2 - 1);
const tower = (x, steps, seed) => Math.abs(sin(Math.floor(x * steps) * 12.9 + seed));

// ridges(x) gives the height of the far, middle and near ridge, from 0 (bottom) to 1 (top).
const WORLDS = {
  'home': { sun: [50, 71], ridges: (x) => [.33 + .05 * sin(x * 7), .2 + .012 * sin(x * 40), .12] },
  'oxishell': { sun: [33, 19], ridges: (x) => [.4 + .12 * sin(x * 6 + 4), .26 + .09 * sin(x * 8 + 1), .15 + .05 * sin(x * 7 + 3)] },
  'oxideck': { sun: [40, 19], ridges: (x) => [.38 + .13 * sin(x * 5 + 1), .27 + .1 * sin(x * 7 + 4), .14 + .05 * sin(x * 9)] },
  'ice-suffering': { sun: [48, 18], ridges: (x) => [.3 + .34 * peaks(x * 2.5 + .1) * (.7 + .3 * sin(x * 9)), .2 + .2 * peaks(x * 3.5 + .4), .15 + .05 * sin(x * 5 + 2)] },
  'whisperwave': { sun: [57, 13], ridges: (x) => [.34 + .16 * sin(x * 44) * Math.exp(-(((x - .6) * 3.2) ** 2)), .25 + .1 * sin(x * 30 + 1) * Math.exp(-(((x - .4) * 3) ** 2)), .15 + .03 * sin(x * 22)] },
  'portfolio': { sun: [72, 18], ridges: (x) => [.26 + .14 * tower(x, 18, 0), .18 + .098 * tower(x, 15, 4), .11 + .056 * tower(x, 12, 8)] },
};
const ORDER = Object.keys(WORLDS);
const POINTS = 120;

const body = document.body;
const sun = document.querySelector('.sun');
const paths = document.querySelectorAll('.scenery path');
const slides = ORDER.map((id) => document.getElementById(id));
const links = document.querySelectorAll('.dock a');
const owner = document.querySelector('.owner');
const spoken = document.querySelector('.spoken');
const themeColor = document.querySelector('meta[name="theme-color"]');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const shape = (id) => {
  const points = Array.from({ length: POINTS + 1 }, (_, i) => WORLDS[id].ridges(i / POINTS));
  return [0, 1, 2].map((ridge) => points.map((p) => p[ridge]));
};
const draw = (ridges) => ridges.forEach((heights, r) => {
  const line = heights.map((h, i) => `L${i * 1440 / POINTS} ${(900 - h * 900).toFixed(1)}`).join('');
  paths[r].setAttribute('d', `M0 900${line}L1440 900Z`);
});

let current = -1;
let ridges;
let frame;

function morph(to) {
  cancelAnimationFrame(frame);
  if (!ridges || calm.matches) { ridges = to; draw(ridges); return; }
  const from = ridges;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / 850));
    const eased = 1 - (1 - t) ** 3;
    ridges = from.map((heights, r) => heights.map((h, i) => h + (to[r][i] - h) * eased));
    draw(ridges);
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

// history: 'push' for a deliberate pick, 'replace' while browsing, nothing when the address already matches
function show(index, history) {
  index = Math.max(0, Math.min(ORDER.length - 1, index));
  owner.open = false;
  if (index === current) return;
  const first = current < 0;
  current = index;
  const id = ORDER[index];
  body.dataset.world = id;
  [sun.style.left, sun.style.top] = WORLDS[id].sun.map((n) => `${n}%`);
  morph(shape(id));
  slides.forEach((slide, i) => slide.classList.toggle('on', i === index));
  links.forEach((link, i) => (i + 1 === index ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
  themeColor.content = getComputedStyle(body).getPropertyValue('--sky').trim();
  if (history) window.history[`${history}State`](null, '', index ? `#${id}` : location.pathname);
  if (!first) {
    spoken.textContent = slides[index].querySelector('h1, h2').textContent;
    scrollTo(0, 0);
  }
}
const fromAddress = () => show(Math.max(0, ORDER.indexOf(location.hash.slice(1))));

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
    event.preventDefault();
    show(ORDER.indexOf(link.hash.slice(1)), 'push');
  } else if (!owner.contains(event.target)) owner.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && owner.open) {
    owner.open = false;
    owner.querySelector('summary').focus();
  }
  const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!move || owner.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const inDock = document.activeElement.closest('.dock');
  show(current + move, 'replace');
  if (inDock && current) links[current - 1].focus();
});

// One wheel or trackpad gesture moves one project, but a page taller than the window scrolls first.
let lastWheel = 0;
let lastMove = 0;
addEventListener('wheel', (event) => {
  const now = Date.now();
  const fresh = now - lastWheel > 150 || now - lastMove > 1400;
  lastWheel = now;
  if (event.ctrlKey || owner.open || !fresh || now - lastMove < 700) return;
  const down = event.deltaY > 0;
  const page = document.documentElement;
  const atEnd = down ? scrollY + innerHeight >= page.scrollHeight - 2 : scrollY <= 1;
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || !atEnd) return;
  lastMove = now;
  show(current + (down ? 1 : -1), 'replace');
}, { passive: true });

let touch;
addEventListener('touchstart', (event) => {
  touch = event.touches.length === 1 && !owner.contains(event.target) ? event.touches[0] : null;
}, { passive: true });
addEventListener('touchend', (event) => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(current + (dx < 0 ? 1 : -1), 'replace');
}, { passive: true });

addEventListener('popstate', fromAddress);
fromAddress();
