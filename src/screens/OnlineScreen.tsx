'use no memo'; // lê o estado mutável de net/online
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArtBackdrop } from '@/game/menu/ArtBackdrop';
import { MenuButton } from '@/game/menu/MenuButton';
import { SCREEN_SCENE } from '@/game/menu/sceneArt';
import { AVATAR_ART } from '@/game/account/avatarArt';
import { setNickname, useAccount } from '@/game/account/accountState';
import { askFriend, listFriends, registerName, sendInvite, type Friend, hostRoom, joinRoom, leave, online, requestWorld, subscribe } from '@/game/net/online';
import { mySaves, startVisit, type MySave } from '@/game/net/worldSync';
import { getStoryCharacter } from '@/game/story/characters';
import { useI18n } from '@/game/i18n/i18n';

export default function OnlineScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const [, redraw] = useState(0);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(false);
  const [status, setStatus] = useState('');
  const [friend, setFriend] = useState('');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [sent, setSent] = useState('');
  useEffect(() => void listFriends().then(setFriends), [online.peers.size, online.status]);
  // A lista muda quando um pedido é aceito em segundo plano.
  useEffect(() => {
    const timer = setInterval(() => listFriends().then(setFriends), 3000);
    return () => clearInterval(timer);
  }, []);
  // O código cru (unauthorized, clock, sem internet...) aparece ao lado do aviso genérico, para dar para consertar.
  const [detail, setDetail] = useState('');
  // De visita eu levo um dos meus mundos: é nele que o progresso fica.
  const [saves, setSaves] = useState<MySave[]>([]);
  const [pick, setPick] = useState(0);
  useEffect(() => void mySaves().then(setSaves), [online.status]);
  const own = saves.length ? saves[pick % saves.length].data : null;
  const show = (e: Error) => (setDetail(e.message), setStatus(['name_taken', 'bad_name', 'no_player', 'no_name'].includes(e.message) ? e.message : 'online_error'));
  const saveName = () => {
    if (!setNickname(name)) return setStatus('bad_name');
    registerName(name.trim(), account.avatar).then(() => setStatus('name_saved')).catch(show);
  };
  const addFriend = () => askFriend(friend.trim()).then(() => setStatus('friend_sent')).catch(show);
  const invite = (to: string) => sendInvite(to).then(() => setSent('invite_sent')).catch(() => setSent('online_error'));
  const visit = async () => {
    setWait(false);
    const world = await requestWorld();
    if (!world) return setWait(true);
    const list = await mySaves();
    const mine = list.find((s) => s.data.createdAt === own?.createdAt) ?? list[0];
    if (!mine) return setSaves([]);
    startVisit(world, mine);
    router.push('/world');
  };
  useEffect(() => subscribe(() => redraw((n) => n + 1)), []);
  const busy = online.status === 'connecting';
  const account = useAccount();
  const who = name.trim() || account.nick || 'Player';
  // O perfil do jogo (apelido e ícone) é o que fica no banco.
  useEffect(() => {
    if (!account.nick) return;
    setName(account.nick);
    registerName(account.nick, account.avatar).catch(() => {});
  }, [account.nick, account.avatar]);
  const input = (value: string, set: (v: string) => void, hint: string, max: number) => (
    <TextInput value={value} onChangeText={set} placeholder={hint} maxLength={max} autoCorrect={false} placeholderTextColor="#999" style={styles.input} accessibilityLabel={hint} />
  );
  return (
    <ArtBackdrop scene={SCREEN_SCENE.slots} dim onBack={() => router.back()}>
      <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('online_title')}</Text>
        {input(name, setName, t('online_name'), 18)}
        <MenuButton compact label={t('name_save')} onPress={saveName} disabled={name.trim().length < 3} />
        {input(friend, setFriend, t('friend_name'), 18)}
        <MenuButton compact label={t('friend_add')} onPress={addFriend} disabled={friend.trim().length < 3} />
        {status !== '' && <Text style={styles.text} testID="friend-status">{t(status)}{status === 'online_error' ? ` (${detail})` : ''}</Text>}
        {friends.length > 0 && (
          <View style={styles.friends} testID="friend-list">
            {friends.map((f) => (
              <View key={f.code} style={styles.friend}>
                {f.icon && AVATAR_ART[f.icon] ? <Image source={AVATAR_ART[f.icon]} style={styles.icon} /> : null}
                <Text style={styles.text}>{f.name}</Text>
              </View>
            ))}
          </View>
        )}
        <Text style={styles.text}>{t('online_same_wifi')}</Text>
        {online.status === 'error' && <Text style={styles.error}>{['full', 'no_room', 'lost', 'timeout'].includes(online.error) ? t(`online_${online.error}`) : `${t('online_error')} (${online.error})`}</Text>}
        {online.status === 'on' ? (
          <>
            <Text style={styles.code} testID="room-code">{online.code}</Text>
            <Text style={styles.text}>{t(online.isHost ? 'online_play' : 'online_visit_hint')}</Text>
            {!online.isHost && own && (
              <>
                <MenuButton compact label={`${t('online_progress')}: ${own.name} · ${getStoryCharacter(own.characterId).name} Lv.${own.playerState.level ?? 1}`} onPress={() => setPick(pick + 1)} />
                <MenuButton compact label={t('online_visit')} onPress={visit} />
              </>
            )}
            {!online.isHost && !own && <Text style={styles.error}>{t('online_need_save')}</Text>}
            {wait && <Text style={styles.error}>{t('online_no_world')}</Text>}
            <Text style={styles.text} testID="room-players">{[`${who}${online.isHost ? ' (host)' : ''}`, ...[...online.peers.values()].map((p) => p.name)].join(', ')}</Text>
            {online.isHost && (
              <>
                {friends.map((f) => <MenuButton key={f.code} compact label={`${t('invite_send')}: ${f.name}`} onPress={() => invite(f.code)} />)}
                {sent !== '' && <Text style={styles.text} testID="invite-status">{t(sent)}</Text>}
              </>
            )}
            <MenuButton compact label={t('online_leave')} onPress={() => leave()} />
          </>
        ) : (
          <>
            <MenuButton compact label={t('online_host')} onPress={() => hostRoom(who)} disabled={busy} />
            {input(code, setCode, t('online_code'), 6)}
            <MenuButton compact label={busy ? '...' : t('online_join')} onPress={() => joinRoom(code, who)} disabled={busy || code.length !== 6} />
          </>
        )}
      </ScrollView>
    </ArtBackdrop>
  );
}
const styles = StyleSheet.create({
  friends: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  friend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  icon: { width: 28, height: 28 },
  box: { alignItems: 'center', gap: 8, padding: 12 },
  title: { color: '#FFD700', fontSize: 20, fontWeight: '900' },
  code: { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: 6 },
  text: { color: '#fff', textAlign: 'center' },
  error: { color: '#ff8a80' },
  input: { width: 260, minHeight: 44, borderWidth: 2, borderColor: '#FFD700', backgroundColor: '#2b2647', color: '#fff', paddingHorizontal: 12, textAlign: 'center' },
});
