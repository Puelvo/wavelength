// Kadran: 0 (sol) .. 100 (sağ). Hedef yalnızca gösterileceği zaman çizilir.
(function () {
  const NS = 'http://www.w3.org/2000/svg', CX = 200, CY = 205, R = 180;
  const COLORS = { 4: '#ff5d47', 3: '#ff9a4d', 2: '#ffd07a' };
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const pt = (p, r) => {
    const a = Math.PI * (1 - p / 100);
    return [(CX + r * Math.cos(a)).toFixed(2), (CY - r * Math.sin(a)).toFixed(2)];
  };
  const wedge = (a, b, r) => `M${CX} ${CY}L${pt(a, r)}A${r} ${r} 0 0 1 ${pt(b, r)}Z`;

  // opts: target, cover ('closed' | 'opening' | yok), guess, onMove
  window.Dial = function (opts) {
    const svg = el('svg', { viewBox: '0 0 400 226', class: 'dial' });
    const id = 'top' + Math.random().toString(36).slice(2);
    el('rect', { x: 0, y: 0, width: 400, height: CY }, el('clipPath', { id }, el('defs', {}, svg)));
    el('path', { d: wedge(0, 100, R + 14), fill: '#0a1f26' }, svg);
    el('path', { d: wedge(0, 100, R), fill: '#f6ead7' }, svg);

    if (opts.target != null) {
      const t = opts.target, clip = v => Math.max(0, Math.min(100, v));
      const band = (a, b, n) => {
        a = clip(a); b = clip(b);
        if (b <= a) return;
        el('path', { d: wedge(a, b, R), fill: COLORS[n] }, svg);
        if (b - a > 3) {
          const [x, y] = pt((a + b) / 2, R - 20);
          el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 17, 'font-weight': 700, fill: '#0a1f26' }, svg).textContent = n;
        }
      };
      band(t - 12.5, t - 7.5, 2); band(t + 7.5, t + 12.5, 2);
      band(t - 7.5, t - 2.5, 3); band(t + 2.5, t + 7.5, 3);
      band(t - 2.5, t + 2.5, 4);
    }
    if (opts.cover) {
      const g = el('g', { 'clip-path': `url(#${id})` }, svg);
      const c = el('g', { class: 'cover' }, g);
      el('path', { d: wedge(0, 100, R + 1), fill: '#2c6270' }, c);
      for (let p = 10; p < 100; p += 10) {
        const [x1, y1] = pt(p, R - 4), [x2, y2] = pt(p, R - (p === 50 ? 26 : 14));
        el('line', { x1, y1, x2, y2, stroke: '#a9c0c3', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, c);
      }
      if (opts.cover === 'opening') requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('open')));
    }
    if (opts.guess != null) {
      const needle = el('g', {}, svg);
      el('line', { x1: CX, y1: CY, x2: CX - R + 38, y2: CY, stroke: '#0a1f26', 'stroke-width': 11, 'stroke-linecap': 'round' }, needle);
      el('line', { x1: CX, y1: CY, x2: CX - R + 38, y2: CY, stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, needle);
      let value = opts.guess;
      const set = v => {
        value = Math.max(0, Math.min(100, v));
        needle.setAttribute('transform', `rotate(${value * 1.8} ${CX} ${CY})`);
        svg.setAttribute('aria-valuenow', Math.round(value));
      };
      set(value);
      if (opts.onMove) {
        svg.classList.add('live');
        for (const [k, v] of Object.entries({ tabindex: 0, role: 'slider', 'aria-label': 'Tahmin ibresi', 'aria-valuemin': 0, 'aria-valuemax': 100 })) svg.setAttribute(k, v);
        const move = v => {
          const before = Math.round(value / 5);
          set(v); opts.onMove(value, before !== Math.round(value / 5));
        };
        const drag = e => {
          const b = svg.getBoundingClientRect(), k = Math.min(b.width / 400, b.height / 226);
          const x = (e.clientX - b.left - (b.width - 400 * k) / 2) / k - CX;
          const y = CY - (e.clientY - b.top - (b.height - 226 * k) / 2) / k;
          if (Math.hypot(x, y) < 14) return; // göbekte açı kararsız
          move(y <= 0 ? (x < 0 ? 0 : 100) : 100 - Math.atan2(y, x) / Math.PI * 100);
        };
        let held = null;
        svg.addEventListener('pointerdown', e => {
          if (held !== null) return; // ikinci parmak ibreyi kapmasın
          e.preventDefault();
          held = e.pointerId;
          try { svg.setPointerCapture(held); } catch (_) {}
          drag(e);
        });
        svg.addEventListener('pointermove', e => { if (e.pointerId === held) drag(e); });
        for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, e => { if (e.pointerId === held) held = null; });
        svg.addEventListener('keydown', e => {
          const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (d) { e.preventDefault(); move(value + d); }
        });
      }
    }
    el('circle', { cx: CX, cy: CY, r: 17, fill: '#0a1f26' }, svg);
    el('circle', { cx: CX, cy: CY, r: 9, fill: '#f6ead7' }, svg);
    return svg;
  };
})();
