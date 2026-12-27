/** Inimigos compartilhados: vida única, dificuldade por participante e posição do host. */
import { createRequire } from 'node:module';
import { it } from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const { EnemyManager } = require('../../../src/game/enemies/enemySim.ts');

const map = { width: 500, height: 500, tileSize: 32, getTile: () => 'grass' };
const make = () => new EnemyManager(map, 'medium');

it('mais participantes, mais vida efetiva; quem não bateu não conta', () => {
  const solo = make();
  const two = make();
  const id = solo.enemies[0].id;
  const max = solo.enemies[0].maxHp;
  solo.damageRemote(id, 4, 'a');
  two.damageRemote(id, 4, 'a');
  two.damageRemote(id, 4, 'b');
  assert.equal(solo.enemies[0].hp, max - 4);
  assert.equal(two.enemies[0].hp, max - 4 - 4 / 1.6);
});
it('o convidado adota a posição e a vida do host', () => {
  const m = make();
  const e = m.enemies[0];
  m.applySnapshot([[e.id, 100, 120, 0.5, 1, -1]]);
  assert.deepEqual([e.x, e.y, e.hp, e.mode], [100, 120, e.maxHp * 0.5, 'chase']);
  m.update(16, { x: 400, y: 400 }, false);
  assert.ok(Math.abs(e.x - 100) < 1 && Math.abs(e.y - 120) < 1);
});
it('quem ajudou ganha o prêmio; quem só olhou não ganha', () => {
  const helper = make();
  const watcher = make();
  const id = helper.enemies[0].id;
  helper.self = 'a';
  watcher.self = 'z';
  for (const m of [helper, watcher]) {
    m.damageRemote(id, 1, 'a');
    m.damageRemote(id, 500, 'b');
    m.damageRemote(id, 500, 'b');
  }
  assert.equal(helper.remoteKills.length, 1);
  assert.ok(helper.remoteKills[0].coins > 0);
  assert.equal(watcher.remoteKills.length, 0);
});
