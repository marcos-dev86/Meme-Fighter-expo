/** Missões no mundo compartilhado: host decide, visitante espelha. `node tests/unit/multiplayer/missoes.test.mjs` */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (/^(react-native|expo|@expo|react-native-|@react-native)/.test(req)) return stub();
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const Q = require('../../../src/game/state/questState.ts');
const P = require('../../../src/game/state/playerState.ts');
const F = require('../../../src/game/state/storyFlags.ts');
const S = require('../../../src/game/net/story.ts');
const { snapshotExts, restoreExts } = require('../../../src/game/state/saveExt.ts');
const { MISSIONS_ALL } = require('../../../src/game/story/allMissions.ts');

/** Os dois papéis no mesmo processo: guarda e devolve o estado de cada um. */
const freshPlayer = () => (P.resetPlayerState(), P.getPlayerStateSnapshot());
const world = (story, done = []) => ({
  story,
  quest: { quests: Object.fromEntries(done.map((id) => [id, 'completed'])), questProgress: {}, currentMissionId: null },
  player: freshPlayer(),
  flags: undefined,
});
const load = (side, hostStory) => {
  restoreExts({ story: side.flags });
  P.restorePlayerState(side.player);
  Q.restoreQuestState(side.quest, hostStory ? 'orc' : side.story, hostStory);
};
const keep = (side) => {
  side.flags = snapshotExts().story;
  side.player = P.getPlayerStateSnapshot();
  side.quest = Q.getQuestStateSnapshot();
};
/** Antes de uma missão do Dogge: tudo o que vem antes dela já feito. */
const before = (id) => {
  const done = new Set();
  const need = (m) => (MISSIONS_ALL.find((x) => x.id === m).requires ?? []).forEach((r) => (done.add(r), need(r)));
  need(id);
  return [...done];
};

/** Sala com host e visitante já sincronizados uma vez. */
function room(done = []) {
  const host = world('dogge', done);
  const guest = world('dogge', done);
  load(host);
  const first = S.storySnapshot();
  keep(host);
  load(guest, 'dogge');
  S.resetStory();
  S.guestApply(first);
  keep(guest);
  let session = null;
  const enterGuest = () => load(guest, 'dogge');
  return {
    host,
    guest,
    /** O visitante faz algo; o host recebe; o visitante aplica a resposta. */
    play(act) {
      enterGuest();
      act();
      const events = S.guestEvents();
      keep(guest);
      load(host);
      const results = events.map((e) => S.hostStoryEvent(e));
      const snap = JSON.parse(JSON.stringify(S.storySnapshot()));
      keep(host);
      enterGuest();
      S.guestApply(snap);
      keep(guest);
      session = snap;
      return { events, results, snap: session };
    },
  };
}

describe('missões compartilhadas', () => {
  it('o visitante vê a história do host e não conclui nada sozinho', () => {
    const guest = world('dogge');
    load(guest, 'dogge');
    P.addCoins(10000);
    Q.reportPurchase('banana');
    assert.equal(Q.getStoryId(), 'dogge');
    assert.equal(Q.getStoryCharacterId(), 'orc');
    assert.equal(Q.getCurrentMissionId(), 'talk_bento');
    assert.deepEqual(Q.evaluateMissions(), []);
    Q.reportTalk('bento');
    assert.equal(Q.getQuestStatus('talk_bento'), 'active');
    assert.deepEqual(S.guestEvents(), [{ t: 'talk', id: 'bento' }]);
  });

  it('a conversa do visitante conclui no host e paga cada um uma vez', () => {
    const r = room();
    r.play(() => Q.reportTalk('bento'));
    assert.equal(r.host.quest.quests.talk_bento, 'completed');
    assert.equal(r.guest.quest.quests.talk_bento, 'completed');
    assert.equal(r.host.player.coins, 50);
    assert.equal(r.guest.player.coins, 50);
    r.play(() => Q.reportTalk('bento'));
    assert.equal(r.guest.player.coins, 50);
    assert.equal(r.host.player.coins, 50);
  });

  it('o que já estava feito quando o visitante entrou não paga prêmio', () => {
    const r = room(['talk_bento']);
    assert.equal(r.guest.player.coins, 40);
    assert.equal(r.guest.quest.quests.talk_bento, 'completed');
  });

  it('entrega: o item vai e volta nas duas bolsas', () => {
    const id = MISSIONS_ALL.find((m) => m.objective.kind === 'chain' && m.objective.steps.some((s) => s.give?.guild_parcel)).id;
    const r = room(before(id));
    r.play(() => Q.reportTalk('mestre_guilda'));
    assert.equal(r.host.player.inventory.guild_parcel, 1);
    assert.equal(r.guest.player.inventory.guild_parcel, 1);
    r.play(() => Q.reportTalk('iara'));
    assert.equal(r.host.player.inventory.guild_parcel ?? 0, 0);
    assert.equal(r.guest.player.inventory.guild_parcel ?? 0, 0);
    assert.equal(r.host.quest.quests[id], 'completed');
  });

  it('luta de missão vencida pelo visitante: o host ganha o prêmio; missão bloqueada é ignorada', () => {
    const r = room(before('rival_battle'));
    const out = r.play(() => Q.setQuestStatus('rival_battle', 'completed'));
    assert.deepEqual(out.events, [{ t: 'battle', id: 'rival_battle' }]);
    assert.equal(r.host.quest.quests.rival_battle, 'completed');
    assert.equal(r.host.player.coins, 80);
    const locked = room();
    locked.play(() => Q.setQuestStatus('rival_battle', 'completed'));
    assert.equal(locked.host.quest.quests.rival_battle, undefined);
    assert.equal(locked.host.player.coins, 40);
  });

  it('achado de missão do visitante vale para o host, com o que havia nele', () => {
    const r = room(before('cave_echoes'));
    r.play(() => P.markCollected('cave_echo_1'));
    assert.ok(r.host.player.collected.includes('cave_echo_1'));
    assert.equal(r.host.player.inventory.meme_token, 1);
    r.play(() => P.markCollected('cave_echo_2'));
    assert.equal(r.host.quest.quests.cave_echoes, 'completed');
    assert.equal(r.guest.quest.quests.cave_echoes, 'completed');
  });

  it('bandeira ou achado que nenhuma missão espera é recusado', () => {
    load(world('dogge'));
    assert.equal(S.hostStoryEvent({ t: 'flag', id: 'choice:x:y' }).changed, false);
    assert.equal(S.hostStoryEvent({ t: 'pickup', id: 'plaza_pickup_9' }).changed, false);
    assert.equal(F.hasFlag('choice:x:y'), false);
    S.hostStoryEvent({ t: 'talk', id: 123 });
    S.hostStoryEvent({ t: 'battle', id: '__proto__' });
    assert.equal(Q.getQuestStatus('talk_bento'), 'active');
  });
});
