const test = require('node:test'), assert = require('node:assert');
const G = require('../app/assets/game.js');
const { GENEL, BIZ } = require('../app/assets/cards.js');
const C = n => Array.from({ length: n }, (_, i) => ['L' + i, 'R' + i]);
const start = (cards = C(30), seen = []) => G.newGame(['A', 'B'], cards, seen);

test('puan sınırları', () => {
  for (const [g, p] of [[50, 4], [52.5, 4], [52.6, 3], [57.5, 3], [42.4, 2], [62.5, 2], [62.6, 0], [0, 0]])
    assert.equal(G.points(50, g), p, String(g));
});
test('hedef aralığı', () => {
  assert.equal(G.newTarget(() => 0), 5);
  assert.ok(G.newTarget(() => 0.9999) <= 95);
});
test('tam oyun: roller değişir, 10 turda biter', () => {
  const s = start(); const givers = [];
  for (let i = 0; i < 10; i++) {
    assert.equal(s.phase, 'handoffGiver'); givers.push(s.giver);
    G.showTarget(s); G.giveClue(s, '  çay '); assert.equal(s.clue, 'çay');
    G.startGuess(s); G.makeGuess(s, s.target); assert.equal(s.phase, 'reveal');
    G.next(s);
  }
  assert.equal(s.phase, 'done'); assert.equal(G.score(s), 40);
  assert.deepEqual(givers, [0, 1, 0, 1, 0, 1, 0, 1, 0, 1]);
  assert.equal(new Set(s.history.map(h => h.card[0])).size, 10);
});
test('çift dokunuş iki kez saymaz', () => {
  const s = start(); G.showTarget(s); G.giveClue(s, ''); G.startGuess(s);
  G.makeGuess(s, 10); G.makeGuess(s, 20); assert.equal(s.history.length, 1);
  G.next(s); G.next(s); assert.equal(s.round, 2);
});
test('kart değiştirme turda bir kez, hedef sabit', () => {
  const s = start(); G.showTarget(s); const c = s.card, t = s.target;
  assert.ok(G.swap(s)); assert.notDeepEqual(s.card, c); assert.equal(s.target, t);
  assert.ok(!G.swap(s));
});
test('az kartla oyun çökmez', () => {
  for (const n of [1, 3]) {
    const s = start(C(n));
    for (let i = 0; i < 10; i++) { G.showTarget(s); G.swap(s); assert.ok(s.card); G.giveClue(s, ''); G.startGuess(s); G.makeGuess(s, 1); G.next(s); }
    assert.equal(s.phase, 'done');
  }
});
test('görülmeyen kartlar önce', () => {
  const cards = C(20), seen = cards.slice(0, 10).map(G.key);
  const s = start(cards, seen);
  const first = [s.card, ...s.deck.slice(0, 9)];
  assert.ok(first.every(c => !seen.includes(G.key(c))));
});
test('devam edince hedef kapalı gelir', () => {
  const s = start(); G.showTarget(s);
  assert.equal(G.resume(JSON.parse(JSON.stringify(s))).phase, 'handoffGiver');
  G.giveClue(s, 'x'); G.startGuess(s);
  assert.equal(G.resume(s).phase, 'handoffGuesser');
});
test('bozuk kayıt yok sayılır', () => {
  assert.equal(G.resume(null), null); assert.equal(G.resume({ phase: 'x' }), null);
});
test('kartlar: en az 150, tekrarsız, kısa', () => {
  const all = [...GENEL, ...BIZ];
  assert.ok(all.length >= 150, String(all.length));
  assert.equal(new Set(all.map(c => [...c].sort().join('|'))).size, all.length);
  for (const c of all) { assert.equal(c.length, 2); for (const x of c) assert.ok(x && x.length <= 30, x); }
});
test('hedefi yalnız ipucu aşamasında çark belirler', () => {
  const s = start(); const t0 = s.target;
  G.setTarget(s, 33); assert.equal(s.target, t0);
  G.showTarget(s); G.setTarget(s, 33.3); assert.equal(s.target, 33.3);
  G.setTarget(s, 130); assert.equal(s.target, 95); G.setTarget(s, NaN); assert.equal(s.target, 95);
  G.giveClue(s, 'x'); G.setTarget(s, 50); assert.equal(s.target, 95);
});
test('kartsız oyun: sıra, puan ve bitiş aynı, kart yok', () => {
  const s = G.newGame(['A', 'B'], [], [], true);
  const givers = [];
  for (let i = 0; i < 10; i++) {
    assert.equal(s.card, null); givers.push(s.giver);
    G.showTarget(s); assert.ok(!G.swap(s)); G.setTarget(s, 40);
    G.giveClue(s, ''); G.startGuess(s); G.makeGuess(s, i % 2 ? 40 : 45); G.next(s);
  }
  assert.equal(s.phase, 'done'); assert.equal(G.score(s), 35);
  assert.deepEqual(givers, [0, 1, 0, 1, 0, 1, 0, 1, 0, 1]);
});
test('kartsız oyun kayıttan devam eder, kartlı oyunda kart şart', () => {
  const s = G.newGame(['A', 'B'], [], [], true); G.showTarget(s);
  const k = G.resume(JSON.parse(JSON.stringify(s)));
  assert.equal(k.phase, 'handoffGiver'); assert.equal(k.serbest, true);
  const c = start(); c.card = null; assert.equal(G.resume(c), null);
});
