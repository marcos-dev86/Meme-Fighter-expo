'use no memo'; // lê o estado mutável de net/online
/** Outros jogadores dentro da cena. Redesenha só a si mesmo, nunca a tela do mundo. */
import { Fragment, useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { bodyFrame, hasPose, walkFrames } from '@/game/battle/sprites';
import { AuraEffect } from '@/game/battle/AuraEffect';
import { ShieldGif } from '@/game/battle/ShieldGif';
import { SpriteEffect, type EffectName } from '@/game/battle/SpriteEffect';
import { canHoldWeapon, getHandAnchor } from '@/game/battle/handAnchors';
import { HeldGear } from '@/game/items/HeldGear';
import { BoatImage, boatSize } from '@/game/world/FerryBoats';
import { getStoryCharacter } from '@/game/story/characters';
import { interpolate } from '@/game/net/hostCore';
import { gearOf, jumpOffset, newCue, safeAct, safeLook, type Jump } from '@/game/net/look';
import { CapeLayer, HatLayer, canWearCosmetics, getBodySprite, usesOriginalArt } from '@/game/cosmetics/CosmeticLayers';
import { useI18n } from '@/game/i18n/i18n';
import { online, setMyState, subscribe, syncWorld, myName, type Info } from '@/game/net/online';
import { saveGame } from '@/game/state/saveState';
import { disableSafe, isSafe } from '@/game/net/pvp';
import { getLevel } from '@/game/state/playerState';
import { getSession } from '@/game/state/session';

/** Quanto a etiqueta sobe para não cobrir o chapéu. */
const hatLift = (character: string, look?: Info['look']) => (look?.hat && canWearCosmetics(getStoryCharacter(character).fighter) ? 12 : 0);

/** Nick, nível, vida e energia sobre a cabeça. */
function Tag({ name, info, x, y }: { name: string; info?: Info; x: number; y: number }) {
  const bar = (v: number, color: string, id?: string) => (
    <View style={{ width: 40, height: 4, backgroundColor: '#000', marginTop: 1 }}>
      <View testID={id} style={{ width: `${Math.max(0, Math.min(v, 1)) * 100}%`, height: 4, backgroundColor: color }} />
    </View>
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 30, top: y - 48, width: 90, alignItems: 'center', zIndex: 7 }}>
      <Text numberOfLines={1} style={{ color: '#fff', fontSize: 9, fontWeight: '800', textShadowColor: '#000', textShadowRadius: 3 }}>{info ? `Lv.${info.lv} ${name}` : name}</Text>
      {info && bar(info.hp, '#e5484d', `hp-${name}`)}
      {info && bar(info.en, '#4cc9f0')}
    </View>
  );
}

export function RemotePlayers({ getPos, getInfo }: { getPos: () => { x: number; y: number }; getInfo: () => Pick<Info, 'hp' | 'en' | 'look' | 'hold' | 'act' | 'jump'> }) {
  const [, tick] = useState(0);
  useEffect(() => {
    setMyState({ char: getSession()?.characterId ?? '' });
    let beat = 0;
    const timer = setInterval(() => {
      if (online.status !== 'on') return;
      setMyState({ ...getPos(), here: true, info: { ...getInfo(), lv: getLevel(), safe: isSafe(), visit: (getSession()?.slot ?? 0) < 0 } });
      tick((n) => n + 1);
      if (++beat % 40 === 0 && syncWorld(getPos()) > 0) saveGame({ ...getPos(), facing: 'down' }).catch(() => {}); // a cada 2 s
    }, 50);
    return () => {
      clearInterval(timer);
      setMyState({ here: false });
    };
  }, [getPos, getInfo]);
  const seen = useRef(new Map<string, { x: number; y: number; left: boolean; moved: number }>());
  const jumps = useRef(new Map<string, { at: number; start: number; jump: Jump }>());
  const cues = useRef(new Map<string, { last?: number; fx?: { seq: number; name: EffectName } }>());
  const now = Date.now();
  return (
    <>
      {[...online.peers.values()].map((p) => {
        const pos = interpolate(p.buffer, Date.now() - 70);
        if (!pos) return null;
        // Andar sai do próprio movimento recebido; o resto (lado, golpe, carga, escudo, barco) vem dito.
        const act = safeAct(p.info?.act);
        const last = seen.current.get(p.id) ?? { x: pos.x, y: pos.y, left: false, moved: 0 };
        const dx = pos.x - last.x;
        const moved = Math.abs(dx) + Math.abs(pos.y - last.y) > 0.5 ? now : last.moved;
        const left = act ? act.d < 0 : Math.abs(dx) > 0.5 ? dx < 0 : last.left;
        seen.current.set(p.id, { x: pos.x, y: pos.y, left, moved });
        const fighter = getStoryCharacter(p.char).fighter;
        const frames = walkFrames(fighter);
        const pose = act?.a ? (act.a === 'ultimate' ? 'dash' : act.a) : act?.c && hasPose(fighter, 'charge') ? 'charge' : now - moved < 200 ? frames[Math.floor(now / 150) % frames.length] : 'idle';
        // Mesmas regras do jogador local: com skin, chapéu, capa, arma ou escudo valem os quadros originais.
        const worn = safeLook(p.info?.look);
        const gear = gearOf(p.info?.hold);
        const dressed = usesOriginalArt(fighter, worn, gear);
        const size = bodyFrame(fighter, pose, 57, 71.4, dressed);
        const box = { left: (30 - size.width) / 2, top: 42 - size.height, width: size.width, height: size.height };
        const dir = left ? -1 : 1;
        const hand = canHoldWeapon(fighter) && (gear.weapon || gear.shield) ? getHandAnchor(fighter, pose) : null;
        // Pulo: começa quando chega um `at` novo e é animado aqui, sem depender de quantos pacotes chegam.
        const sent = p.info?.jump;
        let hop = jumps.current.get(p.id);
        if (!hop && p.info) jumps.current.set(p.id, (hop = { at: sent?.at ?? 0, start: 0, jump: { at: 0, ms: 0, h: 0 } })); // pulo antigo não se repete
        else if (hop && sent && sent.at > hop.at) Object.assign(hop, { at: sent.at, start: now, jump: sent });
        const lift = hop ? jumpOffset(now - hop.start, hop.jump) : 0;
        // Item usado no mapa: o mesmo efeito, uma vez, em cima de quem usou.
        let cue = cues.current.get(p.id);
        if (!cue && p.info) cues.current.set(p.id, (cue = {}));
        if (cue && p.info && newCue(cue, act?.x?.[0] ?? 0)) cue.fx = { seq: act!.x![0], name: act!.x![1] as EffectName };
        const fx = cue?.fx;
        const boat = act?.b ? boatSize(act.b) : null;
        return (
          <Fragment key={p.id}>
          <Tag name={p.name} info={p.info} x={pos.x} y={pos.y - (boat ? 16 : hatLift(p.char, worn))} />
          {act?.b && boat ? (
            // No mar o jogador é o barco, como na tela dele.
            <View testID="remote-boat" pointerEvents="none" style={{ position: 'absolute', left: pos.x + 15 - boat.w / 2, top: pos.y + 21 - boat.h / 2, width: boat.w, height: boat.h, zIndex: 6 }}>
              <BoatImage dir={act.b} frame={Math.floor(now / 160)} />
            </View>
          ) : (
            <>
              {/* mesma sombra do jogador local: encolhe enquanto sobe */}
              <View pointerEvents="none" style={{ position: 'absolute', left: pos.x + 2, top: pos.y + 36, width: 26, height: 9, borderRadius: 6, backgroundColor: '#000', zIndex: 5, opacity: 0.35 + lift / 120, transform: [{ scaleX: 1 + lift / 66 }] }} />
              <View testID="remote-player" pointerEvents="none" style={{ position: 'absolute', left: pos.x, top: pos.y, width: 30, height: 42, zIndex: 6, transform: [{ translateY: lift }] }}>
                {act?.g && <ShieldGif cx={15} cy={21} size={71.4 * 1.1} />}
                {act?.c && !hasPose(fighter, 'charge') && <AuraEffect active width={57} height={71.4} />}
                {dressed && <CapeLayer characterKey={fighter} poseKey={pose} box={box} dir={dir} cosmeticId={worn.cape} />}
                <Image source={getBodySprite(fighter, pose, dressed ? worn.skin : null, dressed)} resizeMode="contain" style={{ position: 'absolute', ...box, opacity: act?.h ? 0.55 : 1, transform: [{ scaleX: dir }] }} />
                {dressed && <HatLayer characterKey={fighter} poseKey={pose} box={box} dir={dir} cosmeticId={worn.hat} />}
                {hand && <HeldGear weapon={gear.weapon} shield={gear.shield} box={box} hand={hand} charH={71.4} dir={dir} poseKey={pose} phase={act?.a === 'ultimate' ? undefined : act?.p} />}
              </View>
            </>
          )}
          {fx && (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, zIndex: 8 }}>
              <SpriteEffect key={fx.seq} name={fx.name} x={pos.x + 15} y={pos.y + 11} size={150} onDone={() => { if (cue!.fx?.seq === fx.seq) cue!.fx = undefined; }} />
            </View>
          )}
          </Fragment>
        );
      })}
      {online.status === 'on' && <Tag name={myName()} info={{ ...getInfo(), lv: getLevel(), safe: isSafe() }} x={getPos().x} y={getPos().y - hatLift(getSession()?.characterId ?? '', getInfo().look)} />}
    </>
  );
}

/** Quem está na sala (fora da cena, então não sai na capa do mundo). */
export function OnlineRoster() {
  const { t } = useI18n();
  const [, redraw] = useState(0);
  useEffect(() => subscribe(() => redraw((n) => n + 1)), []);
  useEffect(() => {
    const timer = setInterval(() => redraw((n) => n + 1), 500); // o modo seguro volta sozinho ao morrer
    return () => clearInterval(timer);
  }, []);
  if (online.status === 'off') return null;
  const names = [...online.peers.values()].map((p) => (p.host ? `${p.name} (host)` : p.name));
  const label = online.status === 'on' ? [online.isHost ? 'host' : '', ...names, online.ping && !online.isHost ? `${online.ping} ms` : ''].filter(Boolean).join(' · ') : t(online.status === 'error' ? 'online_error' : 'online_reconnecting');
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', alignItems: 'center', bottom: 4, alignSelf: 'center', maxWidth: '45%' }}>
      {online.status === 'on' && (
        <Pressable testID="safe-mode" disabled={!isSafe()} onPress={() => (disableSafe(), redraw((n) => n + 1))} accessibilityRole="button" style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 10, marginBottom: 2, backgroundColor: isSafe() ? '#2e7d32' : '#b3261e' }}>
          <Text style={{ color: '#fff', fontSize: 11, fontWeight: '900' }}>{t(isSafe() ? 'online_safe_on' : 'online_safe_off')}</Text>
        </Pressable>
      )}
      <Text testID="online-roster" numberOfLines={2} style={{ color: '#fff', fontSize: 11, fontWeight: '800', textAlign: 'center', backgroundColor: 'rgba(10,10,18,0.75)', paddingHorizontal: 8 }}>{label}</Text>
    </View>
  );
}
