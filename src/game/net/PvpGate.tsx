'use no memo'; // lê o estado mutável do duelo e da sala
/** Duelo fora da tela do mundo: convite e sala de batalha em qualquer menu, e a entrada na tela de arena. */
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { DuelPanel } from '@/game/world/DuelPanel';
import { listSlots } from '@/game/state/saveState';
import { getSession } from '@/game/state/session';
import { getStoryCharacterId } from '@/game/state/questState';
import { DEFAULT_CHARACTER_ID, getStoryCharacter } from '@/game/story/characters';
import { online, setMyState } from './online';
import { duel } from './pvp';

const nothing = () => {};

export function PvpGate() {
  const router = useRouter();
  const path = usePathname();
  const [, redraw] = useState(0);
  const launched = useRef(0);
  const saved = useRef(DEFAULT_CHARACTER_ID);
  const on = online.status === 'on';
  // Sem mundo aberto, luto com o personagem do último save (e os outros ficam sabendo qual é).
  useEffect(() => {
    if (on)
      listSlots(10).then((list) => {
        const last = list.filter((d) => !!d).sort((a, b) => b!.savedAt - a!.savedAt)[0];
        saved.current = last?.characterId ?? DEFAULT_CHARACTER_ID;
      }).catch(() => {});
  }, [on]);
  useEffect(() => {
    const timer = setInterval(() => {
      redraw((n) => n + 1);
      if (online.status !== 'on') return;
      const mine = getSession() ? getStoryCharacterId() : saved.current;
      if (path !== '/world' && path !== '/battle') setMyState({ char: mine });
      if (duel.mode === 'map' || !duel.with || duel.at === launched.current || path === '/battle') return;
      launched.current = duel.at;
      const foe = online.peers.get(duel.foes[0])?.char ?? DEFAULT_CHARACTER_ID;
      const params = { pvp: duel.mode, p1: getStoryCharacter(mine).fighter, p2: getStoryCharacter(foe).fighter, p2Control: 'human' };
      router.push({ pathname: '/battle', params } as never);
    }, 200);
    return () => clearInterval(timer);
  }, [path, router]);
  if (!on || path === '/world' || path === '/battle') return null;
  return <DuelPanel outside chips={path === '/online'} onStart={nothing} onRaid={nothing} />;
}
