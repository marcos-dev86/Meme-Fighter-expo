/** Chefe em grupo: vagas, saída do líder, golpes e a cópia do chefe nos aliados. `node tests/unit/multiplayer/grupo.test.mjs` */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const { RAID_MAX, createRaids, packFighter, applyFighter, createPuppet, hurtBoss, pickTarget } = require('../../../src/game/net/raid.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');

const setup = () => {
  const log = [];
  const all = ['a', 'b', 'c', 'd', 'e', 'f'];
  const r = createRaids((to, e) => log.push({ to, ...e }), () => all);
  return { r, log, last: (to) => log.filter((x) => x.to === to).at(-1) };
};

describe('sala do chefe', () => {
  it('cabe 5, o sexto fica de fora', () => {
    const s = setup();
    s.r.handle('a', 'open', { boss: 'boss_main' });
    for (const p of ['b', 'c', 'd', 'e', 'f']) s.r.handle(p, 'join');
    assert.equal(s.r.current().members.length, RAID_MAX);
    assert.equal(s.last('f').ev, 'end');
    assert.deepEqual(s.r.peers('f'), []);
    assert.equal(s.r.peers('a').length, 4);
  });
  it('só o líder encerra; aliado que sai não derruba a luta; líder que sai encerra sem vencedor', () => {
    const s = setup();
    s.r.handle('a', 'open', { boss: 'boss_main' });
    s.r.handle('b', 'join');
    s.r.handle('b', 'end', { win: true });
    assert.ok(s.r.current());
    s.r.handle('b', 'leave');
    assert.deepEqual(s.r.current().members, ['a']);
    s.r.handle('b', 'join');
    s.r.drop('a');
    assert.equal(s.r.current(), null);
    assert.equal(s.last('b').win, null);
  });
  it('golpe só de participante chega ao líder, com limite', () => {
    const s = setup();
    s.r.handle('a', 'open', { boss: 'boss_main' });
    s.r.handle('z', 'hit', { dmg: 10 });
    assert.ok(!s.log.some((x) => x.ev === 'hit'));
    s.r.handle('b', 'join');
    s.r.handle('b', 'hit', { dmg: 1e9, st: 'x' });
    assert.deepEqual([s.last('a').ev, s.last('a').dmg, s.last('a').st], ['hit', 5000, []]);
  });
});

describe('cópia do chefe', () => {
  it('o golpe do chefe acerta uma vez por aparelho e um novo golpe vale de novo', () => {
    const real = createFighter('ninja', 1);
    const copy = createFighter('ninja', 1);
    const mem = createPuppet();
    real.startAttack('flash');
    real.update(100, 6);
    applyFighter(copy, packFighter(real), mem);
    assert.ok(copy.getActiveHitbox());
    copy.resolveAttackDamage();
    applyFighter(copy, packFighter(real), mem);
    assert.equal(copy.currentAttack.hasHit, true);
    real.currentAttack = null;
    real.setState('idle');
    real.startAttack('flash');
    real.update(100, 6);
    applyFighter(copy, packFighter(real), mem);
    assert.equal(copy.currentAttack.hasHit, false);
  });
  it('pacote perdido na janela do golpe ainda acerta', () => {
    const real = createFighter('ninja', 1);
    const copy = createFighter('ninja', 1);
    const mem = createPuppet();
    real.startAttack('flash');
    applyFighter(copy, packFighter(real), mem);
    real.update(100, 6);
    real.update(120, 7);
    applyFighter(copy, packFighter(real), mem);
    assert.ok(copy.getActiveHitbox());
  });
  it('golpe de aliado tira vida sem interromper o ataque do chefe', () => {
    const boss = createFighter('ninja', 1);
    boss.startAttack('strong');
    hurtBoss(boss, 10, []);
    assert.equal(boss.health, boss.maxHealth - 10);
    assert.ok(boss.currentAttack);
    hurtBoss(boss, 9999, []);
    assert.equal(boss.isKO, true);
  });
  it('persegue quem está de pé, sem ficar trocando', () => {
    const a = { x: 100, isKO: false };
    const b = { x: 500, isKO: false };
    assert.equal(pickTarget({ x: 450 }, [a, b], null), b);
    assert.equal(pickTarget({ x: 290 }, [a, b], b), b);
    b.isKO = true;
    assert.equal(pickTarget({ x: 450 }, [a, b], b), a);
  });
});

describe('status do lutador na rede', () => {
  it('o boneco mostra os status do dono e para de mostrar quando acabam, sem tirar vida sozinho', () => {
    const real = createFighter('dogge', 0.8);
    const copy = createFighter('dogge', 0.8);
    const mem = createPuppet();
    real.applyStatus('burn', 3000);
    applyFighter(copy, packFighter(real), mem);
    assert.ok(copy.hasStatus('burn'));
    real.status = {};
    copy.status.freeze = 999; // posto por um golpe daqui: vale o que o dono disser
    applyFighter(copy, packFighter(real), mem);
    assert.deepEqual(copy.status, {});
    applyFighter(copy, { ...packFighter(real), st: [['constructor', 10], ['burn', -1]] }, mem);
    assert.deepEqual(copy.status, {});
  });
});
