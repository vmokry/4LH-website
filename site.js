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

  {
    // Why Four Light-Hours: an order leaves Earth for every world at once. One row per world, one time axis for all rows:
    // the solid line is the order on its way there, the dotted line its report on the way back. The orange light is the time since the order left.
    // Delay = mean distance from Earth over all positions of two circular orbits (radius in AU); the Moon in light-seconds.
    const mean = (a) => { let t = 0; for (let k = 0; k < 360; k++) t += Math.sqrt(1 + a * a - 2 * a * Math.cos((k + 0.5) * Math.PI / 180)); return t / 360 * AU_S; };
    const WORLDS = [['Moon', 0, 1.28], ['Mercury', 0.387], ['Venus', 0.723], ['Mars', 1.524], ['Ceres', 2.77], ['Jupiter', 5.203], ['Saturn', 9.537], ['Uranus', 19.19], ['Neptune', 30.07]]
      .map(([n, a, s]) => ({ n, s: s || mean(a) }));
    const EVENTS = WORLDS.flatMap((w) => [{ t: w.s, w, msg: `${w.n} has its order` }, { t: 2 * w.s, w, msg: `${w.n} has reported back` }]).sort((p, q) => p.t - q.t);
    const svg = $('strip'), playBtn = $('play'), MAX = 8.5 * 3600, RATE = 1200, REST = 3;   // 1 second on screen = 20 minutes, then a rest at the end
    let geo = null, sec = 0, rest = 0, playing = !reduce, onScreen = false, glide = null, picked = '', press = null, last = 0;

    const draw = () => {
      const W = svg.clientWidth, phone = W < 640;
      // phones: the numbers stand over a track of full width; wider: name, track and numbers share a line
      const TOP = 30, H = phone ? 46 : 38, L = phone ? 9 : 96, R = phone ? W - 9 : W - 250, C1 = phone ? W - 110 : W - 125, C2 = W;
      const x = (s) => L + (R - L) * s / MAX, yb = TOP + WORLDS.length * H + 8;
      svg.style.height = yb + 34 + 'px';
      let h = `<text class="hd" x="${C1}" y="14" text-anchor="end">There</text><text class="hd" x="${C2}" y="14" text-anchor="end">There and back</text>`;
      for (let k = 0; k <= 8; k += phone ? 2 : 1) h += `<line class="tick" x1="${x(k * 3600)}" y1="${TOP}" x2="${x(k * 3600)}" y2="${yb}"/><text class="t" x="${x(k * 3600)}" y="${yb + 28}" text-anchor="${phone && !k ? 'start' : 'middle'}">${k ? k + ' h' : '0'}</text>`;
      h += `<line class="beam" id="beam" y1="${TOP}" y2="${yb}"/>`;
      WORLDS.forEach((w, i) => {
        const y0 = TOP + i * H, yt = y0 + (phone ? 19 : H / 2 + 5), y = phone ? y0 + 34 : y0 + H / 2, a = x(w.s), b = x(2 * w.s);
        h += `<g class="row" data-i="${i}"><rect class="hit" x="${phone ? -8 : -10}" y="${y0}" width="${W + (phone ? 16 : 20)}" height="${H}" rx="6"/>`
          + `<text class="w" x="0" y="${yt}">${w.n}</text><text class="t there" x="${C1}" y="${yt}" text-anchor="end">${fmt(w.s)}</text><text class="t back" x="${C2}" y="${yt}" text-anchor="end">${fmt(2 * w.s)}</text>`
          + `<line class="go" x1="${L}" y1="${y}" x2="${a}" y2="${y}"/><line class="ret" x1="${a}" y1="${y}" x2="${b}" y2="${y}"/>`
          + `<line class="go lit" x1="${L}" y1="${y}" x2="${L}" y2="${y}"/><line class="ret lit" x1="${a}" y1="${y}" x2="${a}" y2="${y}"/>`
          + `<circle class="orbit" cx="${a}" cy="${y}" r="4"/></g>`;
      });
      svg.innerHTML = h + `<line class="axis" x1="${L}" y1="${yb}" x2="${R}" y2="${yb}"/><circle class="front" id="front" cy="${yb}" r="9"/>`;
      geo = { x, L, R, rows: [...svg.querySelectorAll('.row')] };
      show();
    };

    const show = () => {
      if (!geo) return;
      const X = geo.x(sec);
      $('beam').setAttribute('x1', X); $('beam').setAttribute('x2', X); $('front').setAttribute('cx', X);
      geo.rows.forEach((g, i) => {
        const w = WORLDS[i], [go, ret] = g.querySelectorAll('.lit');
        go.setAttribute('x2', geo.x(Math.min(sec, w.s)));
        ret.setAttribute('x2', geo.x(Math.min(Math.max(sec, w.s), 2 * w.s)));
        g.classList.toggle('on', w.n === picked);
        g.classList.toggle('got', sec >= w.s); g.classList.toggle('done', sec >= 2 * w.s);
      });
      // a picked world names its own state; else the latest thing that happened anywhere
      const w = WORLDS.find((p) => p.n === picked), ev = EVENTS.filter((e) => e.t <= sec + 0.5 && (!w || e.w === w)).pop();
      const msg = ev ? ev.msg : w ? `order on its way to ${w.n}` : 'orders leave Earth';
      $('clock').innerHTML = `<span class="num">${sec < 1 ? '0 s' : fmt(sec)}</span> · ${msg}`;
      svg.setAttribute('aria-valuenow', Math.round(sec / 60));
      svg.setAttribute('aria-valuetext', `${sec < 1 ? '0 s' : fmt(sec)}: ${msg}`);
    };
    const setPlaying = (on) => {
      playing = on;
      playBtn.setAttribute('aria-label', on ? 'Pause the light' : 'Play the light');
      playBtn.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
    };
    const scrub = (s) => { glide = null; setPlaying(false); picked = ''; sec = Math.min(MAX, Math.max(0, s)); show(); };
    // one press on a world: its row lights up and the light runs to the moment its report is back
    const runTo = (w) => {
      setPlaying(false); picked = w.n;
      if (reduce) sec = 2 * w.s; else glide = { from: sec, to: 2 * w.s, t: 0 };
      show();
    };
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (glide) {
        glide.t = Math.min(1, glide.t + dt / 0.9);
        const u = glide.t * glide.t * (3 - 2 * glide.t);
        sec = glide.from + (glide.to - glide.from) * u;
        if (glide.t === 1) glide = null;
        show();
      } else if (playing && onScreen && !press) {
        if (sec < MAX) sec = Math.min(MAX, sec + dt * RATE); else if ((rest += dt) > REST) { rest = 0; sec = 0; }
        show();
      }
      requestAnimationFrame(tick);
    };
    const secAt = (e) => {
      const s = (e.clientX - svg.getBoundingClientRect().left - geo.L) / (geo.R - geo.L) * MAX;
      const near = EVENTS.reduce((p, q) => (Math.abs(q.t - s) < Math.abs(p.t - s) ? q : p));
      return near.t > 3600 && Math.abs(near.t - s) < 5 * MAX / (geo.R - geo.L) ? near.t : s;   // close to an arrival it snaps there
    };
    // a press that moves drags the light; one that doesn't picks the row, or on the time axis moves the light there
    svg.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const g = e.target.closest('.row');
      press = { x: e.clientX, w: g && WORLDS[+g.dataset.i], drag: false };
      svg.setPointerCapture(e.pointerId);
      if (!g) scrub(secAt(e));
    });
    svg.addEventListener('pointermove', (e) => {
      if (!press) return;
      if (Math.abs(e.clientX - press.x) > 5) press.drag = true;
      if (press.drag || !press.w) scrub(secAt(e));
    });
    svg.addEventListener('pointerup', () => { if (press && !press.drag && press.w) runTo(press.w); press = null; });
    svg.addEventListener('pointercancel', () => { press = null; });
    svg.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 300, ArrowUp: 300, ArrowLeft: -300, ArrowDown: -300, PageUp: 1800, PageDown: -1800 }[e.key];
      if (step) scrub(sec + step); else if (e.key === 'Home') scrub(0); else if (e.key === 'End') scrub(MAX); else return;
      e.preventDefault();
    });
    playBtn.addEventListener('click', () => { glide = null; picked = ''; if (!playing && sec >= MAX) sec = 0; setPlaying(!playing); show(); });
    if (reduce) sec = MAX;
    setPlaying(playing);
    new ResizeObserver(draw).observe(svg);
    new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; }).observe(svg);
    requestAnimationFrame(tick);
  }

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
  // Two bars tell it: the weight goes down, the speed goes up, slowly at first and fast near the end (rocket equation).
  {
    const DRY = 145, FULL = 1920, VE = 3.727, WET = DRY + FULL, gain = (f) => VE * Math.log(WET / (DRY + f)), TOP = gain(0);
    const HULL = 'M51 40 H284 Q288 40 291 43 L318 66 Q321 69 318 72 L291 95 Q288 98 284 98 H51 Q42 98 42 89 V79 L28 91 V47 L42 59 V49 Q42 40 51 40 Z';
    const X0 = 47, TW = 186, B0 = 28, BW = 304, WY = 164, SY = 232, BH = 14;     // the tank box; the bars: left edge, width, tops, height
    const fmt = (n) => n.toLocaleString('en-US'), half = B0 + BW * gain(FULL / 2) / TOP;
    const RUN = 14, HOLD = 3, FILL = 2, FLOW = FULL / RUN;
    // specks that the ship passes: they start still and streak by faster as it gains speed
    const SPECKS = [[20, 14], [95, 26], [170, 8], [240, 20], [330, 12], [352, 30], [8, 112], [60, 122], [140, 112], [205, 126], [290, 110], [345, 118]];
    const way = (t) => { const m = WET - FLOW * t; return VE * (t - m / FLOW * Math.log(WET / m)); };
    const svgB = $('burn'), read = $('burnRead'); svgB.setAttribute('viewBox', '0 0 360 290');
    const bar = (y, name, id, cls) => `<text class="l" x="${B0}" y="${y - 9}">${name}</text><text class="n" id="${id}N" x="${B0 + BW}" y="${y - 9}" text-anchor="end"></text><rect class="${cls}" id="${id}" x="${B0}" y="${y}" height="${BH}" rx="2"/><rect class="box" x="${B0}" y="${y}" width="${BW}" height="${BH}" rx="2"/>`;
    svgB.innerHTML = `<path class="speck" id="specks"/><path class="flame" id="flame" d=""/><path class="hull" d="${HULL}"/><rect class="fuel" id="fuel" x="${X0}" y="45" height="48"/><rect class="box" x="${X0}" y="45" width="${TW}" height="48" rx="4"/><rect class="box" x="237" y="45" width="47" height="48" rx="4"/>`
      + `<text class="l" id="tankN" x="${X0 + TW / 2}" y="74" text-anchor="middle">fuel</text><text class="n" x="260" y="66" text-anchor="middle">100</text><text class="l" x="260" y="82" text-anchor="middle">people</text>`
      + bar(WY, 'Weight', 'wt', 'fuel') + bar(SY, 'Speed gained', 'sp', 'gain')
      + `<path class="mark" d="M${half} ${SY - 3} V${SY + BH + 8}"/><text class="l" x="${half - 1}" y="${SY + BH + 23}" text-anchor="middle">half the fuel burned</text>`;
    demo(svgB, RUN + HOLD + FILL, (sec) => {
      const on = sec < RUN, u = Math.max(0, (sec - RUN - HOLD) / FILL), f = on ? FULL * (1 - sec / RUN) : FULL * u;
      const v = on ? gain(f) : u ? 0 : TOP;
      $('fuel').setAttribute('width', (TW * f / FULL).toFixed(1));
      $('wt').setAttribute('width', (BW * (DRY + f) / WET).toFixed(1)); $('wtN').textContent = fmt(Math.round((DRY + f) / 5) * 5) + ' t';
      $('sp').setAttribute('width', (BW * v / TOP).toFixed(1)); $('spN').textContent = v.toFixed(1) + ' km/s';
      $('flame').setAttribute('d', on ? 'M25 53 L6 69 L25 85 Z' : '');
      const gone = 14 * (on ? way(sec) : way(RUN) + TOP * (Math.min(sec, RUN + HOLD) - RUN)), len = 1 + 3 * v;
      $('specks').setAttribute('d', SPECKS.map(([x, y]) => `M${(((x - gone) % 360) + 360) % 360} ${y}h${len.toFixed(1)}`).join('')); $('specks').style.opacity = u ? 0 : 1;
      read.innerHTML = on ? `Burning · <span class="num">${fmt(Math.round(f / 10) * 10)} t</span> of fuel left` : u ? 'A new full tank' : 'Tank empty · the ship keeps its speed';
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
      $('lFlame').setAttribute('d', out ? '' : `M${XB - 6} ${Y + 14} L${XB} ${Y + 24} L${XB + 6} ${Y + 14} Z`);
      read.innerHTML = `Minute <span class="num">${Math.floor(min)}</span> · ${out ? 'the order is on its way' : start ? 'the ship starts its engines' : back ? 'the report is on its way' : 'you see the engines start'}`;
    }, GO / 2);
  }

  // one map, one switch: what you know / what is true
  const knowGrid = document.querySelector('.know-grid'), knowBtns = [...document.querySelectorAll('[data-know]')];
  document.documentElement.classList.add('js');
  knowBtns.forEach((b) => b.addEventListener('click', () => {
    knowGrid.classList.toggle('showtrue', b.dataset.know === '1');
    knowBtns.forEach((x) => x.setAttribute('aria-pressed', x === b));
  }));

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
