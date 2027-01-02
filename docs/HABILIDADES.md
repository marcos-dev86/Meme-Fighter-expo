# Habilidades exclusivas dos personagens

Cada personagem tem DUAS habilidades principais, uma de luta e uma de exploração, com nome, efeito e condição de uso nos 5 idiomas. Há 17
personagens definidos: os 14 jogáveis e os 3 dragões, que hoje só aparecem como chefes.

Código: `src/game/story/abilities.ts` (`ABILITIES` e `EXPLORATION_ABILITIES`; folha sem estado do jogo). Quem mostra é o painel de personagem
(`menu/CharacterInfoPanel.tsx`). Testes: `tests/unit/habilidades`.

## Onde valem
As de luta valem em todos os modos (no Versus os dois lados; nas lutas de história só o jogador). As de mundo, loja, baú, cura, mergulho e
cassino valem para o personagem do mundo atual. O efeito nunca é salvo: é recalculado a partir do personagem.

## Jogáveis
| Personagem | Nas lutas (Versus e história) | No mundo (exploração) |
| --- | --- | --- |
| Dogge | **Segundo Fôlego**: Ao cair a 20% de vida ou menos, recupera 25% da vida máxima. Automática, uma vez por luta. | **Pulo de Pipa**: O pulo do mundo dura e sobe 30% mais, e recarrega na metade do tempo: dá para atravessar mais inimigos por cima. Automática, só no mundo (não vale em lutas nem no Versus). |
| Gadigago | **Soco Certeiro**: +18 pontos de chance de golpe crítico em todos os ataques. Automática, sempre ativa nas lutas. | **Pé de Madrugada**: Caminha e corre 10% mais rápido pelo mundo. Automática, só no mundo (não vale em lutas nem no Versus). |
| Orc | **Casca Grossa**: Recebe 15% menos dano de todos os golpes. Automática, sempre ativa nas lutas. | **Costas Largas**: Os itens pesam 30% menos na mochila: dá para carregar cerca de 43% mais peso. Automática, só no mundo (soma com o efeito da mochila; os espaços não mudam). |
| Soldado | **Disciplina de Ferro**: Começa cada luta com 35 de energia e o escudo gasta 40% menos energia. Automática, no início de cada luta. | **Olho de Sentinela**: O alcance para pegar itens e falar com NPCs no mundo aumenta 35%. Automática, só no mundo (não vale em lutas nem no Versus). |
| Rei dos Cães | **Uivo Real**: 15% de chance de atordoar o oponente por 0,9 s ao acertar um golpe. Automática, em todo golpe que acerta. | **Rota Real**: Todas as rotas marítimas entre as ilhas são gratuitas: o Barqueiro não cobra passagem. Automática, só no mundo (não vale em lutas nem no Versus). |
| Tank | **Pele de Rocha**: Imune a queimadura e a veneno. Automática, sempre ativa nas lutas. | **Posto Firme**: O dano que você sofre no mundo (inimigos, bichos e perigos fora das lutas) cai 35%. Automática, só no mundo (não vale em lutas nem no Versus). |
| Ninja | **Passo de Sombra**: O dash recarrega 50% mais rápido e corre 15% mais. Automática, só nas lutas (não vale no mundo). | **Mão Leve**: +35% de moedas em tesouros e baús, e 25% de chance de achar um item extra raro em baús. Automática, ao coletar tesouros e abrir baús. |
| Kuroshio | **Maré Contrária**: Cada golpe bloqueado devolve 10 de energia: o escudo vira maré e enche a barra de golpes fortes. Automática, só em lutas e no Versus, enquanto o escudo estiver ativo e com energia. | **Maior Fôlego debaixo d’Água**: No mergulho: +26 s de ar (de 24 s para 50 s), gasta 30% menos ar e recupera ar 50% mais rápido. Soma com armadura e elixir. Automática, só no mergulho (não vale em lutas nem no Versus). |
| Mystic | **Mente Aberta**: Uma vida extra por luta: ao zerar a vida, revive com 1 de vida e fica imune por 1 s. Automática, uma vez por luta. | **Notas nas Margens**: Missões da história rendem 30% mais XP: o Místico anota tudo e aprende mais com cada pista. Automática, só no mundo (ao concluir missões). |
| Troll Face | **Pegadinha de Sorte**: 12% de chance de esquivar de um golpe que não foi bloqueado: o golpe erra e não causa dano nem efeitos. Automática, só nas lutas (não vale no mundo). | **Sorte Absurda**: No cassino, 4% das rodadas perdidas são sorteadas de novo e vale o novo resultado (a vantagem da casa cai, mas continua existindo). Automática, em todos os jogos do cassino. |
| Cara Tranquilo | **Cara de Paisagem**: Sofre 30% menos dano de ultimates (SUPER). Golpes comuns não mudam. Automática, só nas lutas (não vale no mundo). | **Preço Camarada**: Tudo nas lojas custa 20% menos (nunca menos de 1 moeda). Automática, em todas as lojas. |
| Sahur | **Batida Contagiante**: A barra de energia (ultimate) carrega 40% mais rápido, em golpes e na aura. Automática, sempre ativa nas lutas. | **Cachê da Festa**: As missões da história pagam 40% mais moedas (exceto os prêmios dos duelos): tocar na festa rende um bom cachê. Automática, só no mundo (ao concluir missões; não vale em lutas nem no Versus). |
| Sahur God | **Halo Radiante**: Cada golpe bloqueado com o escudo cura 3% da vida máxima: a luz devolve o que a pancada levou. Automática, só nas lutas (não vale no mundo). | **Luz Restauradora**: Todos os efeitos de cura (poções, comida e regeneração) rendem 40% a mais. Automática, em itens e regeneração. |
| Sahur Evil | **Brasa no Calor**: 25% de chance de queimar ao acertar (60% no ultimate), e a queimadura causa 50% mais dano. Imune a queimadura. Automática, em todo golpe que acerta. | **Olhar de Vilão**: Os inimigos do mundo só te notam a 60% da distância normal: dá para passar por quase todos sem briga. Automática, só no mundo (não vale em lutas nem no Versus). |

## Dragões (preparadas, ainda não jogáveis)
| Personagem | Nas lutas (Versus e história) | No mundo (exploração) |
| --- | --- | --- |
| Dragão da Floresta | **Raízes Firmes**: Imune a congelamento; atordoamento, queimadura e veneno duram metade do tempo. Automática, só nas lutas (não vale no mundo). | **Seiva Viva**: Fora de combate, recupera 0,4% da vida máxima por segundo ao andar pelo mundo. Automática, só no mundo, nunca passa da vida máxima. |
| Dragão do Gelo | **Toque de Gelo**: Ao acertar, 8% (golpe rápido), 14% (forte) ou 30% (ultimate) de chance de congelar o oponente por 2 s. Automática, em todo golpe que acerta. | **Tesouro do Degelo**: Os monstros derrotados no mundo soltam 25% mais moedas: o gelo guarda o que cai e o degelo devolve. Automática, só no mundo (ao derrotar monstros; não vale em lutas nem no Versus). |
| Dragão Sombrio | **Sede de Sombra**: Recupera 7% do dano que causa como vida. Automática, em todo golpe que acerta. | **Banquete Sombrio**: Os monstros derrotados no mundo rendem 25% mais XP: o dragão aprendeu que até o vilão come melhor acompanhado. Automática, só no mundo (ao derrotar monstros; não vale em lutas nem no Versus). |

## Regras de segurança
- `applyAbility(fighter, id)` é idempotente: grava `fighter.abilityId` (e `abilityExtraApplied` para a segunda habilidade de luta) e não aplica de
  novo, então recarregar tela ou save nunca duplica.
- Efeitos de sobrevivência (Segundo Fôlego, Mente Aberta) ficam em `Fighter.survivalCheck`, chamado após o golpe e após o dano de status; a queimadura
  forte usa `burnTakenMult`, definido por quem queimou (`BattleScreen`).
- Textos de habilidade seguem a regra do projeto: nos 5 idiomas e sem travessão (o teste confere).

## Calibração do cassino (Sorte Absurda)
A proposta original (10% de repetição e 5% de bônus nos prêmios) deixava o retorno do jogador acima de 100% (até 108,8% na
roleta), o que dá moedas infinitas. Simulado com a mesma matemática do jogo (`tools/casino-sim.mjs`, `casino/casinoMath.ts`):

| Jogo | sem habilidade | com 4% e sem bônus |
| --- | --- | --- |
| Caça-níquel | 95,4% | 96,7% |
| Cara ou coroa | 95,3% | 97,0% |
| Dados | 95,2% | 97,3% |
| Roleta | 95,7% | 98,2% |
| Cartas | 94,8% | 96,0% |

O teste exige que o retorno com a habilidade continue abaixo de 100%. Constantes: `LUCK_REROLL_CHANCE`, `LUCK_PAYOUT_BONUS` (0).

## Árvores de habilidades
Cada personagem tem a própria árvore (`src/game/items/skills.ts` e `skillTreesCampanhas.ts`, `SKILL_TREES`), com a suprema dele. Quem não tiver árvore
usa a do Dogge (`treeFor`). Teste: `tests/unit/habilidades/arvores-individuais-e-supremas.test.mjs`.

## Online
Cada aparelho calcula o seu lutador, então a habilidade de cada jogador vale no chefe em grupo e no PvP na arena. No PvP da arena fora do mundo
(nível padrão do Versus) não entram melhorias nem equipamento.

## Pendente
- Feedback visual ou de texto quando uma habilidade agir (Segundo Fôlego, Mente Aberta, congelar...), se ainda for desejado.
