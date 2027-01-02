/** Aparência que os outros veem (skin, chapéu, capa, arma, escudo, pose, efeitos e pulo). Vem de outro aparelho: só vale o que o jogo conhece. */
import { COSMETIC_BY_ID, COSMETIC_SLOTS } from '@/game/cosmetics/cosmeticDefs';
import { GEAR, type GearDef } from '@/game/items/gearDefs';
import type { AttackType } from '@/game/battle/Fighter';
import type { EffectName } from '@/game/battle/SpriteEffect';
import type { Equipped } from '@/game/state/cosmeticsState';
import type { BoatDir } from '@/game/world/FerryBoats';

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

const own = (o: object, k: unknown): k is string => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

/** O que está nas mãos: id da arma e do escudo. */
export type Hold = { w: string | null; s: string | null };
export const holdOf = (g: { weapon: GearDef | null; shield: GearDef | null }): Hold => ({ w: g.weapon?.id ?? null, s: g.shield?.id ?? null });

export function gearOf(v: unknown): { weapon: GearDef | null; shield: GearDef | null } {
  const h = v as Partial<Hold> | undefined;
  const pick = (id: unknown, kind: GearDef['kind']) => (own(GEAR, id) && GEAR[id].kind === kind ? GEAR[id] : null);
  return { weapon: pick(h?.w, 'weapon'), shield: pick(h?.s, 'shield') };
}

/** Efeito avulso (item usado, suprema): `[quando, o quê]`. */
export type Cue = [number, string];
const EFFECT_NAMES: readonly EffectName[] = ['item_heal', 'item_attack', 'item_haste', 'item_guard', 'charge_up', 'bomb'];

export function safeCue(v: unknown): [number, EffectName] | null {
  if (!Array.isArray(v) || !Number.isFinite(v[0]) || !EFFECT_NAMES.includes(v[1] as EffectName)) return null;
  return [v[0] as number, v[1] as EffectName];
}
/** Partículas de uma suprema: `[quando, 'r,g,b']`. */
export function safeBurst(v: unknown): [number, string] | null {
  if (!Array.isArray(v) || !Number.isFinite(v[0]) || typeof v[1] !== 'string' || !/^\d{1,3},\d{1,3},\d{1,3}$/.test(v[1])) return null;
  return [v[0] as number, v[1]];
}
/**
 * Cada efeito toca uma vez. O primeiro pacote só marca o ponto de partida (quem chega não vê efeito antigo);
 * passe 0 quando o pacote não traz efeito.
 */
export function newCue(mem: { last?: number }, seq: number): boolean {
  const fresh = mem.last !== undefined && seq > mem.last;
  mem.last = Math.max(seq, mem.last ?? 0);
  return fresh;
}

/** O que o outro está fazendo no mapa: lado, golpe, carga, escudo, dor, barco e o último item usado. */
export type Act = { d: 1 | -1; a?: AttackType; p?: 'windup' | 'swing'; c?: boolean; g?: boolean; h?: boolean; b?: BoatDir; x?: Cue };

export function safeAct(v: unknown): Act | null {
  const a = v as Partial<Act> | undefined;
  if (!a || (a.d !== 1 && a.d !== -1)) return null;
  const one = <T extends string>(x: unknown, all: readonly T[]) => (all.includes(x as T) ? (x as T) : undefined);
  return {
    d: a.d,
    a: one(a.a, ['flash', 'strong', 'ultimate'] as const),
    p: one(a.p, ['windup', 'swing'] as const),
    c: a.c === true,
    g: a.g === true,
    h: a.h === true,
    b: one(a.b, ['up', 'down', 'left', 'right'] as const),
    x: safeCue(a.x) ?? undefined,
  };
}
