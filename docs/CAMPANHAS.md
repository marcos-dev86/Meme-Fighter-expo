# Campanhas: o modo história de cada personagem

## Estado
- **Dogge:** campanha completa no jogo (`story/missionsDogge.ts`, `missionsMar.ts`, `missionsCassino.ts`, 10 escolhas em
  `storyChoices.ts`, 3 finais em `storyEnding.ts` e `screens/EndingScreen.tsx`).
- **Outros 13 personagens (gadigago, orc, soldier, dogking, tank, ninja, mystic, troll_face, cara_tranquilo, sahur, sahur_god, sahur_evil e
  poseidon, que é o KUROSHIO, o Ninja das Marés):** campanhas ligadas ao jogo, em `story/campaigns/` (um arquivo de missões, diálogos e escolha
  final e um `...Cutscenes.ts` de cenas por código cada), registradas em `campaigns/registry.ts`.
- **Dragões (green_dragon, ice_dragon, shadow_dragon):** sem campanha e não jogáveis (aparecem como chefes). O plano abaixo previa campanhas para
  eles; habilidades e árvores já estão prontas.
- **Idiomas:** missões, capítulos, falas, NPCs e escolhas das campanhas têm pt, en, es, fr e ja. A fonte editável fica em `tools/story-i18n/` e as
  tabelas do jogo são geradas em `story/texts/` (`node tools/build-story-texts.cjs`; ver `tools/story-i18n/LEIA-ME.md`).

## Peças do jogo que as campanhas usam
- **Registro de personagens** (`story/characters.ts`): `STORY_CHARACTERS` por id. Contém o Dogge e as 16 campanhas do `campaigns/registry.ts`. Cada entrada tem
  nome, lutador, `unlockedByDefault`, `unlocks`, `spawn`, `ability` e `missions`. As habilidades em uso ficam em `story/abilities.ts`. `story/allMissions.ts` (`MISSIONS_ALL`) junta as
  missões de todos os registrados; o estado é por personagem (`questState.ts`, `characterId` no save).
- **Missões** (`story/missionTypes.ts`): `MissionDef` com id único, título, dica, capítulo, `requires`, recompensa (`reward.flag`
  aciona uma bandeira ao concluir) e UM objetivo: `talk`, `battle` (giver NPC + opponent + stageKey + offerTitleKey), `enter`
  (prédio), `visit` (ilha), `pickups`, `kills`, `reach`, `flag` ou `chain` (passos em ordem, com falas). `branch` cria missões de
  caminho que só existem depois de uma escolha. Uma missão com `final: true` conclui a campanha.
- **Escolhas** (`story/storyChoices.ts`): `ChoiceDef` ligada a um NPC; cada opção liga bandeiras; `makeChoice` grava a opção.
- **Ilhas por bandeira:** missão com `reward.flag: 'isl_open_<ilha>'` abre a ilha no barco (`islandState`). O barco só depende
  disso; Gelo, Vulcão e Trevas abrem por missões do Dogge, então outros personagens precisam da bandeira.
- **Final:** `EndingScreen` é do Dogge (union, glory, power). Para os outros: tocar a cutscene do final escolhido e marcar a
  bandeira `char_ending_seen`; `endingShouldPlay` (storyEnding.ts) passa a valer "final concluída e sem `char_ending_seen`" quando
  o personagem não é o Dogge. O tipo `Ending` não muda.
- **Cutscenes** (`docs/CUTSCENES.md`): roteiros em `campaigns/<personagem>.ts` + tabela de tradução; registrar em
  `campaigns/index.ts` e em `story/cutscenes.ts` (id, título e missão que libera). O teste de cutscenes deve ser atualizado.
- **Ofertas de duelo:** os textos `quest_*_offer` citam nomes do Dogge; as campanhas usam chaves novas e genéricas nos 5
  idiomas (ex.: `cmp_offer_duel`, em um `i18n/stringsCampanhas.ts` registrado em `extraStrings.ts`).

## Decisões fixas
1. No mundo do **Gadigago** o NPC `rival` da praça é o **Dogge** (nome, sprite e duelos). O **Maior Fã** usa o lutador **Ninja** e o
   NPC `mercador_noturno` (Mercador da Madrugada, encapuzado, vende ingressos), sempre ativo na campanha. O NPC Padrão não é usado.
2. As falas dos NPCs mudam conforme o personagem da campanha e o ponto da história (overrides por campanha).
3. As falas e cutscenes falam do jogador por `{player}` (apelido), nunca pelo nome do personagem.
4. Cada personagem terá a sua PRÓPRIA árvore de habilidades (pode repetir habilidades quando fizer sentido).
5. Habilidades valem em todos os modos (`docs/HABILIDADES.md`).
6. Nenhum travessão em texto do jogo; narrativa em português; cutscenes nos 5 idiomas.

## Como as campanhas estão no código
O esboço antigo desta seção virou código. Os tipos são os de `story/campaigns/campaignTypes.ts` (`CampaignDef`, `CampaignChoice`, `CampaignEnding`,
`NpcOverride`), e os NPCs trocados por campanha são aplicados por `story/npcOverrides.ts` (`applyNpcOverrides`, chamado quando o personagem do mundo
muda). Leia esses dois arquivos e uma campanha pronta (por exemplo `campaigns/gadigago.ts`) antes de criar outra.

## Plano de entrega (histórico)
| Lote | Personagens |
| --- | --- |
| 1 | gadigago + orc |
| 2 | soldier + dogking |
| 3 | tank + ninja |
| 4 | mystic + green_dragon |
| 5 | ice_dragon + shadow_dragon |
| 6 | troll_face + cara_tranquilo |
| 7 | sahur + sahur_god |
| 8 | sahur_evil (e revisão do Dogge) |

Os lotes 4 e 5 saíram sem os dragões. Cada lote entrega: missões com objetivos funcionais, diálogos de NPC próprios, cutscenes por código (início, virada, clímax e um
final por opção), escolha final com 2 a 4 finais, recompensas, desbloqueios, árvore de habilidades própria, testes e documentação.

## Plano do lote 1 (exemplo de como uma campanha foi desenhada)
**Gadigago** (começa na porta de `casa_gadigago`, 879,934): convite na estátua e Pipoca; mestres Rei dos Cães (stage_11), Capitão
Ferro (stage_10, abre Gelo), Helga e Rocha (stage_5, abre Vulcão), Guardião do Vulcão (stage_4); espelho com o Bento; duelo com o
Dogge (o `rival`); volta à praça (Iracema, Bento, Pipoca); Maior Fã (ninja); escolha final com o Bento: encerrar o espetáculo,
recusar o fim da rivalidade ou aceitar a proposta do Maior Fã.
**Orc** (começa no acampamento, ~400,1340): ordem do Capitão e bênção do Tico; treino com Grosh; confisco com Marina e Toinho;
duelo com o Gadigago (`rival`); deserção na Ilha dos Cães (Footman, Barqueiro, Corvão, Tank); devolver o confiscado e morar com
Dona Iracema; provas na caverna com o espião (ninja); volta ao acampamento; duelo de dispensa com o Capitão; escolha final:
perdoar e entregar as provas, convencer a tropa, ou (escolha anterior) nunca voltar (final "O Desertor").

## Critérios de pronto de um lote
`npx tsc --noEmit` e `node tools/check-i18n.mjs` limpos; `npm test` sem falhas novas; testes novos da campanha (ids únicos,
NPCs/prédios/ilhas/lutadores existem, grafo de `requires` sem ciclos e com a final alcançável, bandeiras de abertura de ilha antes
do uso, cutscenes com tradução completa); capturas das telas alteradas; zip com só os arquivos novos ou alterados e a lista do que apagar.
