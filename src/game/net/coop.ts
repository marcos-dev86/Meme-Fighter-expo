/** Liga a simulação de inimigos à sala. Só vale no mundo do host (o host nele, os visitantes na cópia). */
import type { EnemyManager } from '@/game/enemies/enemySim';
import { getSession } from '@/game/state/session';
import { coop, myId, online, sendEnemies, sendEnemyHit, sharedWorld } from './online';
import { VISIT_SLOT } from './worldSync';

let sent = 0;
/** Estou no mundo do host (o host nele, os visitantes na cópia)? */
export function inSharedWorld() {
  const s = getSession();
  return online.status === 'on' && !!s && (online.isHost ? sharedWorld() === s.createdAt && s.slot >= 0 : s.slot === VISIT_SLOT);
}
export function coopStep(enemies: EnemyManager) {
  const host = online.isHost;
  if (!inSharedWorld()) {
    enemies.others = [];
    enemies.onHit = null;
    coop.hits.length = 0;
    return enemies.applySnapshot([]);
  }
  enemies.self = myId();
  enemies.onHit = sendEnemyHit;
  for (const h of coop.hits.splice(0)) enemies.damageRemote(h.id, h.dmg, h.by);
  if (!host) return enemies.applySnapshot(Date.now() - coop.at < 600 ? coop.enemies : []);
  enemies.others = [...online.peers.values()].flatMap((p) => {
    const at = p.buffer[p.buffer.length - 1];
    return at && p.info?.visit ? [{ x: at.x + 15, y: at.y + 21 }] : [];
  });
  if (Date.now() - sent >= 100) {
    sent = Date.now();
    sendEnemies(enemies.snapshot());
  }
}
