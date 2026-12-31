/**
 * Missões e NPCs no mundo compartilhado. Quem manda é o host: o visitante envia o que fez (conversa, porta, chegada a um
 * lugar, luta vencida, baú de missão, bandeira) e recebe de volta o estado das missões, que o host salva no mundo dele.
 * Módulo sem rede: online.ts entrega as mensagens.
 */
import { BUILDING_CONTENT } from '@/game/world/buildingContent';
import { WORLD_PICKUPS } from '@/game/world/pickups';
import { addCoins, addItem, isCollected, markCollected } from '@/game/state/playerState';
import {
  getMissionDef, getMissionList, getQuestStateSnapshot, isMissionAvailable, mirrorQuests, onQuestNotice,
  QUEST_BATTLE_DEFS, refreshMissions, reportCasinoWin, reportEnter, reportReach, reportTalk, reportVisit, setQuestStatus, takeQuestEvents,
  type QuestEvent, type SharedQuests,
} from '@/game/state/questState';
import { getChoiceOrder, getChoices, getFlags, hasFlag, mirrorStory, setFlag } from '@/game/state/storyFlags';
import { refreshIslandUnlocks } from '@/game/state/islandState';
import { getDayCount, getCycleMs, syncClock } from '@/game/state/timeState';

export type StoryEvent = QuestEvent | { t: 'flag'; id: string } | { t: 'pickup'; id: string };
export type StorySnapshot = { q: SharedQuests; f: string[]; c: Record<string, string>; o: string[]; p: string[] };
export type Clock = { ms: number; day: number };

/** Bandeiras e baús que as missões deste mundo esperam. */
function wanted() {
  const flags = new Set<string>();
  const pickups = new Set<string>();
  for (const m of getMissionList()) {
    if (m.secret) flags.add(`found:${m.id}`);
    const o = m.objective;
    if (o.kind === 'flag') flags.add(o.flag);
    if (o.kind === 'pickups') o.ids.forEach((id) => pickups.add(id));
    if (o.kind === 'chain')
      for (const step of o.steps) {
        if (step.kind === 'flag') flags.add(step.flag);
        if (step.kind === 'pickups') step.ids.forEach((id) => pickups.add(id));
      }
  }
  return { flags, pickups };
}

/** Pega o baú/esconderijo como se tivesse sido aqui: marca e entrega o que há nele. */
function collect(id: string) {
  if (isCollected(id)) return;
  markCollected(id);
  const floors = Object.values(BUILDING_CONTENT).flatMap((b) => [b.chest, b.upstairs?.chest, b.basement?.chest]);
  const loot = WORLD_PICKUPS.find((p) => p.id === id) ?? floors.find((c) => c?.id === id);
  if (loot?.coins) addCoins(loot.coins);
  if (loot?.itemId) addItem(loot.itemId, 1, true);
}

/* ---------------------------------- host ---------------------------------- */

export const clock = (): Clock => ({ ms: getCycleMs(), day: getDayCount() });

export function storySnapshot(): StorySnapshot {
  const { currentMissionId: _ignored, ...q } = getQuestStateSnapshot();
  return { q, f: getFlags(), c: getChoices(), o: getChoiceOrder(), p: [...wanted().pickups].filter(isCollected) };
}

/** Aplica no mundo do host o que um visitante fez. `refused`: avisos para devolver só a ele. Dados da rede: confere o tipo. */
export function hostStoryEvent(e: StoryEvent): { changed: boolean; refused: string[] } {
  const before = JSON.stringify(storySnapshot());
  const notices: string[] = [];
  const off = onQuestNotice((text) => notices.push(text));
  const id = 'id' in e && typeof e.id === 'string' && e.id.length < 60 ? e.id : '';
  // Escolhas da história não se perdem com a conversa do visitante: o dono do mundo ainda as recebe quando falar com o NPC.
  if (e.t === 'talk' && id) reportTalk(id);
  else if (e.t === 'enter' && id) reportEnter(id);
  else if (e.t === 'visit' && id) reportVisit(id, true);
  else if (e.t === 'reach' && Number.isFinite(e.x) && Number.isFinite(e.y)) reportReach(e.x, e.y);
  else if (e.t === 'casino') reportCasinoWin();
  else if (e.t === 'battle' && Object.prototype.hasOwnProperty.call(QUEST_BATTLE_DEFS, id)) {
    const def = getMissionDef(id);
    if (def && getMissionList().includes(def) && isMissionAvailable(def)) {
      addCoins(QUEST_BATTLE_DEFS[id].reward);
      setQuestStatus(id, 'completed');
      refreshIslandUnlocks();
    }
  } else if (e.t === 'flag' && wanted().flags.has(id)) setFlag(id);
  else if (e.t === 'pickup' && wanted().pickups.has(id)) {
    collect(id);
    refreshMissions();
  }
  off();
  const changed = JSON.stringify(storySnapshot()) !== before;
  return { changed, refused: changed ? [] : notices };
}

/* -------------------------------- visitante ------------------------------- */

let sent: Set<string> | null = null;
/** Ao entrar (ou reentrar) numa sala: a primeira cópia do host não paga prêmio. */
export function resetStory() {
  sent = null;
}

export function guestApply(s: StorySnapshot, at?: Clock) {
  if (at) syncClock(at.ms, at.day);
  if (!s) return;
  const first = !sent;
  if (!sent) {
    // O que já estava feito na chegada não conta como feito agora.
    const w = wanted();
    sent = new Set([...[...w.flags].filter(hasFlag), ...[...w.pickups].filter(isCollected)]);
  }
  mirrorStory(s.f, s.c, s.o);
  for (const id of s.p) {
    sent.add(id);
    if (!first) collect(id);
    else if (!isCollected(id)) markCollected(id);
  }
  s.f.forEach((f) => sent!.add(f));
  mirrorQuests(s.q, first);
}

/** O que o visitante fez desde a última chamada e o host precisa saber. */
export function guestEvents(): StoryEvent[] {
  const out: StoryEvent[] = takeQuestEvents();
  if (!sent) return out;
  const w = wanted();
  for (const id of w.flags)
    if (hasFlag(id) && !sent.has(id)) {
      sent.add(id);
      out.push({ t: 'flag', id });
    }
  for (const id of w.pickups)
    if (isCollected(id) && !sent.has(id)) {
      sent.add(id);
      out.push({ t: 'pickup', id });
    }
  return out;
}
