'use no memo'; // lê o estado mutável do duelo
/** Desafiar, aceitar ou recusar um 1v1 e entrar na luta de chefe de um aliado. Visual inspirado no aviso de conquista. */
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getSprite } from '@/game/battle/sprites';
import { useI18n } from '@/game/i18n/i18n';
import { duelAction, myId, myName, online } from '@/game/net/online';
import { duel } from '@/game/net/pvp';
import { inSharedWorld } from '@/game/net/coop';
import { RAID_MAX, raid } from '@/game/net/raid';
import { BOSS_BY_ID } from '@/game/state/bossState';
import { trStory } from '@/game/story/storyText';
import { getStoryCharacter } from '@/game/story/characters';

const X = require('../../../assets/ui/btn_x.png');
const Y = require('../../../assets/ui/btn_y.png');

/** `outside`: fora do mundo (desafios vão para a arena no nível do Versus); `chips` mostra os botões de desafiar. */
export function DuelPanel({ onStart, onRaid, outside = false, chips = true }: { onStart: () => void; onRaid: (bossId: string) => void; outside?: boolean; chips?: boolean }) {
  const { t } = useI18n();
  const [, redraw] = useState(0);
  const last = useRef('');
  const [hidden, setHidden] = useState('');
  useEffect(() => {
    const timer = setInterval(() => {
      if (duel.with && duel.mode === 'map' && duel.with !== last.current) onStart(); // no mapa os dois começam com a vida cheia
      last.current = duel.with;
      redraw((n) => n + 1);
    }, 250);
    return () => clearInterval(timer);
  }, [onStart]);
  if (online.status !== 'on') return null;
  const me = myId();
  const name = (id: string) => (id === me ? myName() : online.peers.get(id)?.name ?? '?');
  const say = (key: string, id: string) => t(key).replace('{n}', name(id));
  const img = (src: number, testID: string, press: () => void, label?: string) => (
    <Pressable testID={testID} onPress={press} accessibilityRole="button" accessibilityLabel={label} style={styles.hit}>
      <Image source={src} style={styles.btn} />
      {label && <Text style={styles.text}>{label}</Text>}
    </Pressable>
  );
  const chip = (label: string, testID: string, press: () => void) => (
    <Pressable testID={testID} onPress={press} accessibilityRole="button" style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
  const lobby = duel.lobby;
  const lead = lobby?.leader === me;
  const from = online.peers.get(duel.incoming);
  const notice = duel.notice && Date.now() - duel.notice.at < 4000 ? duel.notice : null;
  const inRoom = lobby ? [...lobby.teams[0], ...lobby.teams[1]] : [];
  const room = inRoom.length + (lobby?.invited.length ?? 0) < 4;
  // Quem pode ser chamado: qualquer um sem sala; dentro da sala, só o líder chama.
  const free = !duel.with && !duel.incoming && (!lobby || (lead && room))
    ? [...online.peers.values()].filter((p) => (outside ? chips : p.buffer.length) && !inRoom.includes(p.id) && !lobby?.invited.includes(p.id))
    : [];
  // Luta de chefe de um aliado, com vaga: só aparece para quem está no mesmo mundo.
  const fight = raid.info;
  const fightKey = fight ? `${fight.leader} ${fight.boss}` : '';
  const joinable = fight && fightKey !== hidden && !duel.with && !fight.members.includes(me) && fight.members.length < RAID_MAX && BOSS_BY_ID[fight.boss] && !outside && inSharedWorld() ? fight : null;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, outside && styles.outside]}>
      {joinable && (
        <View style={styles.card} testID="raid-card">
          <Text style={styles.text}>{`${say('raid_invite', joinable.leader).replace('{boss}', trStory(BOSS_BY_ID[joinable.boss].name))} (${joinable.members.length}/${RAID_MAX})`}</Text>
          {img(Y, 'raid-yes', () => onRaid(joinable.boss))}
          {img(X, 'raid-no', () => setHidden(fightKey))}
        </View>
      )}
      {from && (
        <View style={styles.card} testID="duel-card">
          <Image source={getSprite(getStoryCharacter(from.char).fighter, 'idle')} style={styles.face} resizeMode="contain" />
          <Text style={styles.text}>{`${say('duel_invite', duel.incoming)}${from.info ? ` (Lv.${from.info.lv})` : ''}`}</Text>
          {img(Y, 'duel-yes', () => duelAction('accept', duel.incoming))}
          {img(X, 'duel-no', () => duelAction('decline', duel.incoming))}
        </View>
      )}
      {lobby && (
        <View style={[styles.card, styles.column]} testID="duel-lobby">
          <View style={styles.row}>
            {lobby.teams.map((team, i) => (
              <View key={i} style={styles.team} testID={`duel-team-${i}`}>
                <Text style={styles.title}>{`${t('duel_team')} ${i + 1}`}</Text>
                {[0, 1].map((slot) => {
                  const p = team[slot];
                  if (!p) return <Text key={slot} style={[styles.slot, styles.empty]}>{t('duel_empty')}</Text>;
                  return (
                    <View key={slot} style={[styles.slot, lobby.ready.includes(p) && styles.ready]}>
                      <Text style={styles.text} numberOfLines={1}>{`${name(p)}${p === lobby.leader ? ` (${t('duel_leader')})` : ''}${lobby.ready.includes(p) ? ` · ${t('duel_ready')}` : ''}`}</Text>
                      {lead && p !== me && (
                        <View style={styles.row}>
                          {chip('<>', `duel-move-${name(p)}`, () => duelAction('switch', p))}
                          {chip(t('duel_kick'), `duel-kick-${name(p)}`, () => duelAction('kick', p))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
          {lobby.mode === 'versus' ? (
            <Text style={styles.text} testID="duel-where">{t('pvp_versus')}</Text>
          ) : lead ? (
            chip(`${t('pvp_where')}: ${t(`pvp_${lobby.mode ?? 'map'}`)}`, 'duel-where', () => duelAction('where'))
          ) : (
            <Text style={styles.text} testID="duel-where">{`${t('pvp_where')}: ${t(`pvp_${lobby.mode ?? 'map'}`)}`}</Text>
          )}
          {lobby.invited.length > 0 && <Text style={styles.text}>{`${t('duel_sent')}: ${lobby.invited.map(name).join(', ')}`}</Text>}
          <View style={styles.row}>
            {chip(t('duel_switch'), 'duel-switch', () => duelAction('switch'))}
            {img(Y, 'duel-ready', () => duelAction('ready'), t('duel_ready'))}
            {img(X, 'duel-leave', () => duelAction('leave'), t('duel_leave'))}
          </View>
        </View>
      )}
      {duel.with !== '' && (
        <View style={styles.card} testID="duel-status">
          <Text style={styles.text}>{duel.out ? t('duel_out') : t('duel_vs').replace('{n}', duel.foes.map(name).join(' + '))}</Text>
          {img(X, 'duel-quit', () => duelAction('lost'))}
        </View>
      )}
      {notice && <Text style={[styles.text, styles.notice]} testID="duel-notice">{say(`duel_${notice.ev}`, notice.who)}</Text>}
      <View style={styles.row}>{free.map((p) => <View key={p.id}>{chip(`${t('duel_add')} ${p.name}`, 'duel-invite', () => duelAction('invite', p.id, outside))}</View>)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', zIndex: 20, top: 92, alignSelf: 'center', alignItems: 'center', gap: 4, width: 360 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, backgroundColor: 'rgba(18,14,30,0.95)', borderWidth: 2, borderColor: '#FFD700', borderRadius: 10 },
  column: { flexDirection: 'column', alignSelf: 'stretch' },
  outside: { top: undefined, bottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6 },
  team: { width: 166, gap: 3 },
  title: { color: '#FFD700', fontSize: 12, fontWeight: '900', textAlign: 'center' },
  slot: { minHeight: 34, justifyContent: 'center', alignItems: 'center', padding: 2, backgroundColor: '#2b2647', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  empty: { color: '#8d89a8', fontSize: 11, textAlign: 'center', textAlignVertical: 'center', lineHeight: 28, borderStyle: 'dashed' },
  ready: { borderColor: '#5fce76', borderWidth: 2 },
  face: { width: 36, height: 36 },
  text: { flexShrink: 1, color: '#fff', fontSize: 11, fontWeight: '800' },
  notice: { backgroundColor: 'rgba(18,14,30,0.9)', paddingHorizontal: 8, paddingVertical: 4 },
  hit: { minWidth: 44, minHeight: 40, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center' },
  btn: { width: 32, height: 32 },
  chip: { minHeight: 28, justifyContent: 'center', paddingHorizontal: 8, backgroundColor: 'rgba(43,38,71,0.95)', borderWidth: 1, borderColor: '#FFD700', borderRadius: 8 },
  chipText: { color: '#FFD700', fontSize: 11, fontWeight: '900' },
});
