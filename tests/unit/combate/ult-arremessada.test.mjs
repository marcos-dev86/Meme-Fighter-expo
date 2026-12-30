/** A ult voa para frente até sair da tela e acerta uma vez. */
import { createRequire } from 'node:module';
import { it } from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');

it('o projétil avança, não usa a caixa corpo a corpo e some fora da arena', () => {
  const f = createFighter('dogge', 1);
  f.x = 100;
  f.facing = 1;
  f.energy = f.maxEnergy;
  assert.ok(f.startAttack('ultimate'));
  for (let i = 0; i < 300 && !f.ultShot; i++) f.update(16, 1);
  assert.ok(f.ultShot);
  assert.equal(f.getActiveHitbox(), null);
  const start = f.getShotBox().x1;
  f.update(16, 1);
  assert.ok(f.getShotBox().x1 > start);
  f.resolveAttackDamage(f.ultShot.attack);
  assert.equal(f.getShotBox(), null); // já acertou
  for (let i = 0; i < 300; i++) f.update(16, 1);
  assert.equal(f.ultShot, null);
});
