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
  // the world picked above, lit on the strip below (the Moon shares Earth's place there)
  const homeOf = (n) => (n === 'Moon' ? 'Earth' : n);
  const calcOf = (n) => WORLDS.findIndex((w) => homeOf(w.n) === n);   // the way back: Earth on the strip = the Moon's delay above
  let picked = '';
  const pick = (i) => {
    const w = WORLDS[i], [lo, hi] = range(w);
    for (const b of seg.children) b.setAttribute('aria-pressed', String(+b.dataset.i === i));
    picked = homeOf(w.n); mark();
    $('oneWay').textContent = `${fmt(lo)} – ${fmt(hi)}`;
    $('round').textContent = `${fmt(2 * lo)} – ${fmt(2 * hi)}`;
    $('calcNote').textContent = w.s ? 'Range from the Moon’s closest to its farthest point.' : 'Range from the closest to the farthest point of average orbits.';
  };
  seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { pick(+b.dataset.i); glideTo(homeOf(WORLDS[+b.dataset.i].n)); } });

  // Light from the Sun to each planet, drawn to scale in time. The light runs Sun -> Neptune on a loop until the visitor drags it or picks a world
  const PLANETS = [
    { n: 'Mercury', a: 0.387 }, { n: 'Venus', a: 0.723 }, { n: 'Earth', a: 1 }, { n: 'Mars', a: 1.524 },
    { n: 'Ceres', a: 2.77 }, { n: 'Jupiter', a: 5.203 }, { n: 'Saturn', a: 9.537 }, { n: 'Uranus', a: 19.19 }, { n: 'Neptune', a: 30.07 },
  ];
  const svg = $('strip'), MAX = 4.5 * 3600;
  let geo = null;
  const draw = () => {
    const W = svg.clientWidth, narrow = W < 640;
    let h = '';
    if (narrow) {
      // phones: one row per world, bar length = light time
      const ROWS = PLANETS, L = 78, R = W - 70, x = (s) => L + (R - L) * s / MAX, H = 26;
      svg.style.height = (ROWS.length * H + 44) + 'px';
      ROWS.forEach((p, i) => {
        const y = 14 + i * H, s = p.a * AU_S;
        h += `<rect class="hit" data-n="${p.n}" x="0" y="${y - H / 2}" width="${W}" height="${H}"/><text class="w" data-n="${p.n}" x="0" y="${y + 5}">${p.n}</text><line class="axis" x1="${L}" y1="${y}" x2="${x(s)}" y2="${y}"/><circle class="orbit" data-n="${p.n}" cx="${x(s)}" cy="${y}" r="4"/><text class="t" data-n="${p.n}" x="${x(s) + 8}" y="${y + 4}">${fmt(s)}</text>`;
      });
      const yb = 14 + ROWS.length * H;
      for (let k = 0; k <= 4; k++) h += `<text class="t" x="${x(k * 3600)}" y="${yb + 16}" text-anchor="middle">${k} h</text>`;
      h += `<line class="beam" id="beam" x1="${L}" y1="2" x2="${L}" y2="${yb - 8}"/><circle class="front" id="front" cx="${L}" cy="${yb - 8}" r="8"/>`;
      svg.innerHTML = h;
      geo = { x, L, R, v: true, Y: -99 }; mark(); showLight();
      return;
    }
    svg.style.height = '';
    const L = 14, R = W - 14, Y = 112;
    const x = (s) => L + (R - L) * s / MAX;
    h += `<line class="axis" x1="${L}" y1="${Y}" x2="${R}" y2="${Y}"/>`;
    for (let k = 0; k <= 4; k++) h += `<line class="tick" x1="${x(k * 3600)}" y1="${Y + 6}" x2="${x(k * 3600)}" y2="${Y + 14}"/><text class="t" x="${x(k * 3600)}" y="${Y + 30}" text-anchor="${k ? 'middle' : 'start'}">${k ? k + ' h' : '0'}</text>`;
    h += `<line class="beam" id="beam" x1="${L}" y1="${Y}" x2="${L}" y2="${Y}"/>`;
    h += `<circle class="sun" cx="${L}" cy="${Y}" r="9"/>`;
    for (const p of PLANETS) {
      const s = p.a * AU_S, px = x(s), end = p.n === 'Neptune' ? 'end' : 'middle';
      h += `<circle class="orbit" data-n="${p.n}" cx="${px}" cy="${Y}" r="${p.a > 2 ? (p.a > 4 ? 5 : 4) : 3}"/>`;
      if (p.a > 2) h += `<rect class="hit" data-n="${p.n}" x="${end === 'end' ? px - 74 : px - 37}" y="${Y - 52}" width="${end === 'end' ? 90 : 74}" height="66"/><text class="w" data-n="${p.n}" x="${px}" y="${Y - 34}" text-anchor="${end}">${p.n}</text><text class="t" data-n="${p.n}" x="${px}" y="${Y - 16}" text-anchor="${end}">${fmt(s)}</text>`;
    }
    // the four inner planets share 13 minutes: one bracket, one label
    const x0 = x(0.387 * AU_S), x1 = x(1.524 * AU_S);
    h += `<path class="brk" d="M${x0} ${Y - 12} V${Y - 18} H${x1} V${Y - 12} M${(x0 + x1) / 2} ${Y - 18} V${Y - 54}"/>`;
    h += `<text class="w" x="${x0}" y="${Y - 78}">${PLANETS.slice(0, 4).map((p) => `<tspan data-n="${p.n}">${p.n}</tspan>`).join(', ')}</text><text class="t" x="${x0}" y="${Y - 60}">3 to 13 min</text>`;
    h += `<circle class="front" id="front" cx="${L}" cy="${Y}" r="8"/>`;
    svg.innerHTML = h;
    geo = { x, L, R, Y }; mark(); showLight();
  };
  const mark = () => { for (const e of svg.querySelectorAll('[data-n]')) e.classList.toggle('on', e.dataset.n === picked); };

  // The light: sec = how far it has run. It plays by itself (1 second on screen = 30 minutes of light),
  // glides to a world picked above, or follows the pointer and the arrow keys.
  const clock = $('clock'), playBtn = $('play'), END = PLANETS[PLANETS.length - 1].a * AU_S, RATE = 1800, REST = 1.2;
  let sec = 0, playing = !reduce, rest = 0, glide = null, last = 0;
  const showLight = () => {
    if (!geo) return;
    const beam = $('beam'), px = geo.x(sec);
    if (geo.v) beam.setAttribute('x1', px);
    beam.setAttribute('x2', px); $('front').setAttribute('cx', px);
    const here = PLANETS.find((p) => Math.abs(p.a * AU_S - sec) < 1), past = PLANETS.filter((p) => p.a * AU_S <= sec).pop();
    const text = (sec < 1 ? '0 min' : fmt(sec)) + (here ? ` · at ${here.n}` : past ? ` · past ${past.n}` : '');
    const [time, place] = text.split(' · ');
    clock.innerHTML = `Light from the Sun: <span class="num">${time}</span>${place ? ' · ' + place : ''}`;
    svg.setAttribute('aria-valuenow', Math.round(sec / 60)); svg.setAttribute('aria-valuetext', text);
  };
  const setPlaying = (on) => { playing = on; playBtn.setAttribute('aria-label', on ? 'Pause the light' : 'Play the light'); playBtn.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play'); };
  const glideTo = (n) => {
    const to = PLANETS.find((p) => p.n === n).a * AU_S;
    setPlaying(false);
    if (reduce) { sec = to; showLight(); } else glide = { from: sec, to, t: 0 };
  };
  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (glide) {
      glide.t = Math.min(glide.t + dt / 0.7, 1);
      sec = glide.t === 1 ? glide.to : glide.from + (glide.to - glide.from) * (1 - (1 - glide.t) ** 3);
      if (glide.t === 1) glide = null;
      showLight();
    } else if (playing) {
      if (sec >= END) { rest += dt; if (rest > REST) { rest = 0; sec = 0; } } else sec = Math.min(sec + dt * RATE, END);
      showLight();
    }
    requestAnimationFrame(tick);
  };

  // A hand on the light: it stops playing; close to a world it snaps there, and that world is picked above too
  const scrub = (to) => {
    setPlaying(false); glide = null;
    sec = Math.max(0, Math.min(MAX, to)); showLight();
    const here = PLANETS.find((p) => Math.abs(p.a * AU_S - sec) < 1), i = here ? calcOf(here.n) : -1;
    if (i >= 0 && picked !== here.n) pick(i);
  };
  const scrubTo = (clientX) => {
    const px = clientX - svg.getBoundingClientRect().left, near = PLANETS.reduce((a, p) => (Math.abs(geo.x(p.a * AU_S) - px) < Math.abs(geo.x(a.a * AU_S) - px) ? p : a));
    scrub(Math.abs(geo.x(near.a * AU_S) - px) <= 8 ? near.a * AU_S : (px - geo.L) / (geo.R - geo.L) * MAX);
  };
  // A click on a world (its dot, name or time; on phones its whole row) sends the light there; a press that moves drags the light
  const worldAt = (e) => {
    const box = svg.getBoundingClientRect(), px = e.clientX - box.left, off = (p) => Math.abs(geo.x(p.a * AU_S) - px);
    if (Math.abs(e.clientY - box.top - geo.Y) <= 14) { const near = PLANETS.reduce((a, p) => (off(p) < off(a) ? p : a)); if (off(near) <= 14) return near.n; }
    const el = e.target.closest('[data-n]');
    return el ? el.dataset.n : '';
  };
  const hover = (n) => { svg.classList.toggle('over', !!n); for (const el of svg.querySelectorAll('.w[data-n], .w [data-n]')) el.classList.toggle('hov', el.dataset.n === n); };
  let press = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    press = { x: e.clientX, n: worldAt(e), drag: false };
    svg.setPointerCapture(e.pointerId);
    if (!press.n) { press.drag = true; scrubTo(e.clientX); }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!press) { if (e.pointerType === 'mouse') hover(worldAt(e)); return; }
    if (!press.drag && Math.abs(e.clientX - press.x) > 4) { press.drag = true; hover(''); }
    if (press.drag) scrubTo(e.clientX);
  });
  svg.addEventListener('pointerup', () => {
    if (press && !press.drag) { pick(calcOf(press.n)); glideTo(press.n); }
    press = null;
  });
  svg.addEventListener('pointercancel', () => { press = null; });
  svg.addEventListener('pointerleave', () => hover(''));
  svg.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 300, ArrowUp: 300, ArrowLeft: -300, ArrowDown: -300, PageUp: 1800, PageDown: -1800 }[e.key];
    if (step) scrub(sec + step); else if (e.key === 'Home') scrub(0); else if (e.key === 'End') scrub(MAX); else return;
    e.preventDefault();
  });
  playBtn.addEventListener('click', () => { glide = null; if (!playing && sec >= END) sec = 0; setPlaying(!playing); });

  pick(WORLDS.length - 1);
  if (reduce) sec = END;
  setPlaying(playing);
  new ResizeObserver(draw).observe(svg);
  requestAnimationFrame(tick);

  // The small diagrams share one clock: each repeats every `len` seconds, moves only while it is on screen and stops with
  // the page's Pause button; with reduced motion it stands still at second `still`.
  let motion = !reduce;
  const demos = [];
  const demo = (svg, len, draw, still) => {
    const d = { len, draw, t: still, seen: false }; demos.push(d); draw(motion ? d.t = 0 : still);
    new IntersectionObserver((es) => { d.seen = es[es.length - 1].isIntersecting; }).observe(svg);
  };
  {
    let last = 0;
    const loop = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (motion) for (const d of demos) if (d.seen) { d.t = (d.t + dt) % d.len; d.draw(d.t); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // the slow map film at the top: plays by itself, only while on screen; its button stops the diagrams too
  {
    const film = $('loop'), btn = $('motion');
    let seen = false;
    const sync = () => {
      if (motion && seen) film.play().catch(() => {}); else film.pause();
      btn.setAttribute('aria-label', motion ? 'Pause the moving pictures' : 'Play the moving pictures');
      btn.querySelector('use').setAttribute('href', motion ? '#i-pause' : '#i-play');
    };
    btn.addEventListener('click', () => { motion = !motion; sync(); });
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); }).observe(film);
    sync();
  }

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
      S = 88; C = 0;
      osvg.setAttribute('viewBox', '-200 -150 400 300');
      const s = at(t), [sx, sy] = P(s.r, s.nu), e = 2 * Math.PI * t, m = LEAD + 2 * Math.PI * t / 1.881;
      const [ex, ey] = P(RE, e), [mx, my] = P(RM, m), [tx, ty] = P(RE - 0.32, e);
      let path = '', flown = '';
      for (let k = 0; k <= 60; k++) { const q = at(HALF * k / 60), [x, y] = P(q.r, q.nu); path += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); if (HALF * k / 60 <= t) flown += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      flown += `L${sx.toFixed(1)} ${sy.toFixed(1)}`;
      osvg.innerHTML = `<circle class="ring" cx="${C}" cy="${C}" r="${S * RE}"/><circle class="ring" cx="${C}" cy="${C}" r="${S * RM}"/>`
        + `<path class="xfer" d="${path}"/><path class="flown" d="${flown}"/>`
        + `<circle class="sun" cx="${C}" cy="${C}" r="9"/><text x="${C + 13}" y="${C + 5}">Sun</text>`
        + `<circle class="pl" cx="${ex}" cy="${ey}" r="6"/><text x="${tx}" y="${ty + 5}" text-anchor="middle">Earth</text>`
        + `<circle class="pl" cx="${mx}" cy="${my}" r="5"/><text x="${mx + 10}" y="${my - 8}">Mars</text>`
        + `<circle class="ship" cx="${sx}" cy="${sy}" r="5"/>`;
      read.innerHTML = `Day <span class="num">${Math.round(Math.min(t, HALF) * 365.25)}</span> · <span class="num">${s.r.toFixed(2)} AU</span> · <span class="num">${s.v.toFixed(1)} km/s</span>`;
    };
    const RUN = 14, REST = 3;                                          // seconds on screen for the trip, pause at Mars
    demo(osvg, RUN + REST, (sec) => frame(Math.min(sec / RUN, 1) * HALF), RUN / 2);
  }

  // A Colony Starship burning its tank, with the game's numbers: 145 t without fuel, 1,920 t of fuel, exhaust 3.727 km/s.
  // The curve is the rocket equation: the speed still to gain against the fuel left.
  {
    const DRY = 145, FULL = 1920, VE = 3.727, dv = (f) => VE * Math.log((DRY + f) / DRY), TOP = dv(FULL);
    const HULL = 'M51 40 H284 Q288 40 291 43 L318 66 Q321 69 318 72 L291 95 Q288 98 284 98 H51 Q42 98 42 89 V79 L28 91 V47 L42 59 V49 Q42 40 51 40 Z';
    const X0 = 47, TW = 186, PX = 66, PW = 266, PY = 262, PH = 118;     // the tank box, the curve's box
    const gx = (f) => PX + PW * (1 - f / FULL), gy = (v) => PY - PH * v / TOP, fmt = (n) => n.toLocaleString('en-US');
    let curve = ''; for (let k = 0; k <= 60; k++) { const f = FULL * (1 - k / 60); curve += (k ? 'L' : 'M') + gx(f).toFixed(1) + ' ' + gy(dv(f)).toFixed(1); }
    const svgB = $('burn'), read = $('burnRead'); svgB.setAttribute('viewBox', '0 0 360 290');
    svgB.innerHTML = `<path class="flame" id="flame" d=""/><path class="hull" d="${HULL}"/><rect class="fuel" id="fuel" x="${X0}" y="45" height="48"/><rect class="box" x="${X0}" y="45" width="${TW}" height="48" rx="4"/><rect class="box" x="237" y="45" width="47" height="48" rx="4"/>`
      + `<text class="n" id="tankN" x="${X0 + TW / 2}" y="74" text-anchor="middle"></text><text class="n" x="260" y="66" text-anchor="middle">100</text><text class="l" x="260" y="82" text-anchor="middle">people</text>`
      + `<path class="axis" d="M${PX} ${PY - PH} V${PY} H${PX + PW}"/><path class="xfer" d="${curve}"/><path class="flown" id="burnt"/><circle class="ship" id="dot" r="5"/>`
      + `<text class="n" x="${PX - 8}" y="${PY - PH + 5}" text-anchor="end">9.9</text><text class="l" x="${PX - 8}" y="${PY - PH + 21}" text-anchor="end">km/s</text><text class="n" x="${PX - 8}" y="${PY + 4}" text-anchor="end">0</text>`
      + `<text class="l" x="${PX}" y="${PY + 20}">full tank</text><text class="l" x="${PX + PW}" y="${PY + 20}" text-anchor="end">empty</text>`;
    const RUN = 14, HOLD = 2, FILL = 2;
    demo(svgB, RUN + HOLD + FILL, (sec) => {
      const on = sec < RUN, f = on ? FULL * (1 - sec / RUN) : FULL * Math.max(0, (sec - RUN - HOLD) / FILL), v = dv(f), w = on ? 20 + 3 * Math.sin(sec * 9) : 0;
      $('fuel').setAttribute('width', (TW * f / FULL).toFixed(1)); $('tankN').textContent = fmt(Math.round(f / 10) * 10) + ' t';
      $('flame').setAttribute('d', on ? `M27 52 Q${27 - w} 58 ${24 - w} 69 Q${27 - w} 80 27 86 Z` : '');
      let p = ''; for (let k = 0; k <= 60; k++) { const q = FULL + (f - FULL) * k / 60; p += (k ? 'L' : 'M') + gx(q).toFixed(1) + ' ' + gy(dv(q)).toFixed(1); }
      $('burnt').setAttribute('d', p); $('dot').setAttribute('cx', gx(f)); $('dot').setAttribute('cy', gy(v));
      read.innerHTML = `${on ? 'Burning' : f ? 'Refuelling' : 'Empty'} · <span class="num">${v.toFixed(1)} km/s</span> left · ship <span class="num">${fmt(Math.round((DRY + f) / 10) * 10)} t</span>`;
    }, RUN / 2);
  }

  // An order to a ship at Mars and its report, 12 light-minutes each way (Mars at 1.44 AU from Earth)
  {
    const svgL = $('light'), read = $('lightRead'), XA = 52, XB = 308, Y = 128, WAY = 12; svgL.setAttribute('viewBox', '0 0 360 270');
    const icon = (id, x, y, s, c) => `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="0 0 256 256" class="${c}"><use href="#i-${id}"/></svg>`;
    svgL.innerHTML = `<path class="beam" d="M${XA + 34} ${Y} H${XB - 34}"/><circle class="ring" cx="${XA}" cy="${Y}" r="28"/><circle class="ring" cx="${XB}" cy="${Y}" r="28"/>${icon('buildings', XA, Y, 30, 'icon')}<path class="flame" id="lFlame" d=""/><g id="lShip">${icon('rocket', XB, Y, 30, 'icon')}</g>`
      + `<text x="${XA}" y="${Y + 52}" text-anchor="middle">Earth</text><text x="${XB}" y="${Y + 52}" text-anchor="middle">Mars</text><circle class="ball" id="ball" r="7" cy="${Y}"/><text class="l" id="ballT" y="${Y - 18}" text-anchor="middle"></text>`
      + `<text class="n" x="180" y="${Y + 52}" text-anchor="middle">12 light-minutes</text>`;
    const GO = 7, WAIT = 1.5, STEP = 2 * GO + 2 * WAIT;                  // seconds: the order, the engine start, the report, the answer
    demo(svgL, STEP, (sec) => {
      const out = sec < GO, start = !out && sec < GO + WAIT, back = !out && !start && sec < 2 * GO + WAIT, u = out ? sec / GO : back ? (sec - GO - WAIT) / GO : start ? 1 : 0;
      const min = out ? u * WAY : start ? WAY : back ? WAY + u * WAY : 2 * WAY, x = out ? XA + 36 + (XB - XA - 72) * u : XB - 36 - (XB - XA - 72) * u;
      const show = out || back; $('ball').style.opacity = show ? 1 : 0; $('ballT').textContent = out ? 'order' : back ? 'report' : '';
      $('ball').setAttribute('cx', x); $('ballT').setAttribute('x', x);
      $('lFlame').setAttribute('d', out ? '' : `M${XB - 5} ${Y + 14} L${XB} ${Y + 23 + 2 * Math.sin(sec * 9)} L${XB + 5} ${Y + 14} Z`);
      read.innerHTML = `Minute <span class="num">${Math.floor(min)}</span> · ${out ? 'the order is on its way' : start ? 'the ship starts its engines' : back ? 'the report is on its way' : 'you see the engines start'}`;
    }, GO / 2);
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

  // roadmap steps: one panel at a time; without JS every panel shows
  const msBtns = [...document.querySelectorAll('.ms-bar button')];
  const msPanels = document.querySelector('.ms-panels'), msHome = msPanels && msPanels.nextSibling, small = matchMedia('(max-width: 900px)');
  // small screens: the panel opens right under the tapped group, so its text is in view; the tapped button stays where it is
  const place = () => {
    const b = msBtns.find((x) => x.getAttribute('aria-pressed') === 'true');
    if (small.matches && b) b.closest('.ms-grp').after(msPanels);
    else msHome.before(msPanels);
  };
  const pickMs = (id, focus) => {
    const btn = msBtns.find((b) => b.dataset.ms === id), y = btn.getBoundingClientRect().top;
    msBtns.forEach((b) => { const on = b === btn; b.setAttribute('aria-pressed', on); if (on && focus) b.focus({ preventScroll: true }); });
    document.querySelectorAll('.ms').forEach((a) => { a.hidden = a.id !== 'ms-' + id; });
    place();
    return btn.getBoundingClientRect().top - y;
  };
  const pickStay = (id, focus) => { const d = pickMs(id, focus); if (d) scrollBy({ top: d, behavior: 'instant' });
    const hid = msPanels.getBoundingClientRect().top - innerHeight * 0.6;                       // enough of the panel in view to see that it opened
    if (small.matches && hid > 0) scrollBy({ top: hid, behavior: reduce ? 'auto' : 'smooth' }); };
  small.addEventListener('change', place);
  msBtns.forEach((b, i) => {
    b.setAttribute('aria-controls', 'ms-' + b.dataset.ms);
    b.addEventListener('click', () => pickStay(b.dataset.ms));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); pickStay(msBtns[(i + d + msBtns.length) % msBtns.length].dataset.ms, true); }
    });
  });
  if (msBtns.length) pickMs('now');
}
