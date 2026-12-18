// Ses: Web Audio ile üretilir, dosya yok. Hiçbir çağrı hata fırlatmaz.
(function () {
  let acik = true;
  try { const v = localStorage.getItem('ses'); acik = v !== '0' && v !== 'false'; } catch (_) {}

  let ctx = null, out = null, noise = null;
  const last = { cark: 0, ibre: 0 };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function baslat() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // Sıkıştırıcı + ana ses: üst üste binen tıklar patlamasın
    const comp = ctx.createDynamicsCompressor();
    out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(comp); comp.connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function hazir() {
    if (!acik) return null;
    const c = baslat();
    if (!c) return null;
    if (c.state === 'suspended') { try { c.resume(); } catch (_) {} }
    return c;
  }
  // Bitince düğümleri ayır, sızıntı olmasın
  function bitir(src, ...nodes) {
    src.onended = () => { try { src.disconnect(); nodes.forEach(n => n.disconnect()); } catch (_) {} };
  }
  function gurultu(c, t, sure, tip, f0, f1, q, tepe) {
    const src = c.createBufferSource(), flt = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise;
    flt.type = tip; flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(tepe, t + Math.min(0.008, sure / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    src.connect(flt); flt.connect(g); g.connect(out);
    src.start(t, Math.random() * 0.1, sure + 0.02); src.stop(t + sure + 0.03);
    bitir(src, flt, g);
  }
  function ton(c, t, sure, tip, f0, f1, tepe) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + sure);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(tepe, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + sure + 0.02);
    bitir(o, g);
  }

  window.Ses = {
    get acik() { return acik; },
    set acik(v) { this.ayarla(v); },
    ayarla(v) {
      acik = !!v;
      try { localStorage.setItem('ses', acik ? '1' : '0'); } catch (_) {}
    },
    uyandir() { try { hazir(); } catch (_) {} },
    tik(tur, hiz) {
      try {
        if (tur !== 'cark' && tur !== 'ibre') return;
        const c = hazir();
        if (!c) return;
        const t0 = c.currentTime, simdi = Date.now();
        if (simdi - last[tur] < (tur === 'cark' ? 25 : 30)) return;
        last[tur] = simdi;
        const h = Math.max(0, Math.min(1, +hiz || 0)), t = t0 + 0.002;
        if (tur === 'cark') {
          // Tahta çark: filtreli gürültü patlaması + kısa perdeli vuruş
          const v = 0.4 + 0.6 * h;
          gurultu(c, t, 0.03, 'bandpass', rnd(1500, 2000) + h * 2200, rnd(900, 1200), 1.4, 0.55 * v);
          ton(c, t, 0.05, 'triangle', rnd(300, 380) + h * 120, rnd(130, 170), 0.5 * v);
        } else {
          gurultu(c, t, 0.02, 'highpass', 3500, 3500, 0.7, 0.07);
          ton(c, t, 0.03, 'sine', rnd(1500, 1750), rnd(1100, 1250), 0.13);
        }
      } catch (_) {}
    },
    perde(aciliyor) {
      try {
        const c = hazir();
        if (!c) return;
        const t = c.currentTime + 0.002;
        gurultu(c, t, 0.2, 'bandpass', aciliyor ? 500 : 2400, aciliyor ? 2400 : 500, 0.9, 0.2);
      } catch (_) {}
    },
  };
})();
