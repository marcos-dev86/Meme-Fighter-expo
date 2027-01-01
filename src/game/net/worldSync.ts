/** Visita ao mundo de outro jogador: o mapa, os inimigos e o relógio são do host; o progresso é o do meu save. */
import { listSlots, startVisitSession, type SaveData } from '@/game/state/saveState';

/** Sessão de visita: saveGame grava o progresso no meu save, sem mudar onde eu estava no meu mundo. */
export const VISIT_SLOT = -1;
export type MySave = { slot: number; data: SaveData };

/** Meus mundos salvos, o jogado por último primeiro. */
export async function mySaves(): Promise<MySave[]> {
  const slots = await listSlots(10);
  return slots.flatMap((data, slot) => (data ? [{ slot, data }] : [])).sort((a, b) => b.data.savedAt - a.data.savedAt);
}

export function startVisit(world: Pick<SaveData, 'difficulty' | 'player'>, mine: MySave) {
  startVisitSession(mine.slot, mine.data, world);
}
