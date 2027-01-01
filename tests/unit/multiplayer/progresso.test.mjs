/** Progresso individual: a visita grava no MEU save, sem tocar no lugar, na hora e nos outros slots. `node tests/unit/multiplayer/progresso.test.mjs` */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const store = new Map();
const AS = { getItem: async (k) => (store.has(k) ? store.get(k) : null), setItem: async (k, v) => { store.set(k, v); }, removeItem: async (k) => { store.delete(k); } };
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (/^(react-native|expo|@expo|react-native-)/.test(req)) return stub();
  if (req === '@react-native-async-storage/async-storage') return { __esModule: true, default: AS };
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const S = require('../../../src/game/state/saveState.ts');
const P = require('../../../src/game/state/playerState.ts');
const T = require('../../../src/game/state/timeState.ts');

const slot = (i) => JSON.parse(store.get(`meme_fighter_slot_${i + 1}_v2`) ?? 'null');
const host = { difficulty: 'hard', player: { x: 999, y: 888, facing: 'down' } };
let mine;
beforeEach(async () => {
  store.clear();
  mine = await S.createWorld(0, 'Meu', 'easy');
});

describe('visita ao mundo de outro jogador', () => {
  it('o que ganho lá fica no meu save; lugar, hora e dificuldade continuam os meus', async () => {
    S.startVisitSession(0, mine, host);
    P.addCoins(50, false);
    T.syncClock(700000, 9);
    assert.equal(await S.saveGame({ x: 1, y: 2, facing: 'up' }), true);
    const d = slot(0);
    assert.equal(d.playerState.coins, mine.playerState.coins + 50);
    assert.deepEqual(d.player, mine.player);
    assert.deepEqual(d.ext.time, mine.ext.time);
    assert.equal(d.difficulty, 'easy');
    assert.equal(d.name, 'Meu');
    assert.equal(d.createdAt, mine.createdAt);
    assert.equal(slot(1), null);
  });
  it('save apagado ou trocado durante a visita não é recriado nem sobrescrito', async () => {
    S.startVisitSession(0, mine, host);
    store.delete('meme_fighter_slot_1_v2');
    assert.equal(await S.saveGame({ x: 1, y: 2, facing: 'up' }), false);
    assert.equal(slot(0), null);
    const other = JSON.stringify({ ...mine, createdAt: mine.createdAt + 1, name: 'Outro' });
    store.set('meme_fighter_slot_1_v2', other);
    assert.equal(await S.saveGame({ x: 1, y: 2, facing: 'up' }), false);
    assert.equal(store.get('meme_fighter_slot_1_v2'), other);
  });
  it('abrir outro mundo encerra a visita, mesmo com uma gravação no meio', async () => {
    const second = await S.createWorld(1, 'Segundo', 'easy');
    S.startVisitSession(0, mine, host);
    P.addCoins(7, false);
    const pending = S.saveGame({ x: 1, y: 2, facing: 'up' });
    S.startSession(1, second);
    await pending;
    assert.equal(slot(0).playerState.coins, mine.playerState.coins + 7);
    await S.saveGame({ x: 3, y: 4, facing: 'up' });
    assert.equal(slot(0).playerState.coins, mine.playerState.coins + 7);
    assert.equal(slot(1).playerState.coins, second.playerState.coins);
  });
});
