/** PvP no mundo aberto. Modo seguro: ligado ao entrar e ao morrer; o jogador só pode desligar. */
let safe = true;
const hits: number[] = [];
export const isSafe = () => safe;
export const disableSafe = () => void (safe = false);
export function enableSafe() {
  safe = true;
  hits.length = 0;
}
export const queueHit = (dmg: number, inDuel = false) => void ((inDuel || !safe) && hits.length < 20 && hits.push(Math.max(0, Math.min(Number(dmg) || 0, 250))));
export const takeHits = () => hits.splice(0);
/** Alcance do golpe (mesma regra no atacante e no host). */
export const inReach = (a: { x: number; y: number }, b: { x: number; y: number }, max = 56) => Math.hypot(a.x - b.x, a.y - b.y) <= max;

/** Situação do duelo neste aparelho (quem manda é o host). */
type Teams = [string[], string[]];
export type LobbyView = { leader: string; teams: Teams; ready: string[]; invited: string[]; mode?: string };
export const duel = { incoming: '', with: '', foes: [] as string[], out: false, lobby: null as LobbyView | null, notice: null as null | { ev: string; who: string; at: number },
  /** Última luta: onde é ('map', 'arena' ou 'versus'), os times, quando começou e quem venceu. */
  mode: 'map', teams: [[], []] as Teams, at: 0, result: null as boolean | null };
const clear = { with: '', foes: [] as string[], out: false };
export function onDuel(e: { ev: string; who: string; lobby?: LobbyView; teams?: Teams; mode?: string }, me: string) {
  if (e.ev === 'invite') duel.incoming = e.who;
  else if (e.ev === 'lobby') Object.assign(duel, { lobby: e.lobby, incoming: '' });
  else if (e.ev === 'left' || e.ev === 'kicked') duel.lobby = null;
  else if (e.ev === 'out') Object.assign(duel, { out: true, foes: [] });
  else if (e.ev === 'start') Object.assign(duel, { lobby: null, incoming: '', with: e.who, out: false, foes: e.teams![e.teams![0].includes(me) ? 1 : 0], mode: e.mode ?? 'map', teams: e.teams, at: Date.now(), result: null });
  else if (e.ev === 'won' || e.ev === 'lost') Object.assign(duel, clear, { result: e.ev === 'won' });
  else if (duel.incoming === e.who) duel.incoming = '';
  if (['declined', 'expired', 'cancelled', 'kicked', 'won', 'lost', 'busy'].includes(e.ev)) duel.notice = { ev: e.ev, who: e.who, at: Date.now() };
}
export function resetDuel() {
  Object.assign(duel, { ...clear, incoming: '', lobby: null, notice: null, mode: 'map', teams: [[], []], at: 0, result: null });
  hits.length = 0;
}
