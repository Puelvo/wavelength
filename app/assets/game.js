// Oyun kuralları: ekrandan bağımsız, node ile test edilir.
(function (root) {
  const ROUNDS = 10;
  const BANDS = [[2.5, 4], [7.5, 3], [12.5, 2]];
  const key = c => c[0] + '|' + c[1];

  function points(target, guess) {
    const d = Math.abs(target - guess) - 1e-9;
    const band = BANDS.find(b => d <= b[0]);
    return band ? band[1] : 0;
  }
  const newTarget = (rng = Math.random) => Math.round((5 + rng() * 90) * 10) / 10;

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function draw(s) {
    if (s.serbest) return; // kartsız oyun: soruyu oyuncular yüz yüze sorar
    if (!s.deck.length) {
      const rest = s.cards.filter(c => !s.card || key(c) !== key(s.card));
      s.deck = shuffle(rest.length ? rest : s.cards);
    }
    s.card = s.deck.shift();
  }
  function deal(s) {
    draw(s);
    s.target = newTarget();
    s.clue = ''; s.guess = null; s.swapped = false;
    s.phase = 'handoffGiver';
  }
  function newGame(players, cards, seen = [], serbest = false) {
    const old = new Set(seen);
    const s = {
      players, cards, serbest, card: null, round: 1, giver: 0, history: [],
      deck: [...shuffle(cards.filter(c => !old.has(key(c)))), ...shuffle(cards.filter(c => old.has(key(c))))]
    };
    deal(s);
    return s;
  }
  function showTarget(s) { if (s.phase === 'handoffGiver') s.phase = 'clue'; }
  function swap(s) {
    if (s.phase !== 'clue' || s.swapped || s.cards.length < 2) return false;
    draw(s); s.swapped = true;
    return true;
  }
  // Çarkı ipucu veren çevirir; hedef çarkın durduğu yerdir.
  function setTarget(s, t) {
    if (s.phase === 'clue' && Number.isFinite(t)) s.target = Math.max(5, Math.min(95, t));
  }
  function giveClue(s, text) {
    if (s.phase !== 'clue') return;
    s.clue = String(text).trim(); s.phase = 'handoffGuesser';
  }
  function startGuess(s) { if (s.phase === 'handoffGuesser') s.phase = 'guess'; }
  function makeGuess(s, g) {
    if (s.phase !== 'guess') return;
    s.guess = g;
    s.history.push({ card: s.card, target: s.target, guess: g, clue: s.clue, giver: s.giver, points: points(s.target, g) });
    s.phase = 'reveal';
  }
  function next(s) {
    if (s.phase !== 'reveal') return;
    if (s.round >= ROUNDS) { s.phase = 'done'; return; }
    s.round++; s.giver = 1 - s.giver;
    deal(s);
  }
  const score = s => s.history.reduce((t, h) => t + h.points, 0);

  // Kayıttan dönüşte telefonu kimin tuttuğu bilinmez: gizli ekranlar el değiştirme ekranına döner.
  function resume(s) {
    const ok = ['handoffGiver', 'clue', 'handoffGuesser', 'guess', 'reveal'];
    if (!s || !ok.includes(s.phase) || (!s.card && !s.serbest) || !s.history) return null;
    if (s.phase === 'clue') s.phase = 'handoffGiver';
    if (s.phase === 'guess') s.phase = 'handoffGuesser';
    return s;
  }

  const api = { ROUNDS, BANDS, key, points, newTarget, newGame, showTarget, setTarget, swap, giveClue, startGuess, makeGuess, next, score, resume };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(this);
