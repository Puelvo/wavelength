// Çark: 0 (sol) .. 100 (sağ) yarım daire, 1 birim = 1.8 derece.
// Hedef 125 birimde bir tekrarlar; çark sınırsız döner, bildirilen hedef periyoda indirilir.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const CX = 200, CY = 200, RI = 146, RO = 196, H = 240;
  const GOVDE = '#232A5C', KREM = '#FFF4DF', KIRMIZI = '#D92B3A', PER = 125, LO = 5, HI = 95;
  const VMAX = 1400 / 1.8;   // birim/sn (1400 derece/sn)
  const FRIC = 1.8;          // üstel sürtünme (1/sn)
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = d => d - 360 * Math.round(d / 360); // açı farkını (-180,180] aralığına al

  // Dinlenme noktası 5..95 dışındaysa hareket yönünde, aralığın 0..12 içine yuvarlanacağı hedef.
  function settleDest(w, dir, rnd) {
    const m = mod(w, PER);
    if (m >= LO && m <= HI) return w;
    const r = rnd * 12;
    return dir >= 0 ? w + (m < LO ? LO - m : PER + LO - m) + r
                    : w - (m > HI ? m - HI : m + PER - HI) - r;
  }

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const pt = (p, r) => {
    const a = Math.PI * (1 - p / 100);
    return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
  };
  const f = q => q[0].toFixed(2) + ' ' + q[1].toFixed(2);
  const wedge = (a, b, r) => `M${CX} ${CY}L${f(pt(a, r))}A${r} ${r} 0 0 1 ${f(pt(b, r))}Z`;
  const half = r => `M${CX - r} ${CY}A${r} ${r} 0 0 1 ${CX + r} ${CY}Z`;

  const snd = (fn, ...a) => { try { if (window.Ses && window.Ses[fn]) window.Ses[fn](...a); } catch (_) {} };
  let lastBuzz = 0;
  function buzz() {
    const t = now();
    if (t - lastBuzz < 40) return;
    lastBuzz = t;
    try { if (window.Native && window.Native.buzz) window.Native.buzz(0); } catch (_) {}
  }

  // Puan dilimleri: ortası 50'ye çizilir, çark döndükçe grup olarak döndürülür.
  const BANDS = [
    [37.5, 42.5, 2, '#FFD98A'], [42.5, 47.5, 3, '#FF9F45'], [47.5, 52.5, 4, '#F0533A'],
    [52.5, 57.5, 3, '#FF9F45'], [57.5, 62.5, 2, '#FFD98A'],
  ];

  function Dial(opts) {
    opts = opts || {};
    const spin = !!opts.spin;
    const hasNeedle = opts.guess != null;
    const aim = !!opts.aim && hasNeedle;
    const hasCover = opts.cover !== false;
    const svg = el('svg', { viewBox: `0 0 400 ${H}`, class: 'cark' });
    const id = 'cl' + Math.random().toString(36).slice(2);
    el('rect', { x: 0, y: 0, width: 400, height: CY }, el('clipPath', { id }, el('defs', {}, svg)));
    el('path', { d: half(RI) }, el('clipPath', { id: id + 'y' }, svg.firstChild));
    const clip = el('g', { 'clip-path': `url(#${id})` }, svg);

    // Gövde, çevresindeki sabit gösterge çizgileri ve krem yüz
    el('path', { d: `M4 ${CY}A${RO} ${RO} 0 0 1 396 ${CY}V226Q396 238 384 238H16Q4 238 4 226Z`, fill: GOVDE }, svg);
    svg.appendChild(clip); // gövdenin üstünde kalsın
    for (let p = 10; p <= 90; p += 10) {
      const [x1, y1] = pt(p, RI + 8), [x2, y2] = pt(p, RI + (p === 50 ? 27 : 20));
      el('line', {
        x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2),
        stroke: KREM, 'stroke-width': p === 50 ? 6 : 4.5, 'stroke-linecap': 'round',
      }, clip);
    }
    // Çarkla dönen noktalar: eşit aralıklı, konumu hedefi ele vermez.
    const rim = el('g', {}, clip);
    for (let i = 0; i < 36; i++) {
      const [x, y] = pt(i * 100 / 18, RO - 10);
      el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 3.5, fill: '#4FC3C0' }, rim);
    }
    el('path', { d: half(RI), fill: KREM }, clip);

    let w = opts.target != null ? opts.target : 0; // çarkın sınırsız konumu
    const copies = [];
    if (opts.target != null) {
      // Dilimler ve çizgileri yüzün dışına taşmasın; perde de yüzden 2 birim geniş.
      const yuz = el('g', { 'clip-path': `url(#${id}y)` }, clip);
      for (let k = 0; k < 3; k++) {
        const g = el('g', {}, yuz);
        for (const [a, b, n, col] of BANDS) {
          el('path', { d: wedge(a, b, RI), fill: col, stroke: KREM, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
          const c = (a + b) / 2, [x, y] = pt(c, 128);
          const t = el('text', {
            x: x.toFixed(2), y: y.toFixed(2), 'text-anchor': 'middle', 'dominant-baseline': 'central',
            'font-size': 20, 'font-weight': 900, fill: GOVDE, 'font-family': 'system-ui,sans-serif',
            transform: `rotate(${((c - 50) * 1.8).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`,
          }, g);
          t.textContent = n;
        }
        copies.push(g);
      }
    }

    // Perde
    let open = !!opts.open && hasCover;
    let kapak = null;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paintCover = () => {
      kapak.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
      kapak.setAttribute('class', open ? 'kapak acik' : 'kapak');
    };
    if (hasCover) {
      kapak = el('g', { class: 'kapak' }, clip);
      kapak.style.transformBox = 'view-box';
      kapak.style.transformOrigin = `${CX}px ${CY}px`;
      kapak.style.transition = 'none';
      el('path', { d: half(RI + 2), fill: '#4FC3C0' }, kapak);
      paintCover();
      if (!reduced) setTimeout(() => { kapak.style.transition = 'transform .5s cubic-bezier(.4,.1,.2,1)'; }, 0);
    }

    // İbre ve taban: gövde rengindeki çizgi, perdenin düz kenarından sızıntıyı kapatır
    el('line', { x1: CX - RI - 3, y1: CY, x2: CX + RI + 3, y2: CY, stroke: GOVDE, 'stroke-width': 3 }, svg);
    let needle = null, value = hasNeedle ? clamp(opts.guess, 0, 100) : 0;
    if (hasNeedle) {
      needle = el('g', {}, svg);
      for (const [c, k] of [[KREM, 12], [KIRMIZI, 7]]) {
        el('line', { x1: CX, y1: CY, x2: CX - 106, y2: CY, stroke: c, 'stroke-width': k, 'stroke-linecap': 'round' }, needle);
      }
    }
    el('circle', { cx: CX, cy: CY, r: 27, fill: KIRMIZI }, svg);
    el('circle', { cx: CX, cy: CY, r: 17, fill: '#F0606C' }, svg);

    // Çizim
    const paintNeedle = () => {
      if (!needle) return;
      needle.setAttribute('transform', `rotate(${(value * 1.8).toFixed(2)} ${CX} ${CY})`);
      svg.setAttribute('aria-valuenow', Math.round(value));
    };
    const paintWheel = () => {
      rim.setAttribute('transform', `rotate(${(mod(w * 1.8, 20)).toFixed(3)} ${CX} ${CY})`);
      const m = mod(w, PER);
      copies.forEach((g, k) => {
        const s = m + PER * (k - 1);
        const vis = s > -13 && s < 113; // aralık dışındaki kopya, dairenin öbür yarısına düşmesin
        g.setAttribute('display', vis ? 'inline' : 'none');
        if (vis) g.setAttribute('transform', `rotate(${((s - 50) * 1.8).toFixed(3)} ${CX} ${CY})`);
      });
    };
    paintWheel(); paintNeedle();

    // Çark durumu
    let mode = 'idle'; // idle | drag | coast | settle
    let vel = 0, dir = 1, raf = 0, last = 0, st = null;
    let tickIdx = Math.floor(w * 1.8 / 10), needleIdx = Math.floor(value / 5);
    const report = busy => { if (opts.onSpin) opts.onSpin(mod(w, PER), busy); };
    const speed = () => clamp(Math.abs(vel) / VMAX, 0, 1);
    const rimTick = () => {
      const i = Math.floor(w * 1.8 / 10);
      if (i !== tickIdx) { tickIdx = i; snd('tik', 'cark', speed()); buzz(); }
    };
    const needleTick = () => {
      const i = Math.floor(value / 5);
      if (i !== needleIdx) { needleIdx = i; snd('tik', 'ibre', 0.5); buzz(); }
    };
    const setW = nw => { w = nw; paintWheel(); rimTick(); };

    function finish() {
      const dest = settleDest(w, dir, Math.random());
      vel = 0;
      if (dest === w) { mode = 'idle'; report(false); return; }
      mode = 'settle'; st = { from: w, to: dest, t0: now() };
      run();
    }
    function run() { if (!raf) { last = now(); raf = requestAnimationFrame(frame); } }
    function frame() {
      raf = 0;
      if (!svg.isConnected) { mode = 'idle'; return; }
      const t = now(), dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
      if (mode === 'coast') {
        vel *= Math.exp(-FRIC * dt);
        setW(w + vel * dt);
        if (Math.abs(vel) < 6) { finish(); if (mode === 'idle') return; } else report(true);
      } else if (mode === 'settle') {
        const u = clamp((t - st.t0) / 500, 0, 1), e = 1 - Math.pow(1 - u, 3);
        vel = u < 1 ? (st.to - st.from) / 0.5 * 3 * Math.pow(1 - u, 2) : 0;
        setW(st.from + (st.to - st.from) * e);
        if (u >= 1) { mode = 'idle'; vel = 0; report(false); return; }
        report(true);
      } else return;
      run();
    }

    // Perde değiştirme
    function setOpen(v) {
      v = !!v;
      if (!hasCover || v === open) return;
      open = v; paintCover(); snd('perde', open);
    }

    // Etkileşim
    if (spin || aim) {
      svg.style.touchAction = 'none';
      svg.style.userSelect = 'none';
      svg.setAttribute('tabindex', '0');
      if (aim) {
        svg.setAttribute('role', 'slider');
        svg.setAttribute('aria-valuemin', 0); svg.setAttribute('aria-valuemax', 100);
        svg.setAttribute('aria-label', spin ? 'Tahmin ibresi (sol ve sağ tuşlar), çark (yukarı ve aşağı tuşlar)' : 'Tahmin ibresi');
        paintNeedle();
      } else {
        svg.setAttribute('role', 'group');
        svg.setAttribute('aria-label', 'Çark. Çevirmek için sürükle, perdeyi açıp kapamak için dokun');
      }

      let ptr = null, zone = '', start = null, prevAng = 0, samples = [], stopped = false, moved = 0, w0 = 0;
      const toSvg = e => {
        const b = svg.getBoundingClientRect(), k = Math.min(b.width / 400, b.height / H) || 1;
        return [(e.clientX - b.left - (b.width - 400 * k) / 2) / k - CX, CY - (e.clientY - b.top - (b.height - H * k) / 2) / k];
      };
      const angleOf = ([x, y]) => Math.atan2(y, x) * 180 / Math.PI;
      const setValue = v => {
        v = clamp(v, 0, 100);
        if (v === value) return;
        value = v; paintNeedle(); needleTick();
        if (opts.onAim) opts.onAim(value);
      };
      const aimAt = ([x, y]) => {
        if (y <= 0) { setValue(x < 0 ? 0 : 100); return; }  // taban çizgisinin altı: en yakın uç
        if (Math.hypot(x, y) < 14) return;                  // göbekte açı kararsız
        setValue((180 - angleOf([x, y])) / 1.8);
      };

      svg.addEventListener('pointerdown', e => {
        if (ptr !== null) return;
        e.preventDefault();
        ptr = e.pointerId;
        try { svg.setPointerCapture(ptr); } catch (_) {}
        snd('uyandir');
        const p = toSvg(e), r = Math.hypot(p[0], p[1]);
        zone = spin && aim ? (r >= 140 ? 'spin' : 'aim') : (spin ? 'spin' : 'aim');
        start = { x: e.clientX, y: e.clientY, t: now() };
        moved = 0; samples = []; w0 = w;
        stopped = zone === 'spin' && (mode === 'coast' || mode === 'settle'); // ibreye dokunmak çarkı durdurmaz
        if (stopped) { mode = 'idle'; vel = 0; }
        if (zone === 'spin') {
          mode = 'drag'; vel = 0;
          prevAng = angleOf(p); samples.push({ t: now(), w });
        } else {
          aimAt(p);
        }
      });

      svg.addEventListener('pointermove', e => {
        if (e.pointerId !== ptr) return;
        moved = Math.max(moved, Math.hypot(e.clientX - start.x, e.clientY - start.y));
        const p = toSvg(e);
        if (zone === 'aim') { aimAt(p); return; }
        if (Math.hypot(p[0], p[1]) < 8) return; // merkezde açı kararsız
        const a = angleOf(p), d = -wrap(a - prevAng) / 1.8; // saat yönü = artış
        prevAng = a;
        if (!d) return;
        const t = now();
        if (d) dir = d > 0 ? 1 : -1;
        samples.push({ t, w: w + d });
        while (samples.length > 2 && t - samples[0].t > 120) samples.shift();
        const n = samples.length;
        vel = n > 1 ? (samples[n - 1].w - samples[0].w) / Math.max(0.008, (samples[n - 1].t - samples[0].t) / 1000) : 0;
        setW(w + d);
        report(true);
      });

      const release = cancel => {
        const tap = !cancel && !stopped && zone === 'spin' && hasCover && moved < 8 && now() - start.t < 250;
        ptr = null;
        if (zone !== 'spin' || mode !== 'drag') return;
        if (tap) {
          setW(w0); mode = 'idle'; vel = 0; report(false);
          setOpen(!open);
          if (opts.onToggle) opts.onToggle(open);
          return;
        }
        const t = now();
        let v = 0;
        const recent = samples.filter(s => t - s.t <= 80);
        if (!cancel && recent.length > 1 && t - recent[recent.length - 1].t < 60) {
          const a = recent[0], b = recent[recent.length - 1];
          v = (b.w - a.w) / Math.max(0.008, (b.t - a.t) / 1000);
        }
        v = clamp(v, -VMAX, VMAX);
        if (Math.abs(v) >= 8) { dir = v > 0 ? 1 : -1; vel = v; mode = 'coast'; run(); }
        else finish();
      };
      svg.addEventListener('pointerup', e => { if (e.pointerId === ptr) release(false); });
      svg.addEventListener('pointercancel', e => { if (e.pointerId === ptr) release(true); });
      svg.addEventListener('lostpointercapture', e => { if (e.pointerId === ptr) release(true); });

      svg.addEventListener('keydown', e => {
        const k = e.key;
        let wheel = 0, nd = 0;
        if (spin && aim) {
          if (k === 'ArrowLeft') nd = -1; else if (k === 'ArrowRight') nd = 1;
          else if (k === 'ArrowDown') wheel = -2; else if (k === 'ArrowUp') wheel = 2;
        } else if (aim) {
          nd = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[k] || 0;
        } else {
          wheel = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[k] || 0;
        }
        if (!nd && !wheel) return;
        e.preventDefault();
        if (nd) setValue(value + nd);
        if (wheel && mode !== 'drag') {
          mode = 'idle'; vel = 0; dir = wheel > 0 ? 1 : -1;
          snd('uyandir');
          setW(w + wheel); report(true); finish();
        }
      });
    }

    svg.setOpen = setOpen;
    svg.isOpen = () => open;
    svg.isSpinning = () => mode !== 'idle';
    return svg;
  }

  Dial._test = { settleDest, wrap, mod };
  window.Dial = Dial;
})();
