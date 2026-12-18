(function () {
  const app = document.getElementById('app');
  const G = window.Game, { GENEL, BIZ } = window.Cards;

  // --- Kayıt ---
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  let names = load('names', ['', '']);
  let decks = load('decks', { genel: true, biz: true, kendi: true });
  let own = load('own', []);
  let game = G.resume(load('game', null));
  let screen = 'home', isRecord = false;

  const buzz = n => { try { window.Native && window.Native.buzz(n); } catch (_) {} };

  // --- DOM yardımcısı: metin her zaman textContent ile girer ---
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const k in props || {}) {
      if (k === 'class') e.className = props[k];
      else if (k in e) e[k] = props[k];
      else e.setAttribute(k, props[k]);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
    return e;
  }
  const btn = (text, onclick, cls = 'primary') => h('button', { type: 'button', class: cls, onclick }, text);
  const who = i => h('span', { class: 'who p' + i }, game.players[i]);
  const ends = c => h('div', { class: 'ends' }, h('div', {}, h('span', {}, '← ' + c[0])), h('div', {}, h('span', {}, c[1] + ' →')));
  const bar = () => h('div', { class: 'row between mute' },
    h('span', {}, `Tur ${game.round}/${G.ROUNDS}`), h('span', {}, `${G.score(game)} puan`));

  function show(...kids) { app.replaceChildren(...kids); window.scrollTo(0, 0); }
  function step(fn) {
    return () => {
      fn();
      if (game.phase === 'clue') {
        const k = G.key(game.card);
        save('seen', [...load('seen', []).filter(x => x !== k), k].slice(-400));
      }
      if (game.phase === 'done') finish(); else save('game', game);
      render();
    };
  }
  function finish() {
    const best = load('best', 0), s = G.score(game);
    isRecord = s > best;
    if (isRecord) save('best', s);
    localStorage.removeItem('game');
  }

  const pool = () => [...(decks.genel ? GENEL : []), ...(decks.biz ? BIZ : []), ...(decks.kendi ? own : [])];

  // --- Ekranlar ---
  function home() {
    const best = load('best', 0);
    const start = btn('Yeni oyun', () => {
      names = inputs.map(i => i.value.trim());
      save('names', names);
      game = G.newGame([names[0] || 'Birinci', names[1] || 'İkinci'], pool(), load('seen', []));
      save('game', game);
      screen = 'game'; render();
    }, game ? 'secondary' : 'primary');
    const inputs = [0, 1].map(i => h('input', { type: 'text', value: names[i] || '', maxLength: 14, placeholder: 'İsim', autocomplete: 'off' }));
    const warn = h('p', { class: 'mute' });
    const check = () => { start.disabled = !pool().length; warn.textContent = pool().length ? '' : 'Başlamak için kartı olan bir deste seç.'; };
    const deck = (k, label, n) => h('label', { class: 'deck' },
      h('input', { type: 'checkbox', checked: decks[k], onchange: e => { decks[k] = e.target.checked; save('decks', decks); check(); } }),
      h('span', {}, label), h('small', {}, n + ' kart'));
    check();
    show(h('div', { class: 'screen' },
      h('h1', {}, 'Aynı', h('br'), 'Kafa'),
      Dial({ target: 64 }),
      h('p', {}, 'Biriniz ipucu verir, diğeriniz ibreyi çevirir. Bakalım ne kadar aynı kafadasınız.'),
      best > 0 && h('p', { class: 'mute' }, `Rekorunuz: ${best}/40`),
      game && btn(`Devam et (tur ${game.round}/${G.ROUNDS})`, () => { game = G.resume(game); screen = 'game'; render(); }),
      h('div', { class: 'row' }, inputs.map((n, i) => h('label', { class: 'field p' + i }, `${i + 1}. oyuncu`, n))),
      h('div', {}, deck('genel', 'Genel', GENEL.length), deck('biz', 'Biz (ikinize özel)', BIZ.length), deck('kendi', 'Kendi kartlarımız', own.length)),
      warn, start,
      btn('Kendi kartlarımızı düzenle', () => { screen = 'cards'; render(); }, 'link'),
      h('details', {}, h('summary', {}, 'Nasıl oynanır?'), h('ol', {},
        h('li', {}, 'İpucu veren, kadrandaki renkli hedefi gizlice görür.'),
        h('li', {}, 'İki uç arasında tam o noktaya denk gelen bir ipucu yazar ya da söyler. Sayı ve yön söylemek yok.'),
        h('li', {}, 'Diğeri ibreyi çevirip tahmin eder. Yakınlığa göre 4, 3 veya 2 puan alırsınız.'),
        h('li', {}, 'Roller her tur değişir. 10 turda ortak puanınızı yükseltmeye çalışın.')))));
  }

  function cards() {
    const l = h('input', { type: 'text', maxLength: 30, autocomplete: 'off', placeholder: 'Örn. Annem kızar' });
    const r = h('input', { type: 'text', maxLength: 30, autocomplete: 'off', placeholder: 'Örn. Annem bayılır' });
    const msg = h('p', { class: 'mute', role: 'status' });
    const add = e => {
      e.preventDefault();
      const c = [l.value.trim(), r.value.trim()];
      if (!c[0] || !c[1]) { msg.textContent = 'İki ucu da doldur.'; return; }
      if ([...GENEL, ...BIZ, ...own].some(x => G.key(x) === G.key(c))) { msg.textContent = 'Bu kart zaten var.'; return; }
      own.unshift(c); save('own', own); cards();
    };
    show(h('div', { class: 'screen' },
      h('div', { class: 'row between' }, h('h2', {}, 'Kendi kartlarımız'), btn('Geri', back, 'link')),
      h('form', { class: 'screen', style: 'min-height:0;padding:0;width:100%', onsubmit: add },
        h('label', { class: 'field' }, 'Sol uç', l), h('label', { class: 'field' }, 'Sağ uç', r), msg,
        h('button', { type: 'submit', class: 'primary' }, 'Kartı ekle')),
      own.length ? h('ul', { class: 'history' }, own.map((c, i) => h('li', {}, h('span', {}, `${c[0]} ↔ ${c[1]}`),
        h('button', { type: 'button', class: 'link', 'aria-label': `${c[0]} ↔ ${c[1]} kartını sil`, onclick: () => { own.splice(i, 1); save('own', own); cards(); } }, 'Sil'))))
        : h('p', { class: 'mute' }, 'Henüz kart yok. Aranızdaki şakalardan iyi kart çıkar.')));
  }

  function handoff(i, text, action, fn) {
    show(h('div', { class: 'screen handoff p' + i },
      h('p', {}, `Tur ${game.round}/${G.ROUNDS}`), h('div', { class: 'grow' }),
      h('p', {}, 'Telefonu al,'), h('div', { class: 'big' }, game.players[i]), h('p', {}, text),
      h('div', { class: 'grow' }), btn(action, step(fn))));
  }

  const phases = {
    handoffGiver: () => handoff(game.giver, `İpucunu sen vereceksin. ${game.players[1 - game.giver]} ekrana bakmasın.`, 'Hedefi göster', () => G.showTarget(game)),
    clue() {
      const input = h('input', { type: 'text', maxLength: 40, autocomplete: 'off', enterkeyhint: 'done', placeholder: 'Bir kelime, isim, an…' });
      const go = btn('Sesli söyleyeceğim', step(() => G.giveClue(game, input.value)));
      input.oninput = () => { go.textContent = input.value.trim() ? 'Hedefi gizle' : 'Sesli söyleyeceğim'; };
      input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
      show(h('div', { class: 'screen' }, bar(), Dial({ target: game.target }), ends(game.card),
        !game.swapped && game.cards.length > 1
          ? btn('Kartı değiştir (1 hak)', () => { const v = input.value; step(() => G.swap(game))(); const n = app.querySelector('input'); n.value = v; n.oninput(); }, 'link')
          : null,
        h('label', { class: 'field p' + game.giver }, 'Kırmızı noktaya denk gelen ipucun', input),
        h('div', { class: 'grow' }), go));
    },
    handoffGuesser: () => handoff(1 - game.giver, 'Tahmin sırası sende.', 'İpucunu göster', () => G.startGuess(game)),
    guess() {
      let value = 50;
      const go = btn('Tahmin et', step(() => G.makeGuess(game, value)));
      go.disabled = true;
      show(h('div', { class: 'screen' }, bar(),
        h('div', { class: 'clue' }, h('p', { class: 'mute' }, who(game.giver), game.clue ? ' diyor ki' : ' ipucunu sesli söylüyor'),
          game.clue && h('div', { class: 'big' }, game.clue)),
        Dial({ cover: 'closed', guess: 50, onMove(v, tick) { value = v; go.disabled = false; if (tick) buzz(0); } }),
        ends(game.card), h('p', { class: 'mute clue' }, 'İbreyi parmağınla çevir.'),
        h('div', { class: 'grow' }), go));
    },
    reveal() {
      const r = game.history[game.history.length - 1];
      const text = { 4: 'Tam isabet!', 3: 'Çok yakın!', 2: 'Fena değil', 0: 'Bu sefer olmadı' }[r.points];
      show(h('div', { class: 'screen' }, bar(),
        h('div', { class: 'clue' }, h('p', { class: 'mute' }, who(r.giver), r.clue ? ' demişti ki' : ' sesli söylemişti'), r.clue && h('div', { class: 'big' }, r.clue)),
        Dial({ target: r.target, cover: 'opening', guess: r.guess }), ends(r.card),
        h('div', { class: 'result late', role: 'status' }, h('div', { class: 'big' }, text), h('p', { class: 'mute' }, r.points ? `+${r.points} puan` : 'Puan yok')),
        h('div', { class: 'grow' }), btn(game.round < G.ROUNDS ? 'Sıradaki tur' : 'Sonucu gör', step(() => G.next(game)))));
      setTimeout(() => buzz(r.points || 1), 800);
    },
    done() {
      const s = G.score(game);
      const text = s >= 34 ? 'Resmen aynı kafa.' : s >= 26 ? 'Birbirinizin aklını okuyorsunuz.' : s >= 17 ? 'Aynı frekansa yakınsınız.' : s >= 8 ? 'Arada parazit var.' : 'Zıt kutuplar birbirini çeker.';
      const by = i => game.history.filter(x => x.giver !== i).reduce((t, x) => t + x.points, 0);
      show(h('div', { class: 'screen' },
        h('div', { class: 'total' }, s, h('span', {}, ' / 40')),
        h('h2', {}, text), isRecord && h('p', {}, 'Yeni rekorunuz!'),
        h('p', { class: 'mute' }, 'Tahminlerden gelen puan: ', who(0), ` ${by(0)}, `, who(1), ` ${by(1)}`),
        btn('Bir daha oyna', () => { game = G.newGame(game.players, pool().length ? pool() : game.cards, load('seen', [])); save('game', game); render(); }),
        btn('Ana ekran', back, 'secondary'),
        h('ul', { class: 'history' }, game.history.map(x => h('li', {}, h('span', {}, x.clue || 'Sesli ipucu'), h('b', {}, x.points),
          h('small', {}, `${x.card[0]} ↔ ${x.card[1]}`))))));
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
    else if (screen === 'cards') cards();
    else phases[game.phase]();
  }
  render();
})();
