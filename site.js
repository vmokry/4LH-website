{
  const AU_S = 499.005;                       // seconds light needs for 1 AU
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // seconds -> "1.3 s", "4 min 22 s", "4 h 10 min"
  const fmt = (s) => {
    if (s < 60) return s.toFixed(1) + ' s';
    if (s < 600) { const m = Math.floor(s / 60), r = Math.round(s % 60); return r ? `${m} min ${r} s` : `${m} min`; }
    if (s < 3600) return Math.round(s / 60) + ' min';
    const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
    return m ? `${h} h ${m} min` : `${h} h`;
  };

  // Light delay from Earth: average orbit radius in AU (circles, so closest = |a − 1|, farthest = a + 1)
  const WORLDS = [
    { n: 'Moon', s: [1.21, 1.35] },
    { n: 'Mercury', a: 0.387 }, { n: 'Venus', a: 0.723 }, { n: 'Mars', a: 1.524 }, { n: 'Ceres', a: 2.77 },
    { n: 'Jupiter', a: 5.203 }, { n: 'Saturn', a: 9.537 }, { n: 'Uranus', a: 19.19 }, { n: 'Neptune', a: 30.07 },
  ];
  const range = (w) => w.s || [Math.abs(w.a - 1) * AU_S, (w.a + 1) * AU_S];
  const seg = $('worlds');
  seg.innerHTML = WORLDS.map((w, i) => `<button type="button" data-i="${i}" aria-pressed="false">${w.n}</button>`).join('');
  const pick = (i) => {
    const w = WORLDS[i], [lo, hi] = range(w);
    for (const b of seg.children) b.setAttribute('aria-pressed', String(+b.dataset.i === i));
    $('oneWay').textContent = `${fmt(lo)} – ${fmt(hi)}`;
    $('round').textContent = `${fmt(2 * lo)} – ${fmt(2 * hi)}`;
    $('calcNote').textContent = w.s ? 'Range from the Moon’s closest to its farthest point.' : 'Range from the closest to the farthest point of average orbits.';
  };
  seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  pick(WORLDS.length - 1);

  // Light from the Sun to each planet, drawn to scale in time; a pulse runs Sun -> Neptune on a loop
  const PLANETS = [
    { n: 'Mercury', a: 0.387 }, { n: 'Venus', a: 0.723 }, { n: 'Earth', a: 1 }, { n: 'Mars', a: 1.524 },
    { n: 'Jupiter', a: 5.203 }, { n: 'Saturn', a: 9.537 }, { n: 'Uranus', a: 19.19 }, { n: 'Neptune', a: 30.07 },
  ];
  const svg = $('strip'), NS = 'http://www.w3.org/2000/svg', MAX = 4.5 * 3600;
  let geo = null;
  const draw = () => {
    const W = svg.clientWidth, narrow = W < 640;
    let h = '';
    if (narrow) {
      // phones: one row per world, bar length = light time
      const ROWS = [PLANETS[3], ...PLANETS.slice(4)], L = 78, R = W - 70, x = (s) => L + (R - L) * s / MAX, H = 26;
      svg.style.height = (ROWS.length * H + 30) + 'px';
      ROWS.forEach((p, i) => {
        const y = 14 + i * H, s = p.a * AU_S;
        h += `<text class="w" x="0" y="${y + 5}">${p.n}</text><line class="axis" x1="${L}" y1="${y}" x2="${x(s)}" y2="${y}"/><circle class="orbit" cx="${x(s)}" cy="${y}" r="4"/><text class="t" x="${x(s) + 8}" y="${y + 4}">${fmt(s)}</text>`;
      });
      const yb = 14 + ROWS.length * H;
      for (let k = 0; k <= 4; k++) h += `<text class="t" x="${x(k * 3600)}" y="${yb}" text-anchor="middle">${k} h</text>`;
      h += `<line class="beam" id="beam" x1="${L}" y1="2" x2="${L}" y2="${yb - 14}"/>`;
      svg.innerHTML = h;
      geo = { x, v: true };
      return;
    }
    svg.style.height = '';
    const L = 14, R = W - 14, Y = 92;
    const x = (s) => L + (R - L) * s / MAX;
    h += `<line class="axis" x1="${L}" y1="${Y}" x2="${R}" y2="${Y}"/>`;
    for (let k = 0; k <= 4; k++) h += `<line class="tick" x1="${x(k * 3600)}" y1="${Y + 6}" x2="${x(k * 3600)}" y2="${Y + 14}"/><text class="t" x="${x(k * 3600)}" y="${Y + 30}" text-anchor="${k ? 'middle' : 'start'}">${k ? k + ' h' : '0'}</text>`;
    h += `<line class="beam" id="beam" x1="${L}" y1="${Y}" x2="${L}" y2="${Y}"/>`;
    h += `<circle class="sun" cx="${L}" cy="${Y}" r="9"/>`;
    for (const p of PLANETS) {
      const s = p.a * AU_S, px = x(s), end = p.n === 'Neptune' ? 'end' : 'middle';
      h += `<circle class="orbit" cx="${px}" cy="${Y}" r="${p.a > 4 ? 5 : 3}"/>`;
      if (p.a > 4) h += `<text class="w" x="${px}" y="${Y - 34}" text-anchor="${end}">${p.n}</text><text class="t" x="${px}" y="${Y - 16}" text-anchor="${end}">${fmt(s)}</text>`;
    }
    // the four inner planets share 13 minutes: one bracket, one label
    const x0 = x(0.387 * AU_S), x1 = x(1.524 * AU_S);
    h += `<path class="brk" d="M${x0} ${Y - 12} V${Y - 18} H${x1} V${Y - 12}"/>`;
    h += `<text class="w" x="${x0}" y="${Y - 58}">Mercury, Venus, Earth, Mars</text><text class="t" x="${x0}" y="${Y - 40}">3 to 13 min</text>`;
    h += `<circle class="front" id="front" cx="${L}" cy="${Y}" r="5" opacity="0"/>`;
    svg.innerHTML = h;
    geo = { x, Y };
  };
  const ro = new ResizeObserver(draw);
  ro.observe(svg);

  // the pulse: 1 second on screen = 30 minutes of light
  const clock = $('clock'), LOOP = 9.6;
  const tick = (now) => {
    if (geo) {
      const t = (now / 1000) % LOOP, s = Math.min(t / LOOP * MAX * 1.02, 4.17 * 3600);
      const beam = $('beam'), front = $('front');
      if (beam) {
        const px = geo.x(s);
        if (geo.v) { beam.setAttribute('x1', px); beam.setAttribute('x2', px); }
        else { beam.setAttribute('x2', px); front.setAttribute('cx', px); front.setAttribute('opacity', 1); }
        const past = PLANETS.filter((p) => p.a * AU_S <= s).pop();
        clock.textContent = `Light from the Sun: ${fmt(Math.max(s, 1))}` + (past ? ` · past ${past.n}` : '');
      }
    }
    requestAnimationFrame(tick);
  };
  if (reduce) clock.textContent = 'Light from the Sun: Earth 8 min 19 s, Neptune 4 h 10 min';
  else requestAnimationFrame(tick);

  // Earth -> Mars on the cheapest transfer (Hohmann). Kepler's equation gives the ship's true speed
  // along the ellipse; Earth and Mars move at their real rates. Units: AU and years, GM of the Sun = 4π².
  {
    const osvg = $('orbit'), read = $('orbitRead');
    const RE = 1, RM = 1.524, A = (RE + RM) / 2, E = (RM - RE) / (RM + RE), HALF = 0.5 * A ** 1.5;   // years
    const LEAD = Math.PI - 2 * Math.PI * HALF / 1.881;                 // Mars ahead of Earth at launch (44°)
    const GM = 4 * Math.PI ** 2, KMS = 4.7405;                         // AU/yr -> km/s
    const at = (t) => {                                                 // ship position t years after launch
      const M = Math.PI * Math.min(t / HALF, 1);
      let Ea = M; for (let k = 0; k < 8; k++) Ea -= (Ea - E * Math.sin(Ea) - M) / (1 - E * Math.cos(Ea));
      const r = A * (1 - E * Math.cos(Ea)), nu = 2 * Math.atan2(Math.sqrt(1 + E) * Math.sin(Ea / 2), Math.sqrt(1 - E) * Math.cos(Ea / 2));
      return { r, nu, v: Math.sqrt(GM * (2 / r - 1 / A)) * KMS };
    };
    let S = 0, C = 0;
    const P = (r, a) => [C + S * r * Math.cos(a), C - S * r * Math.sin(a)];
    const frame = (t) => {
      const W = osvg.clientWidth || 400; S = W / 2 / 1.66; C = W / 2;
      osvg.setAttribute('viewBox', `0 0 ${W} ${W}`);
      const s = at(t), [sx, sy] = P(s.r, s.nu), e = 2 * Math.PI * t, m = LEAD + 2 * Math.PI * t / 1.881;
      const [ex, ey] = P(RE, e), [mx, my] = P(RM, m);
      let path = '', flown = '';
      for (let k = 0; k <= 60; k++) { const q = at(HALF * k / 60), [x, y] = P(q.r, q.nu); path += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); if (HALF * k / 60 <= t) flown += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      flown += `L${sx.toFixed(1)} ${sy.toFixed(1)}`;
      osvg.innerHTML = `<circle class="ring" cx="${C}" cy="${C}" r="${S * RE}"/><circle class="ring" cx="${C}" cy="${C}" r="${S * RM}"/>`
        + `<path class="xfer" d="${path}"/><path class="flown" d="${flown}"/>`
        + `<circle class="sun" cx="${C}" cy="${C}" r="9"/><text x="${C + 13}" y="${C + 5}">Sun</text>`
        + `<circle class="pl" cx="${ex}" cy="${ey}" r="6"/><text x="${ex + 10}" y="${ey - 8}">Earth</text>`
        + `<circle class="pl" cx="${mx}" cy="${my}" r="5"/><text x="${mx + 10}" y="${my - 8}">Mars</text>`
        + `<circle class="ship" cx="${sx}" cy="${sy}" r="5"/>`;
      read.textContent = `Day ${Math.round(Math.min(t, HALF) * 365.25)} · ${s.r.toFixed(2)} AU from the Sun · ${s.v.toFixed(1)} km/s`;
    };
    const RUN = 7, REST = 1.6;                                          // seconds on screen for the trip, pause at Mars
    if (reduce) frame(HALF / 2);
    else {
      const loop = (now) => { const u = (now / 1000) % (RUN + REST); frame(Math.min(u / RUN, 1) * HALF); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  // gallery: Previous / Next buttons and arrow keys scroll the native scroller
  const gal = $('gallery'), items = [...gal.children];
  const current = () => { const l = gal.scrollLeft; let best = 0; items.forEach((it, i) => { if (Math.abs(it.offsetLeft - gal.offsetLeft - l) < Math.abs(items[best].offsetLeft - gal.offsetLeft - l)) best = i; }); return best; };
  const go = (d) => { const i = Math.max(0, Math.min(items.length - 1, current() + d)); gal.scrollTo({ left: items[i].offsetLeft - gal.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));
  gal.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } });

  // lightbox over every screenshot on the page
  const shots = [...document.querySelectorAll('.zoom')].map((b) => ({ src: b.querySelector('img').getAttribute('src'), alt: b.querySelector('img').alt, cap: b.closest('figure').querySelector('figcaption').textContent }));
  const box = $('box'), img = $('boxImg'), cap = $('boxCap');
  let at = 0;
  const show = (i) => { at = (i + shots.length) % shots.length; img.src = shots[at].src; img.alt = shots[at].alt; cap.textContent = shots[at].cap; };
  document.querySelectorAll('.zoom').forEach((b) => b.addEventListener('click', () => { show(+b.dataset.shot); if (box.showModal) box.showModal(); }));
  $('boxPrev').addEventListener('click', () => show(at - 1));
  $('boxNext').addEventListener('click', () => show(at + 1));
  $('boxClose').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });

  // milestones: one panel at a time; without JS every panel shows
  const msBtns = [...document.querySelectorAll('.ms-bar button')];
  const pickMs = (id, focus) => {
    msBtns.forEach((b) => { const on = b.dataset.ms === id; b.setAttribute('aria-pressed', on); if (on && focus) b.focus(); });
    document.querySelectorAll('.ms').forEach((a) => { a.hidden = a.id !== 'ms-' + id; });
  };
  msBtns.forEach((b, i) => {
    b.setAttribute('aria-controls', 'ms-' + b.dataset.ms);
    b.addEventListener('click', () => pickMs(b.dataset.ms));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); pickMs(msBtns[(i + d + msBtns.length) % msBtns.length].dataset.ms, true); }
    });
  });
  if (msBtns.length) pickMs('m17');
}
