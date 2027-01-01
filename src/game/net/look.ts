/** Aparência que os outros veem: skin, chapéu, capa e o pulo no mapa. Vem de outro aparelho: só vale o que o jogo conhece. */
import { COSMETIC_BY_ID, COSMETIC_SLOTS } from '@/game/cosmetics/cosmeticDefs';
import type { Equipped } from '@/game/state/cosmeticsState';

/** `at`: relógio de quem pulou (só serve para saber que é um pulo novo); `ms` e `h`: duração e altura. */
export type Jump = { at: number; ms: number; h: number };

export function safeLook(v: unknown): Equipped {
  const look: Equipped = { hat: null, cape: null, skin: null };
  for (const slot of COSMETIC_SLOTS) {
    const id = (v as Partial<Equipped> | undefined)?.[slot];
    if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(COSMETIC_BY_ID, id) && COSMETIC_BY_ID[id].slot === slot) look[slot] = id;
  }
  return look;
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/** Altura do pulo (px, negativa = para cima) `elapsed` ms depois do início: a mesma curva do jogador local (sobe em 42% do tempo). */
export function jumpOffset(elapsed: number, jump: Jump): number {
  const ms = Math.min(Number(jump.ms) || 0, 2000);
  const h = Math.max(0, Math.min(Number(jump.h) || 0, 100));
  const p = ms > 0 ? elapsed / ms : 1;
  if (p <= 0 || p >= 1) return 0;
  return -h * (p < 0.42 ? ease(p / 0.42) : 1 - ease((p - 0.42) / 0.58));
}
