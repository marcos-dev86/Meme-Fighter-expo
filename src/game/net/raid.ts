/**
 * Chefe em grupo (até 5). Quem desafia (o líder) roda o chefe no próprio aparelho; o host da sala só controla quem
 * participa e repassa as mensagens. Cada aparelho move o seu lutador, calcula os golpes que ele dá e os que leva.
 */
import type { Equipped } from '@/game/state/cosmeticsState';
import type { Cue, Hold } from './look';
import { STATUS_KINDS, type Fighter, type AttackType, type AttackPhase, type CharacterKey, type FighterState, type StatusKind } from '@/game/battle/Fighter';

export const RAID_MAX = 5;
/** Vida extra do chefe por aliado (fração da vida solo). */
export const RAID_HP_PER_ALLY = 0.7;
export const RAID_MS = 180000;

export type RaidInfo = { boss: string; leader: string; members: string[] };
export type RaidOp = 'open' | 'join' | 'leave' | 'end' | 'hit';
export type RaidData = { boss?: string; win?: boolean; dmg?: number; st?: [string, number][] };
export type RaidEvent =
  | { ev: 'info'; info: RaidInfo }
  | { ev: 'end'; boss: string; win: boolean | null }
  | { ev: 'hit'; from: string; dmg: number; st: [string, number][] };

/** Lado do host. `send` entrega a um jogador; `everyone` são todos na sala, host incluído. */
export function createRaids(send: (to: string, e: RaidEvent) => void, everyone: () => string[]) {
  let raid: RaidInfo | null = null;
  const tell = (e: RaidEvent) => everyone().forEach((p) => send(p, e));
  const show = () => raid && tell({ ev: 'info', info: { ...raid, members: [...raid.members] } });
  const end = (win: boolean | null) => {
    if (!raid) return;
    const { boss } = raid;
    raid = null;
    tell({ ev: 'end', boss, win });
  };
  const leave = (from: string) => {
    if (!raid?.members.includes(from)) return;
    if (raid.leader === from) return end(null); // sem líder não há chefe: ninguém ganha nem perde
    raid.members = raid.members.filter((p) => p !== from);
    show();
  };
  return {
    handle(from: string, op: RaidOp, data: RaidData = {}) {
      if (op === 'open') {
        const boss = String(data.boss ?? '').slice(0, 40);
        if (raid && raid.leader !== from) return send(from, { ev: 'info', info: raid }); // já há uma luta: não troca
        raid = { boss, leader: from, members: [from] };
        show();
      } else if (op === 'join') {
        if (!raid) return send(from, { ev: 'end', boss: '', win: null });
        if (!raid.members.includes(from) && raid.members.length >= RAID_MAX) return send(from, { ev: 'end', boss: raid.boss, win: null });
        if (!raid.members.includes(from)) raid.members.push(from);
        show();
      } else if (op === 'leave') leave(from);
      else if (op === 'end') {
        if (raid?.leader === from) end(typeof data.win === 'boolean' ? data.win : null);
      } else if (op === 'hit' && raid && raid.leader !== from && raid.members.includes(from)) {
        const dmg = Math.max(0, Math.min(Number(data.dmg) || 0, 5000));
        const st = (Array.isArray(data.st) ? data.st.slice(0, 4) : []).map(([k, ms]) => [String(k), Math.min(Number(ms) || 0, 10000)] as [string, number]);
        send(raid.leader, { ev: 'hit', from, dmg, st });
      }
    },
    drop: leave,
    /** Posição e pose: só entre participantes. */
    peers: (from: string) => (raid?.members.includes(from) ? raid.members.filter((p) => p !== from) : []),
    /** Para quem entra na sala com a luta já rolando. */
    current: () => raid,
  };
}

/* ---------- Estado neste aparelho ---------- */
export type FighterSnap = {
  n: number; c: CharacterKey; x: number; y: number; f: 1 | -1; s: FighterState; i: number; g: boolean; vy: number;
  hp: number; max: number; ko: boolean; sh: boolean; en: number; inv: number; ph: number;
  a: null | [number, AttackType, AttackPhase, number];
  u: null | [number, number, number, 1 | -1];
  /** Status em andamento (queimando, congelado...): quem manda é o dono do lutador. */
  st?: [string, number][];
};
/** `t` e `boss` só vêm do líder. */
/** `w` só no duelo de arena: força do lutador, para o outro aparelho calcular o dano que leva. */
export type Power = { s: number; f: number; u: number; d: number; c: number; p: unknown[] };
/** `l` cosméticos, `k` arma e escudo, `x` último item usado, `b` partículas da última suprema. */
export type RaidState = { p: FighterSnap; boss?: FighterSnap; t?: number; w?: Power; l?: Equipped; k?: Hold; x?: Cue; b?: Cue };

export const raid = {
  info: null as RaidInfo | null,
  result: null as null | { boss: string; win: boolean | null },
  hits: [] as { from: string; dmg: number; st: [string, number][] }[],
  states: new Map<string, { s: RaidState; at: number }>(),
};
export function onRaid(e: RaidEvent) {
  if (e.ev === 'hit') return void (raid.hits.length < 200 && raid.hits.push(e));
  if (e.ev === 'end') {
    if (raid.info && e.boss && raid.info.boss !== e.boss) return;
    raid.info = null;
    raid.result = { boss: e.boss, win: e.win };
  } else {
    raid.info = e.info;
    raid.result = null;
    for (const id of raid.states.keys()) if (!e.info.members.includes(id)) raid.states.delete(id);
  }
}
export function onRaidState(from: string, s: RaidState, now = Date.now()) {
  const old = raid.states.get(from);
  // canal sem ordem: pacote atrasado não volta o relógio
  if (!old || s.p.n > old.s.p.n || old.s.p.n - s.p.n > 200) raid.states.set(from, { s, at: now });
}
export function resetRaid() {
  Object.assign(raid, { info: null, result: null });
  raid.hits.length = 0;
  raid.states.clear();
}

/* ---------- Lutador <-> rede ---------- */
const attackSeq = new WeakMap<object, number>();
let attacks = 0;
let sent = 0;
const seqOf = (o: object) => attackSeq.get(o) ?? (attackSeq.set(o, ++attacks), attacks);
const round = (v: number) => Math.round(v * 10) / 10;

export function packFighter(f: Fighter): FighterSnap {
  const a = f.currentAttack;
  const u = f.ultShot;
  return {
    n: ++sent, c: f.characterKey, x: round(f.x), y: round(f.y), f: f.facing, s: f.state, i: f.frameIndex, g: f.isGrounded, vy: round(f.vy),
    hp: round(f.health), max: f.maxHealth, ko: f.isKO, sh: f.isShielding, en: Math.round(f.energy), inv: Math.round(f.invulnTimer), ph: f.phase,
    a: a ? [seqOf(a), a.type, a.phase, Math.round(a.timer)] : null,
    u: u ? [seqOf(u.attack), round(u.x), round(u.y), u.dir] : null,
    st: (Object.entries(f.status) as [StatusKind, number][]).filter(([, ms]) => ms > 0).map(([k, ms]) => [k, Math.round(ms)]),
  };
}

/** O que o aparelho lembra do boneco entre um pacote e outro (um golpe só acerta uma vez). */
export type Puppet = { n: number; attacks: Map<number, NonNullable<Fighter['currentAttack']>>; shown: Set<number> };
export const createPuppet = (): Puppet => ({ n: 0, attacks: new Map(), shown: new Set() });

/** Faz o boneco copiar o lutador de outro aparelho. Chame a cada quadro; `blend` suaviza o movimento. */
export function applyFighter(f: Fighter, s: FighterSnap, mem: Puppet, blend = 0.45) {
  const fresh = s.n !== mem.n;
  mem.n = s.n;
  const far = Math.abs(s.x - f.x) > 160;
  f.x += (s.x - f.x) * (far ? 1 : blend);
  f.y += (s.y - f.y) * (far ? 1 : blend);
  if (!fresh) return;
  if (s.ph >= 2 && f.phase < 2) f.enterPhase2(); // o golpe do chefe fica mais forte aqui também
  Object.assign(f, { facing: s.f, state: s.s, frameIndex: s.i, isGrounded: s.g, vy: s.vy, maxHealth: s.max, health: s.hp, isKO: s.ko, isShielding: s.sh, energy: s.en, invulnTimer: s.inv });
  // Boneco não roda os status (senão tiraria vida duas vezes): copia os do dono, e o que acabou some.
  f.status = Object.fromEntries((Array.isArray(s.st) ? s.st : []).filter(([k, ms]) => STATUS_KINDS.includes(k as StatusKind) && ms > 0));
  const attack = (seq: number, type: AttackType) => {
    let a = mem.attacks.get(seq);
    if (!a) {
      a = { type, phase: 'startup', timer: 0, hasHit: false };
      mem.attacks.set(seq, a);
      if (mem.attacks.size > 6) mem.attacks.delete(mem.attacks.keys().next().value!);
    }
    return a;
  };
  if (s.a) {
    const [seq, type, phase, timer] = s.a;
    const a = attack(seq, type);
    // pacote perdido bem na janela do golpe: ainda vale um quadro de "ativo"
    a.phase = phase === 'recovery' && !mem.shown.has(seq) ? 'active' : phase;
    a.timer = timer;
    if (a.phase === 'active') mem.shown.add(seq);
    f.currentAttack = a;
  } else f.currentAttack = null;
  if (s.u) {
    const [seq, x, y, dir] = s.u;
    f.ultShot = { attack: attack(seq, 'ultimate'), x, y, dir, box: f.getHurtbox() };
  } else f.ultShot = null;
}

/** Estados que o boneco ganhou com um golpe daqui (para o líder aplicar no chefe de verdade). */
export const newStatus = (before: Partial<Record<StatusKind, number>>, f: Fighter) =>
  (Object.entries(f.status) as [StatusKind, number][]).filter(([k, ms]) => ms > (before[k] ?? 0));

/** Golpe de um aliado no chefe de verdade: tira vida, mas não interrompe o chefe (senão 5 jogadores o travam). */
export function hurtBoss(boss: Fighter, dmg: number, st: [string, number][]) {
  if (boss.isKO || boss.invulnTimer > 0 || !(dmg > 0)) return;
  boss.health = Math.max(0, boss.health - dmg);
  boss.hitFlashTimer = 130;
  boss.hitFlashPower = 1;
  if (boss.health <= 0) {
    boss.isKO = true;
    boss.setState('ko');
    return;
  }
  // a duração já veio reduzida pela resistência do chefe
  for (const [kind, ms] of st) boss.applyStatus(kind as StatusKind, ms / (boss.statusDurationMult || 1));
}

/** Quem o chefe persegue: o mais perto entre os de pé, trocando só quando outro fica bem mais perto. */
export function pickTarget<T extends { x: number; isKO: boolean }>(boss: { x: number }, players: T[], current: T | null): T | null {
  const up = players.filter((p) => !p.isKO);
  if (!up.length) return null;
  const near = up.reduce((a, b) => (Math.abs(b.x - boss.x) < Math.abs(a.x - boss.x) ? b : a));
  return current && !current.isKO && up.includes(current) && Math.abs(current.x - boss.x) < Math.abs(near.x - boss.x) + 120 ? current : near;
}
