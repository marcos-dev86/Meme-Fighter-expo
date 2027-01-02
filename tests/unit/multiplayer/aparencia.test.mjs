/** Aparência recebida de outro aparelho e curva do pulo. `node tests/unit/multiplayer/aparencia.test.mjs` */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (/^(react-native|expo|@expo|react-native-|@react-native)/.test(req)) return stub();
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const L = require('../../../src/game/net/look.ts');
const nothing = { hat: null, cape: null, skin: null };

describe('aparência dos outros jogadores', () => {
  it('aceita só o que existe, no lugar certo', () => {
    assert.deepEqual(L.safeLook({ hat: 'hat_crown', cape: 'cape_gold', skin: 'skin_sombra' }), { hat: 'hat_crown', cape: 'cape_gold', skin: 'skin_sombra' });
    assert.deepEqual(L.safeLook({ hat: 'cape_gold', cape: 'nada', skin: '__proto__', extra: 1 }), nothing);
    assert.deepEqual(L.safeLook({ hat: 'toString' }), nothing);
    assert.deepEqual(L.safeLook(undefined), nothing);
  });
  it('o pulo sai do chão, chega no alto e volta', () => {
    const jump = { at: 1, ms: 420, h: 30 };
    assert.equal(L.jumpOffset(0, jump), 0);
    assert.equal(L.jumpOffset(420 * 0.42, jump), -30);
    assert.ok(L.jumpOffset(100, jump) < 0);
    assert.equal(L.jumpOffset(420, jump), 0);
    assert.equal(L.jumpOffset(99999, jump), 0);
  });
  it('valores absurdos não jogam o boneco para fora da tela', () => {
    assert.equal(L.jumpOffset(2000 * 0.42, { at: 1, ms: 1e9, h: 1e9 }), -100);
    assert.equal(L.jumpOffset(10, { at: 1, ms: 'x', h: 30 }), 0);
    assert.equal(L.jumpOffset(100, { at: 1, ms: 420, h: -50 }) === 0, true);
  });
});

describe('arma, escudo, pose e efeitos de quem está do outro lado', () => {
  it('só segura o que é arma ou escudo de verdade, na mão certa', () => {
    const g = L.gearOf({ w: 'w_axe', s: 'w_shield' });
    assert.deepEqual(L.holdOf(g), { w: 'w_axe', s: 'w_shield' });
    assert.deepEqual(L.holdOf(L.gearOf({ w: 'w_shield', s: 'w_axe' })), { w: null, s: null });
    assert.deepEqual(L.holdOf(L.gearOf({ w: 'toString', s: '__proto__' })), { w: null, s: null });
    assert.deepEqual(L.holdOf(L.gearOf(undefined)), { w: null, s: null });
  });
  it('a pose aceita só valores conhecidos', () => {
    assert.equal(L.safeAct(undefined), null);
    assert.equal(L.safeAct({ d: 7 }), null);
    const act = L.safeAct({ d: -1, a: 'strong', p: 'swing', c: true, g: 1, b: 'left', x: [5, 'item_heal'] });
    assert.deepEqual(act, { d: -1, a: 'strong', p: 'swing', c: true, g: false, h: false, b: 'left', x: [5, 'item_heal'] });
    const bad = L.safeAct({ d: 1, a: 'voar', p: 9, b: 'x', x: [5, 'constructor'] });
    assert.deepEqual([bad.a, bad.p, bad.b, bad.x], [undefined, undefined, undefined, undefined]);
    assert.equal(L.safeBurst([1, 'url(x)']), null);
    assert.deepEqual(L.safeBurst([1, '255,80,40']), [1, '255,80,40']);
  });
  it('cada efeito toca uma vez, e quem acabou de chegar não vê efeito antigo', () => {
    const late = {};
    assert.equal(L.newCue(late, 100), false); // já estava no primeiro pacote
    assert.equal(L.newCue(late, 100), false);
    assert.equal(L.newCue(late, 200), true);
    assert.equal(L.newCue(late, 200), false);
    const early = {};
    assert.equal(L.newCue(early, 0), false); // ninguém usou nada ainda
    assert.equal(L.newCue(early, 100), true); // o primeiro item já aparece
    assert.equal(L.newCue(early, 0), false);
    assert.equal(L.newCue(early, 100), false);
  });
});
