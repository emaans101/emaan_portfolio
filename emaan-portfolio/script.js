// Emaan Fatima portfolio. Plain JavaScript, no libraries.
// The page is complete without this file; everything here adds to it.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Runs draw(time) every frame, but only while the element is on screen.
function whileVisible(element, draw) {
  let frame = 0;
  const loop = (time) => { draw(time); frame = requestAnimationFrame(loop); };
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  }).observe(element);
}

/* ---------- Navigation ---------- */
{
  const bar = $('#topbar'), nav = $('#navlinks'), menu = $('#menu'), pill = $('.nav-pill');
  const label = $('span', menu), use = $('use', menu);

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    label.textContent = open ? 'Close' : 'Menu';
    use.setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (!bar.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  const stops = $$('a', nav).map((link) => ({ link, section: $(link.hash) }));
  let active, queued = false;

  const movePill = (link) => {
    const cta = link.classList.contains('nav-cta');
    pill.style.opacity = cta ? 0 : 1;
    pill.style.setProperty('--x', link.offsetLeft + 'px');
    pill.style.setProperty('--w', link.offsetWidth + 'px');
  };
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.classList.toggle('scrolled', scrollY > 24);
    document.documentElement.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0);
    let now = stops[0];
    for (const stop of stops) if (stop.section.getBoundingClientRect().top <= innerHeight * 0.35) now = stop;
    if (scrollY >= max - 4) now = stops.at(-1);
    if (now === active) return;
    active?.link.removeAttribute('aria-current');
    active = now;
    active.link.setAttribute('aria-current', 'location');
    movePill(active.link);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { queue(); if (active) movePill(active.link); });
  for (const { link } of stops) {
    link.addEventListener('mouseenter', () => movePill(link));
    link.addEventListener('mouseleave', () => movePill(active.link));
  }
  $$('[aria-current]', nav).forEach((a) => a.removeAttribute('aria-current'));
  update();
  document.fonts?.ready.then(() => movePill(active.link));
}

/* ---------- Arrivals: photographs and line drawings open once ---------- */
{
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rv, .route, .match').forEach((el) => seen.observe(el));
}

/* ---------- Hero headline: letters widen near the pointer ---------- */
{
  const title = $('.kinetic');
  for (const line of $$('span', title)) {
    line.replaceChildren(...[...line.textContent].map((char) => {
      if (char === ' ') return document.createTextNode(' ');
      const letter = document.createElement('i');
      letter.textContent = char;
      return letter;
    }));
  }
  const letters = $$('i', title);
  if (!calm) {
    const width = letters.map(() => 100);
    let centres = [], pointer = null, began;
    const measure = () => { centres = letters.map((l) => { const r = l.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2 + scrollY]; }); };
    addEventListener('resize', () => { centres = []; });
    if (mouse) {
      $('.hero').addEventListener('pointermove', (e) => { pointer = [e.clientX, e.clientY + scrollY]; });
      $('.hero').addEventListener('pointerleave', () => { pointer = null; });
    }
    whileVisible(title, (time) => {
      began ??= time;
      if (!centres.length) measure();
      const sweep = (time - began - 300) / 1500; // one wave when the page opens
      letters.forEach((letter, i) => {
        let goal = 100;
        if (sweep < 1.3) goal = 100 + 25 * Math.exp(-(((i % 9) / 9 - sweep) ** 2) * 40);
        else if (pointer) goal = 97 + 28 * Math.exp(-((centres[i][0] - pointer[0]) ** 2 + (centres[i][1] - pointer[1]) ** 2) / 14000);
        const next = width[i] + (goal - width[i]) * 0.14;
        if (Math.abs(next - width[i]) < 0.02) return;
        width[i] = next;
        letter.style.setProperty('--s', next.toFixed(1) + '%');
      });
    });
  }
}

/* ---------- Hero orbit: interests pass behind and in front of the portrait ---------- */
if (!calm) {
  const orbit = $('.orbit');
  const rings = [{ rx: 42, ry: 11, cy: 66.7, tilt: -9 }, { rx: 39, ry: 17.3, cy: 68, tilt: 15 }];
  const moons = $$('.satellites li').map((el) => ({ el, ring: rings[el.dataset.ring], at: +el.dataset.at }));
  let last = 0, turn = 0, speed = 1, held = false;
  orbit.addEventListener('pointerenter', () => { held = true; });
  orbit.addEventListener('pointerleave', () => { held = false; });
  whileVisible(orbit, (time) => {
    const passed = Math.min(50, time - last); last = time;
    speed += ((held ? 0 : 1) - speed) * 0.05;
    turn += passed * speed / 46000;
    for (const { el, ring, at } of moons) {
      const a = (at + turn) * Math.PI * 2, t = ring.tilt * Math.PI / 180;
      const x = Math.cos(a) * ring.rx, y = Math.sin(a) * ring.ry, near = (Math.sin(a) + 1) / 2;
      el.style.setProperty('--px', 50 + x * Math.cos(t) - y * Math.sin(t) + '%');
      el.style.setProperty('--py', ring.cy + x * Math.sin(t) + y * Math.cos(t) + '%');
      el.style.setProperty('--k', 0.82 + near * 0.18);
      el.style.zIndex = near > 0.5 ? 5 : 2;
    }
  });
}

/* ---------- Hero motes and the soft light that follows a mouse ---------- */
if (!calm) {
  const canvas = $('.motes'), ctx = canvas.getContext('2d');
  let motes = [];
  const size = () => {
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = canvas.clientWidth * ratio; canvas.height = canvas.clientHeight * ratio;
    motes = Array.from({ length: Math.min(60, canvas.clientWidth / 22) }, () => ({ x: Math.random(), y: Math.random(), r: (0.5 + Math.random() * 1.3) * ratio, p: Math.random() * 6 }));
  };
  size();
  addEventListener('resize', size);
  whileVisible(canvas, (time) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#d9c3ff';
    for (const m of motes) {
      const y = (m.y - time / 90000 * m.r + 1000) % 1;
      ctx.globalAlpha = 0.22 + 0.2 * Math.sin(time / 1400 + m.p);
      ctx.beginPath(); ctx.arc(m.x * canvas.width, y * canvas.height, m.r, 0, 7); ctx.fill();
    }
  });

  if (mouse) {
    const spot = document.createElement('div');
    spot.className = 'spot';
    spot.hidden = true;
    document.body.append(spot);
    addEventListener('pointermove', (e) => { spot.hidden = false; spot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, { passive: true });
  }
}

/* ---------- Wins: the playhead runs once along the ruler to today ---------- */
if (!calm && matchMedia('(min-width: 1101px)').matches) {
  const track = $('.track'), wins = $$('.track li'), today = 98.1;
  const place = (x) => {
    track.style.setProperty('--play', x.toFixed(2));
    for (const win of wins) win.classList.toggle('ahead', parseFloat(win.style.getPropertyValue('--x')) > x);
  };
  new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    let start;
    const run = (time) => {
      start ??= time;
      const t = Math.min(1, (time - start) / 2600);
      place(today * (1 - (1 - t) ** 2.4));
      if (t < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }, { threshold: 0.3 }).observe(track);
}

/* ---------- The creed stretches as it crosses the screen ---------- */
if (!calm) {
  const creed = $('.creed p');
  whileVisible(creed, () => {
    const r = creed.getBoundingClientRect();
    const through = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75)));
    creed.style.setProperty('--wide', (76 + 34 * through).toFixed(1) + '%');
  });
}

/* ---------- The bench: a two-link arm, solved with inverse kinematics ---------- */
{
  const stage = $('#stage'), buttons = $$('.parts button'), infos = $$('.part-info p'), all = $('#assemble');
  const icons = ['chip', 'wheel', 'search', 'bulb', 'flag', 'mic'];
  const SHOULDER = { x: 450, y: 350 }, UPPER = 205, FORE = 200, HAND = 62, REST = { x: 500, y: 190 };
  const home = icons.map((_, i) => ({ x: 70 + (i % 3) * 88, y: i < 3 ? 300 : 434 }));
  const tray = icons.map((_, i) => ({ x: 664 + (i % 3) * 74, y: 428 - Math.floor(i / 3) * 66 }));

  stage.innerHTML = `
    <path class="ln soft" d="M20 466H880M26 332H290M50 332v134M268 332v134"/>
    <path class="ln" d="M616 400v66H860v-66"/>
    <text x="868" y="508" text-anchor="end">my toolkit</text>
    <text x="96" y="508">my interests</text>
    ${icons.map((icon, i) => `<g class="part" data-part="${i}"><rect x="-29" y="-29" width="58" height="58" rx="15"/><svg x="-17" y="-17" width="34" height="34"><use href="#i-${icon}"/></svg></g>`).join('')}
    <path class="link" d="M405 466v-34q0-22 22-22h46q22 0 22 22v34z"/><path class="ln" d="M450 410V350"/>
    <g data-arm="upper"><path class="link" d="M0-19H${UPPER}a19 19 0 0 1 0 38H0a19 19 0 0 1 0-38z"/></g>
    <g data-arm="fore"><path class="link" d="M0-14H${FORE}a14 14 0 0 1 0 28H0a14 14 0 0 1 0-28z"/></g>
    <circle class="joint" r="21" cx="450" cy="350"/><circle class="hub" r="6" cx="450" cy="350"/>
    <g data-arm="elbow"><circle class="joint" r="17"/><circle class="hub" r="5"/></g>
    <g data-arm="hand"><circle class="joint" r="13"/><path class="ln" d="M0 13V24"/><path class="ln" data-jaw="-1" d="M0 24H-1V24"/><path class="ln" data-jaw="1" d="M0 24H1V24"/></g>`;

  const arm = Object.fromEntries($$('[data-arm]', stage).map((g) => [g.dataset.arm, g]));
  const jaws = $$('[data-jaw]', stage), tokens = $$('.part', stage);
  const parts = home.map((p) => ({ ...p, done: false }));
  const hand = { ...REST, open: 1 };
  let carrying = null, busy = false, queue = [], follow = null;

  function pose() {
    const wx = hand.x - SHOULDER.x, wy = hand.y - SHOULDER.y;
    const reach = Math.min(UPPER + FORE - 1, Math.max(20, Math.hypot(wx, wy)));
    const lift = Math.acos((UPPER ** 2 + reach ** 2 - FORE ** 2) / (2 * UPPER * reach));
    const a = Math.atan2(wy, wx) + (wx < 0 ? lift : -lift); // elbow always points up
    const ex = SHOULDER.x + Math.cos(a) * UPPER, ey = SHOULDER.y + Math.sin(a) * UPPER;
    const b = Math.atan2(hand.y - ey, hand.x - ex), deg = 180 / Math.PI;
    arm.upper.setAttribute('transform', `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${a * deg})`);
    arm.elbow.setAttribute('transform', `translate(${ex} ${ey})`);
    arm.fore.setAttribute('transform', `translate(${ex} ${ey}) rotate(${b * deg})`);
    arm.hand.setAttribute('transform', `translate(${hand.x} ${hand.y})`);
    const w = 31 + hand.open * 13;
    jaws.forEach((jaw) => { const s = jaw.dataset.jaw; jaw.setAttribute('d', `M0 24H${s * w}V56l${-s * 5} 8`); });
    if (carrying) { carrying.x = hand.x; carrying.y = hand.y + HAND; }
    tokens.forEach((t, i) => { t.setAttribute('transform', `translate(${parts[i].x} ${parts[i].y})`); t.classList.toggle('done', parts[i].done); });
  }

  // Glide the hand to a point, arcing over the base when it has to cross sides.
  const glide = (to, ms) => new Promise((done) => {
    if (calm) { Object.assign(hand, to); pose(); return done(); }
    const from = { ...hand }, crossing = Math.abs((to.x ?? from.x) - from.x) > 200;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms)), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      for (const key in to) hand[key] = from[key] + (to[key] - from[key]) * e;
      if (crossing) hand.y -= Math.sin(e * Math.PI) * 50;
      pose();
      if (t < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });

  function show(i) {
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    infos.forEach((p, n) => p.classList.toggle('on', n === i));
  }

  async function run() {
    if (busy) return;
    busy = true;
    while (queue.length) {
      const i = queue.shift(), part = parts[i];
      show(i);
      if (part.done) continue;
      const slot = tray[parts.filter((p) => p.done).length];
      await glide({ x: part.x, y: part.y - HAND - 60, open: 1 }, 700);
      await glide({ y: part.y - HAND }, 300);
      await glide({ open: 0 }, 160);
      carrying = part;
      await glide({ y: part.y - HAND - 70 }, 280);
      await glide({ x: slot.x, y: slot.y - HAND - 70 }, 850);
      await glide({ y: slot.y - HAND }, 300);
      carrying = null; part.done = true;
      await glide({ open: 1 }, 140);
      await glide({ y: slot.y - HAND - 70 }, 240);
    }
    await glide({ ...REST, open: 1 }, 600);
    busy = false;
    all.textContent = parts.every((p) => p.done) ? 'Unpack and start again' : 'Pack all six';
    if (queue.length) run();
  }
  const fetchPart = (i) => { if (!queue.includes(i)) queue.push(i); if (!busy) show(i); run(); };

  buttons.forEach((b, i) => b.addEventListener('click', () => fetchPart(i)));
  tokens.forEach((t, i) => t.addEventListener('click', () => fetchPart(i)));
  all.addEventListener('click', () => {
    if (busy && queue.length) return;
    if (parts.every((p) => p.done)) {
      if (busy) return;
      parts.forEach((p, i) => Object.assign(p, home[i], { done: false }));
      all.textContent = 'Pack all six';
      pose();
      return;
    }
    parts.forEach((p, i) => { if (!p.done && !queue.includes(i) && p !== carrying) queue.push(i); });
    run();
  });

  show(0);
  pose();

  if (!calm) {
    // Fetch one part unprompted, the first time the bench is properly in view.
    const once = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      once.disconnect();
      if (!parts.some((p) => p.done) && !busy) fetchPart(0);
    }, { threshold: 0.6 });
    once.observe(stage);
  }
  if (!calm && mouse) {
    // When idle, the hand is curious about the pointer.
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      follow = { x: (e.clientX - r.left) / r.width * 900, y: (e.clientY - r.top) / r.height * 436 + 84 - HAND - 26 };
    });
    stage.addEventListener('pointerleave', () => { follow = null; });
    whileVisible(stage, () => {
      if (busy) return;
      const goal = follow ?? REST;
      let { x, y } = goal;
      const dx = x - SHOULDER.x, dy = Math.min(y, 372) - SHOULDER.y, d = Math.hypot(dx, dy) || 1, k = Math.min(395, Math.max(110, d)) / d;
      x = SHOULDER.x + dx * k; y = SHOULDER.y + dy * k;
      if (Math.abs(x - hand.x) + Math.abs(y - hand.y) < 0.4) return;
      hand.x += (x - hand.x) * 0.07; hand.y += (y - hand.y) * 0.07;
      pose();
    });
  }
}

/* ---------- Milestones: one stage, the photograph follows the list ---------- */
{
  const rows = $$('.win-list li'), stage = $('.win-stage');
  const shots = rows.map((row) => {
    const copy = $('.ph', row).cloneNode(true);
    if (copy.matches('button')) copy.tabIndex = -1; // the original in the list stays keyboard accessible
    const img = $('img', copy);
    if (img) { img.alt = ''; if (!copy.matches('.logo')) copy.style.maxWidth = img.getAttribute('width') + 'px'; } // never enlarged
    stage.append(copy);
    return copy;
  });
  const pick = (i) => {
    rows.forEach((row, n) => row.classList.toggle('on', n === i));
    shots.forEach((shot, n) => shot.classList.toggle('on', n === i));
  };
  rows.forEach((row, i) => {
    row.addEventListener('mouseenter', () => pick(i));
    row.addEventListener('focusin', () => pick(i));
    row.addEventListener('click', () => pick(i));
  });
  pick(0);
}

/* ---------- Events reel ---------- */
{
  const reel = $('#reel');
  $$('[data-reel]').forEach((b) => b.addEventListener('click', () => {
    reel.scrollBy({ left: b.dataset.reel * reel.clientWidth * 0.75, behavior: calm ? 'auto' : 'smooth' });
  }));
}

/* ---------- Gallery ---------- */
const photo = (id) => GALLERY.find((x) => x.id === id);
const path = (id) => `assets/${id}.webp`;
const shown = { category: 'All', limit: 14 };
const inFilter = () => GALLERY.filter((x) => shown.category === 'All' || x.category === shown.category);
{
  const grid = $('#gallery-grid'), filters = $('#filters'), more = $('#more'), status = $('#gallery-status');
  const ROW = 4; // matches grid-auto-rows in style.css

  // Each photograph keeps its own shape: it spans as many 4px rows as it needs.
  const fit = () => {
    const spans = [...grid.children].map((card) => Math.ceil(card.getBoundingClientRect().height / ROW));
    [...grid.children].forEach((card, i) => { card.style.gridRowEnd = `span ${spans[i]}`; });
  };

  const render = (from = 0) => {
    const list = inFilter();
    if (!from) grid.replaceChildren();
    list.slice(from, shown.limit).forEach((x, i) => {
      const card = document.createElement('button');
      card.className = 'shot';
      card.dataset.id = x.id;
      card.style.animationDelay = Math.min(i * 35, 350) + 'ms';
      if (x.width >= 1200 && x.width / x.height > 1.7) card.classList.add('wide');
      const frame = document.createElement('span');
      frame.className = 'ph';
      const img = Object.assign(new Image(x.width, x.height), { loading: 'lazy', src: path(x.id), alt: '' });
      const cap = document.createElement('span');
      cap.className = 'cap';
      cap.textContent = x.caption;
      frame.append(img);
      card.append(frame, cap);
      grid.append(card);
    });
    more.hidden = shown.limit >= list.length;
    status.textContent = `Showing ${Math.min(shown.limit, list.length)} of ${list.length} photographs`;
    fit();
  };

  for (const name of ['All', 'Robotics', 'Achievements', 'Leadership', 'Projects', 'Events', 'Certificates']) {
    const button = document.createElement('button');
    const count = document.createElement('span');
    count.textContent = name === 'All' ? GALLERY.length : GALLERY.filter((x) => x.category === name).length;
    button.append(name, count);
    button.setAttribute('aria-pressed', name === 'All');
    button.addEventListener('click', () => {
      shown.category = name;
      shown.limit = 14;
      $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', b === button));
      render();
    });
    filters.append(button);
  }
  more.addEventListener('click', () => {
    const from = shown.limit;
    shown.limit = Infinity;
    render(from);
    grid.children[from]?.focus({ preventScroll: true });
  });
  let width = 0;
  new ResizeObserver(() => { if (grid.clientWidth !== width) { width = grid.clientWidth; fit(); } }).observe(grid);
  document.fonts?.ready.then(fit);
  render();
}

/* ---------- Photo viewer ---------- */
{
  const box = $('#lightbox'), img = $('#light-img'), caption = $('#light-caption'), count = $('#light-count');
  const prev = $('.prev', box), next = $('.next', box);
  let list = [], at = 0, opener, touchX = null;

  const view = () => {
    const x = list[at];
    img.src = path(x.id);
    img.width = x.width; img.height = x.height;
    img.alt = x.caption;
    // Never blow a small file up past its own size.
    img.style.maxWidth = `min(100%, ${x.width}px)`;
    caption.textContent = x.caption;
    count.textContent = list.length > 1 ? `${at + 1} of ${list.length}` : '';
    prev.hidden = next.hidden = list.length < 2;
    for (const n of [at + 1, at - 1]) if (list.length > 1) new Image().src = path(list[(n + list.length) % list.length].id);
  };
  const step = (by) => { if (list.length > 1) { at = (at + by + list.length) % list.length; view(); } };

  document.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-id]');
    if (!button) return;
    const id = button.dataset.id;
    // From the gallery: the current filter. From a project or role: only that group.
    list = button.closest('#gallery-grid') ? inFilter() : (GROUPS[button.dataset.group] ?? [id]).map(photo).filter(Boolean);
    at = list.findIndex((x) => x.id === id);
    if (at < 0) return;
    opener = button;
    view();
    box.showModal();
  });
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  $('.close', box).addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  box.addEventListener('touchstart', (e) => { touchX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const moved = e.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
    touchX = null;
  });
  box.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
