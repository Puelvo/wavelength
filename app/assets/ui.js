(function () {
  const app = document.getElementById('app');
  const G = window.Game, { GENEL, BIZ } = window.Cards;

  // --- Kayıt (anahtarlar eski sürümle aynı) ---
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  let names = load('names', ['', '']);
  let decks = load('decks', { genel: true, biz: true, kendi: true });
  let own = load('own', []);
  let game = G.resume(load('game', null));
  let screen = 'home', isRecord = false, timers = [];

  const buzz = n => { try { window.Native && window.Native.buzz(n); } catch (_) {} };
  const pool = () => [...(decks.genel ? GENEL : []), ...(decks.biz ? BIZ : []), ...(decks.kendi ? own : [])];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  // --- DOM yardımcıları: kullanıcı metni yalnız textContent / çocuk düğüm olarak girer ---
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter(c => c != null && c !== false));
    return e;
  }
  const dugme = (text, fn, cls = '') => h('button', { type: 'button', class: 'dugme ' + cls, onclick: fn }, text);
  const metinli = (text, fn) => h('button', { type: 'button', class: 'metinli', onclick: fn }, text);

  // Uzun isim alt satıra geçmesin: sığana kadar yazı küçülür.
  function sigdir(e) {
    let s = parseFloat(getComputedStyle(e).fontSize);
    while (e.scrollWidth > e.clientWidth && s > 9) e.style.fontSize = --s + 'px';
  }
  // Ekranı değiştirir; önceki ekranın zamanlayıcıları iptal edilir.
  function goster(cls, ...nodes) {
    timers.forEach(clearTimeout); timers = [];
    document.body.className = cls || '';
    app.className = '';
    app.replaceChildren(...nodes.filter(Boolean));
    window.scrollTo(0, 0);
    app.querySelectorAll('.tek').forEach(sigdir);
  }

  // Çarkın iki ucu; guncelle(kart) yerinde değiştirir.
  function uclar(c) {
    const l = h('div'), r = h('div'), el = h('div', { class: 'uclar' }, l, r);
    el.guncelle = k => { l.textContent = '←\u00a0' + k[0]; r.textContent = k[1] + '\u00a0→'; };
    el.guncelle(c);
    return el;
  }
  // Oyun ekranlarının başlığı. Çık: oyun kayıtlı kalır, ana ekrandan devam edilir.
  const ust = (a, b) => h('div', { class: 'ust oyun' }, metinli('Çık', () => back()), h('span', {}, a), h('span', {}, b));
  const tur = () => `${game.round} / ${G.ROUNDS}`;

  function step(fn) {
    return () => {
      fn();
      if (game.phase === 'clue' && game.card) markSeen();
      if (game.phase === 'done') finish(); else save('game', game);
      render();
    };
  }
  function markSeen() {
    const k = G.key(game.card);
    save('seen', [...load('seen', []).filter(x => x !== k), k].slice(-400));
  }
  const bestKey = () => game.serbest ? 'bestCark' : 'best'; // iki modun rekoru ayrı
  function finish() {
    const key = bestKey(), best = load(key, 0), s = G.score(game);
    isRecord = s > best;
    if (isRecord) save(key, s);
    localStorage.removeItem('game');
  }

  // --- 1. Ana ekran ---
  function home() {
    const best = load('best', 0), bestCark = load('bestCark', 0);
    const field = i => h('input', { type: 'text', maxlength: 14, value: names[i] || '', autocomplete: 'off',
      oninput: e => { names[i] = e.target.value.trim(); save('names', names); } });
    const a = field(0), b = field(1);
    const hata = h('p', { class: 'hata', role: 'alert' });
    const start = next => () => {
      const n = [a.value.trim(), b.value.trim()];
      if (!n[0] || !n[1]) { hata.textContent = 'İki ismi de yazın.'; return; }
      if (n[0].toLocaleLowerCase('tr') === n[1].toLocaleLowerCase('tr')) { hata.textContent = 'İsimler farklı olsun ki sıra karışmasın.'; return; }
      names = n; save('names', names); screen = next; render();
    };
    const how = h('div', { class: 'nasil', hidden: true }, h('ol', {},
      h('li', {}, 'İpucu veren çarkı çevirip bırakır, perdeyi açıp renkli hedefe gizlice bakar.'),
      h('li', {}, 'İki uç arasında tam o noktaya denk gelen bir ipucu yazar ya da söyler. Sayı ve yön söylemek yok.'),
      h('li', {}, 'Diğeri ibreyi çevirip tahmin eder. Yakınlığa göre 4, 3 veya 2 puan alırsınız.'),
      h('li', {}, 'Roller her tur değişir. 10 turda ortak puanınızı yükseltmeye çalışın.')));
    const howBtn = h('button', { type: 'button', class: 'metinli', 'aria-expanded': 'false',
      onclick: () => { how.hidden = !how.hidden; howBtn.setAttribute('aria-expanded', String(!how.hidden)); } }, 'Nasıl oynanır?');
    const ses = h('button', { type: 'button', class: 'metinli' });
    const sesYaz = () => { ses.textContent = 'Ses: ' + (window.Ses && window.Ses.acik ? 'açık' : 'kapalı'); };
    ses.onclick = () => { if (window.Ses) window.Ses.ayarla(!window.Ses.acik); sesYaz(); };
    sesYaz();
    goster('', h('div', { class: 'it' },
      h('div', { class: 'isaret' }, Dial({ target: 50, cover: false, guess: null })),
      h('h1', { class: 'tek' }, 'Wavelength'),
      h('p', {}, 'Biriniz çarkı çevirip ipucu verir, diğeriniz ibreyi çevirip tahmin eder.'),
      h('div', { class: 'yan' }, h('label', { class: 'i0' }, 'Birinci oyuncu', a), h('label', { class: 'i1' }, 'İkinci oyuncu', b)),
      hata, (best > 0 || bestCark > 0) && h('p', { class: 'kucuk' }, 'Rekorunuz: ' +
        [best > 0 && `kartlı ${best}/40`, bestCark > 0 && `sadece çark ${bestCark}/40`].filter(Boolean).join(', '))),
      game && dugme(`Devam et (tur ${game.round}/${G.ROUNDS})`, () => { game = G.resume(game); screen = 'game'; render(); }),
      dugme('Desteleri seç', start('decks'), game ? 'bos' : ''),
      dugme('Sadece çark', start('cark'), 'bos'),
      h('div', { class: 'yan orta' }, metinli('Kendi kartlarımız', () => { screen = 'cards'; render(); }), howBtn, ses),
      how);
  }

  // --- 2. Deste seçimi ---
  function decksScreen() {
    const list = [['genel', 'Genel', GENEL.length], ['biz', 'Biz', BIZ.length], ...(own.length ? [['kendi', 'Kendi kartlarımız', own.length]] : [])];
    const bilgi = h('p', { class: 'kucuk', role: 'status' });
    const basla = dugme('Oyunu başlat', () => {
      game = G.newGame(names.slice(), pool(), load('seen', []));
      save('game', game); screen = 'game'; render();
    });
    const boxes = list.map(([k, ad, n]) => h('button', { type: 'button', class: 'konu',
      onclick: () => { decks[k] = !decks[k]; tazele(); } }, ad, h('span', {}, n + ' kart')));
    function tazele() {
      save('decks', decks);
      boxes.forEach((b, i) => b.setAttribute('aria-pressed', String(!!decks[list[i][0]])));
      const n = pool().length;
      basla.disabled = !n;
      bilgi.textContent = n ? `${n} kart arasından ${Math.min(G.ROUNDS, n)} tur oynanacak.` : 'En az bir deste seçin.';
    }
    goster('', h('div', { class: 'ust' }, metinli('Geri', back)),
      h('div', { class: 'it' }, h('h2', {}, 'Hangi kartlarla oynayalım?'), h('div', { class: 'konular' }, boxes), bilgi), basla);
    tazele();
  }

  // --- Sadece çark: soruları oyuncular yüz yüze sorar, sıra ve puan uygulamada ---
  function carkScreen() {
    goster('', h('div', { class: 'ust' }, metinli('Geri', back)),
      h('div', { class: 'it' }, h('h2', {}, 'Soruları siz sorun'),
        h('div', { class: 'nasil' }, h('ol', {},
          h('li', {}, 'Sırası gelen çarkı çevirir, perdeyi açıp hedefe gizlice bakar.'),
          h('li', {}, 'İki ucu ve ipucunu yüz yüze söyler. Örneğin: “Soğuktan sıcağa: çay.”'),
          h('li', {}, 'Diğeri ibreyi çevirip tahmin eder, puan yazılır ve sıra değişir.'))),
        h('p', { class: 'kucuk' }, `${G.ROUNDS} tur oynanacak.`)),
      dugme('Oyunu başlat', () => {
        game = G.newGame(names.slice(), [], [], true);
        save('game', game); screen = 'game'; render();
      }));
  }

  // --- 3. Kendi kartlarımız ---
  function cards() {
    const l = h('input', { type: 'text', maxlength: 30, autocomplete: 'off', placeholder: 'Örn. Annem kızar' });
    const r = h('input', { type: 'text', maxlength: 30, autocomplete: 'off', placeholder: 'Örn. Annem bayılır' });
    const msg = h('p', { class: 'hata', role: 'status' });
    const add = e => {
      e.preventDefault();
      const c = [l.value.trim(), r.value.trim()];
      if (!c[0] || !c[1]) { msg.textContent = 'İki ucu da doldur.'; return; }
      if ([...GENEL, ...BIZ, ...own].some(x => G.key(x) === G.key(c))) { msg.textContent = 'Bu kart zaten var.'; return; }
      own.unshift(c); save('own', own); cards();
    };
    goster('', h('div', { class: 'ust' }, metinli('Geri', back)),
      h('div', { class: 'it' }, h('h2', {}, 'Kendi kartlarımız'),
        h('form', { class: 'it', onsubmit: add },
          h('label', {}, 'Sol uç', l), h('label', {}, 'Sağ uç', r), msg, h('button', { type: 'submit', class: 'dugme' }, 'Kartı ekle')),
        own.length ? h('div', { class: 'liste' }, own.map((c, i) => h('div', { class: 'satir' }, h('span', {}, `${c[0]} ↔ ${c[1]}`),
          h('button', { type: 'button', class: 'metinli', 'aria-label': `${c[0]} ↔ ${c[1]} kartını sil`,
            onclick: () => { own.splice(i, 1); save('own', own); cards(); } }, 'Sil'))))
          : h('p', {}, 'Henüz kart yok. Aranızdaki şakalardan iyi kart çıkar.')));
  }

  // --- 4. El değiştirme ---
  function handoff(i, h1, text, fn) {
    goster('o' + i, ust('', tur()), h('div', { class: 'it' }, h('h1', { class: 'tek' }, h1), h('h2', { class: 'tek' }, `Sıra: ${game.players[i]}`), text && h('p', {}, text)),
      dugme('Telefon bende', step(fn)));
  }

  const phases = {
    handoffGiver: () => handoff(game.giver, 'Çark sende', `${game.players[1 - game.giver]} ekrana bakmasın.`, () => G.showTarget(game)),
    handoffGuesser: () => handoff(1 - game.giver, 'Telefonu ver', '', () => G.startGuess(game)),

    // --- 5. İpucu ---
    clue() {
      const serbest = game.serbest;
      const input = h('input', { type: 'text', maxlength: 40, autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'İpucu', placeholder: 'İpucun: kelime, isim, an…' });
      const hint = h('p', { class: 'kucuk orta-yazi' });
      let busy = false, seenOpen = false, dial;
      const go = dugme(serbest ? 'Hedefi gizle' : 'Sesli söyleyeceğim', step(() => G.giveClue(game, serbest ? '' : input.value)));
      const toggle = dugme('Perdeyi aç', () => { dial.setOpen(!dial.isOpen()); opened(dial.isOpen()); }, 'bos');
      const ends = serbest ? null : uclar(game.card);
      const sync = () => {
        go.disabled = busy || !seenOpen;
        hint.textContent = !busy && seenOpen ? (serbest ? 'İki ucu ve 4’e denk gelen ipucunu sesli söyle, sonra hedefi gizle.' : 'Ortadaki 4’e uyan bir ipucu ver. İstersen çarkı yine çevir.') : 'Çarkı çevir, istediğin an durdur. Sonra perdeyi açıp hedefe bak.';
      };
      function opened(o) { toggle.textContent = o ? 'Perdeyi kapat' : 'Perdeyi aç'; if (o && !busy) seenOpen = true; sync(); }
      let saved = game.target;
      dial = Dial({
        target: game.target, spin: true, open: false,
        onSpin(t, b) {
          if (b) { if (!busy) { busy = true; seenOpen = false; } sync(); return; }
          const was = busy; busy = false;
          G.setTarget(game, t);
          if (dial && dial.isOpen()) seenOpen = true;
          if (was || game.target !== saved) { saved = game.target; save('game', game); }
          sync();
        },
        onToggle: opened
      });
      input.oninput = () => { go.textContent = input.value.trim() ? 'Hedefi gizle' : 'Sesli söyleyeceğim'; };
      input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
      const swap = !game.swapped && game.cards.length > 1 && dugme('Kartı değiştir', () => {
        if (!G.swap(game)) return;
        markSeen(); save('game', game); ends.guncelle(game.card); swap.remove();
      }, 'bos');
      goster('o' + game.giver, h('div', { class: 'it' },
        ust(`${game.players[game.giver]} ipucu veriyor`, tur()), dial, ends,
        h('div', { class: 'yan' }, toggle, swap), hint, serbest ? null : input), go);
      if (!serbest) app.className = 'dar';
      sync();
    },

    // --- 6. Tahmin ---
    guess() {
      let value = 50;
      const go = dugme('Tahmin et', step(() => G.makeGuess(game, value)));
      go.disabled = true;
      const dial = Dial({ target: null, guess: 50, aim: true, onAim(v) { value = v; go.disabled = false; } });
      goster('o' + (1 - game.giver), h('div', { class: 'it' },
        ust(`${game.players[1 - game.giver]} tahmin ediyor`, tur()),
        h('div', { class: 'ipucu' }, h('p', {}, game.clue ? `${game.players[game.giver]} diyor ki` : `${game.players[game.giver]} ${game.serbest ? 'soruyu yüz yüze soruyor' : 'ipucunu sesli söylüyor'}`),
          game.clue && h('b', {}, game.clue)),
        dial, game.serbest ? null : uclar(game.card), h('p', { class: 'kucuk orta-yazi' }, 'İbreyi parmağınla çevir.')), go);
    },

    // --- 7. Açılış ---
    reveal() {
      const r = game.history[game.history.length - 1];
      const text = { 4: 'Tam isabet!', 3: 'Çok yakın!', 2: 'Fena değil', 0: 'Bu sefer olmadı' }[r.points];
      const sonuc = h('div', { class: 'sonuc gizli', role: 'status' }, h('h2', {}, text), h('p', {}, r.points ? `+${r.points} puan` : 'Puan yok'));
      const dial = Dial({ target: r.target, guess: r.guess, open: false });
      goster('ortak', h('div', { class: 'it' },
        ust('Tur ' + tur(), `${G.score(game)} puan`),
        h('div', { class: 'ipucu' }, h('p', {}, `${game.players[r.giver]} ${r.clue ? 'demişti ki' : game.serbest ? 'sordu, ' + game.players[1 - r.giver] + ' tahmin etti' : 'sesli söylemişti'}`), r.clue && h('b', {}, r.clue)),
        dial, r.card && uclar(r.card), sonuc),
        dugme(game.round < G.ROUNDS ? 'Sıradaki tur' : 'Sonucu gör', step(() => G.next(game))));
      later(400, () => dial.setOpen(true));
      later(1300, () => { sonuc.classList.remove('gizli'); sonuc.classList.add('patla'); buzz(r.points || 1); });
    },

    // --- 8. Bitiş ---
    done() {
      const s = G.score(game);
      const text = s >= 34 ? 'Resmen aynı kafa.' : s >= 26 ? 'Birbirinizin aklını okuyorsunuz.' : s >= 17 ? 'Aynı frekansa yakınsınız.' : s >= 8 ? 'Arada parazit var.' : 'Zıt kutuplar birbirini çeker.';
      const by = i => game.history.filter(x => x.giver !== i).reduce((t, x) => t + x.points, 0);
      goster('ortak', h('div', { class: 'it' },
        h('div', { class: 'buyuksayi' }, String(s), h('span', {}, ' / 40')),
        h('h2', { class: 'orta-yazi' }, text),
        isRecord && h('p', { class: 'orta-yazi' }, 'Yeni rekorunuz!'),
        h('p', { class: 'kucuk orta-yazi' }, `Tahminlerden gelen puan: ${game.players[0]} ${by(0)}, ${game.players[1]} ${by(1)}`),
        !isRecord && load(bestKey(), 0) > 0 && h('p', { class: 'kucuk orta-yazi' }, `Rekorunuz: ${load(bestKey(), 0)}/40`),
        h('div', { class: 'liste' }, game.history.map((x, i) => h('div', { class: 'satir' },
          h('span', {}, h('b', {}, x.card ? x.clue || 'Sesli ipucu' : `Tur ${i + 1}`),
            h('small', {}, x.card ? `${x.card[0]} ↔ ${x.card[1]}` : `${game.players[1 - x.giver]} tahmin etti`)),
          h('span', { class: 'puan' }, String(x.points)))))),
        dugme('Bir daha oyna', () => { game = game.serbest ? G.newGame(game.players, [], [], true) : G.newGame(game.players, pool().length ? pool() : game.cards, load('seen', [])); save('game', game); render(); }),
        dugme('Ana ekran', back, 'bos'));
    }
  };

  function back() {
    if (screen === 'home') return false;
    if (screen === 'game' && game && game.phase === 'done') game = null;
    screen = 'home'; render();
    return true;
  }
  window.onAppBack = back; // Android geri tuşu

  function render() {
    if (screen === 'home') home();
    else if (screen === 'decks') decksScreen();
    else if (screen === 'cark') carkScreen();
    else if (screen === 'cards') cards();
    else phases[game.phase]();
  }
  render();
})();
