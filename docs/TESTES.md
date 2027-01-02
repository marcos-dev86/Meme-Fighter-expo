# Testes

## Organização
```
tests/
  rodar-todos.mjs        corredor com resumo por categoria (npm test)
  _support/              ts-register.cjs (transpila TypeScript no Node) e asset-stub.cjs
  unit/<categoria>/      lógica no Node, arquivos *.test.mjs (node:test)
  e2e/<categoria>/       navegador (Playwright), arquivos *.e2e.mjs
```
Categorias de `unit`: cassino, combate, conta, desempenho, habilidades, historia, hud, i18n, interface, itens, mar, multiplayer, mundo, sistema,
treino e versus. `tests/data/test_profile_data.gd` é um teste do Godot que ficou no repositório e não é executado aqui.

## Rodando os testes de lógica
```bash
npm ci
npm test                                   # todos (leva alguns minutos); o certo é terminar em "Tudo passou"
node tests/rodar-todos.mjs mundo habilidades
node tests/unit/historia/cutscenes.test.mjs   # um arquivo
npm run check:i18n                         # o certo é "0 problemas"
npx tsc --noEmit                           # 12 erros antigos (StoryHudParts, worldFxStore, ShopOverlay, use-theme, InventoryScreen)
```

## Rodando os testes de navegador
Precisam do Playwright, que não está no `package.json`:
```bash
npm install --no-save playwright
npx playwright install chromium
npx expo export --platform web --output-dir dist
node tests/e2e/itens/compra-na-loja.e2e.mjs dist
```
Vários arquivos procuram o Playwright em `/opt/npm-tools/...` (a máquina onde foram escritos). Em outra, defina `PLAYWRIGHT_PATH=playwright`
(PowerShell: `$env:PLAYWRIGHT_PATH="playwright"`). `SHOTS_DIR` grava capturas nos testes que as suportam. `combate/game-feel` também usa o `sharp`
(`SHARP_PATH`). Os testes de história deixam `hp_battle.png` e `hp_battle_volta.png` na raiz: apague, não vão para o Git.

### Multiplayer (dois ou mais jogadores no navegador)
Suba a API local (repositório da API; porta 8787, chave `dev-key`) e gere o build apontando para ela:
```bash
# na pasta da API
npm install
npm run dev
```
```bash
# na pasta do jogo (Linux/macOS)
EXPO_PUBLIC_API_URL=http://localhost:8787 EXPO_PUBLIC_APP_KEY=dev-key npx expo export --platform web --output-dir dist --clear
node tests/e2e/multiplayer/sala.e2e.mjs dist
```
No PowerShell, em vez da primeira linha:
```powershell
$env:EXPO_PUBLIC_API_URL="http://localhost:8787"; $env:EXPO_PUBLIC_APP_KEY="dev-key"
npx expo export --platform web --output-dir dist --clear
```
O jogo só aceita endereços da rede local. Se a máquina usar outra faixa de IP, acrescente `EXPO_PUBLIC_LAN_PREFIX` com o começo do endereço.
Apague essas variáveis antes de gerar outro build.

## Situação em janeiro de 2027
Rodado em Linux, no Chromium sem tela. **No Windows nada foi rodado**, e 9 arquivos montam caminhos com `new URL(...).pathname`, que no Windows tende
a gerar um caminho inválido.

- Lógica (`npm test`): tudo passa.
- Navegador: 37 arquivos. Os 11 de multiplayer e 16 dos outros passam. **10 falham**, e falhavam igual antes dos ícones dos botões:

| Teste | Resultado |
| --- | --- |
| `interface/multitoque` | 13 passam, 1 falha: "sem erros de página" (React #418, hidratação) |
| `cassino/porta-e-npcs-no-mundo` | 13 passam, 5 falham (coordenadas antigas de NPCs) |
| `combate/cena-de-chefe` | 18 passam, 1 falha |
| `combate/game-feel` | passa do limite de 240 s; as medições de duração variam com a máquina |
| `combate/sprites-cenarios-e-retratos` | passa do limite de tempo (30 checagens passaram antes do corte) |
| `conta/perfil-e-conquistas` | 28 passam e o script cai depois, ao ler a posição no save |
| `historia/armaduras-e-npcs` | 16 passam, 14 falham |
| `historia/cutscenes` | 7 passam, 1 falha |
| `historia/sahur-e-vulcao` | passa do limite de tempo (9 passam, 11 falham) |
| `versus/selecao-e-tela-vs` | 24 passam, 3 falham |

## Multiplayer
`unit/multiplayer/`: `host` (limite de 5, reconexão, ações sem perda nem repetição), `rede-local` (só endereços locais), `hotspot` (o ajuste do
WebRTC ainda encaixa no `react-native-webrtc` instalado), `inimigos`, `progresso` (a visita grava no save do visitante), `duelo`, `grupo` (chefe em
grupo) e `aparencia`. No navegador, `e2e/multiplayer/`: `sala`, `mundo`, `convite-mundo`, `lotacao`, `inimigos`, `progresso`, `duelo`, `arena`,
`arena-times`, `chefe-grupo` e `aparencia`. O navegador não substitui o teste em aparelho: veja `docs/TESTE_ONLINE.md`.

## Controles e efeito do combo
`unit/interface/controles-e-combo`: ícones de pixel art, formas do direcional, cores, escolha múltipla do combo e a conversão da opção antiga.

## Efeitos de sensação
`unit/combate/`: `combo-juicy`, `vida-suave-e-levelup` (vida suave, Level Up, número de dano e pause), `vitoria-juicy` e `ultimate-juicy`
(veja `docs/EFEITOS.md`). Testam as funções puras do tempo e conferem no código-fonte que as camadas só desenham.

`unit/combate/fight-juice` (Parte 6: hit-stop, câmera, letreiro, quase KO, palavras de combo, sombra, poeira, poses e paletas, mais a ligação na
tela de batalha) e `unit/hud/contador-de-diamantes` (onde o contador aparece e onde não).

`unit/mundo/juice-de-mundo-e-interface` (Parte 7: números flutuantes, faixa de missão, baú por raridade, voo de ícones, contadores rolantes,
abertura de chefe, critérios de estrela, revanche e sequência, mais a ligação nas telas por leitura do código-fonte).
`unit/versus/ranking-local-e-dica-de-dificuldade` (14) e `unit/treino/tutorial-treino-replay-e-reduzir-efeitos` (21): Parte 8 (ranking, dica,
tutorial, lista do treino, replay, reduzir tremor e clarão, vitória sem poluição).

## O que os testes NÃO cobrem
Nada aqui roda em aparelho: sensação do pulo e da movimentação, desempenho das partículas, layout em celulares reais e áudio
precisam de teste manual (veja `docs/APK_CHECKLIST.md`).

## Notas por entrega
Registro do que cada entrega acrescentou aos testes (histórico: números e nomes valem para a data de cada uma).

### Parte 9: medidor de desempenho
`unit/sistema/medidor-de-desempenho` (contas e ligação) e `e2e/sistema/medidor-de-desempenho.e2e.mjs` (liga pela tela, mede FPS
real, confere que cai sob carga, que não cobre os controles e gera capturas com `SHOTS_DIR`).

### ZIP 2: compra nas lojas
`unit/itens/compra-na-loja` (regras, carteira e mochila reais, oferta relâmpago, save) e `e2e/itens/compra-na-loja.e2e.mjs`
(cliques reais na loja da praça e na costureira, com capturas via `SHOTS_DIR`).

### ZIP 3: cena de entrada de chefe
`unit/combate/cena-de-chefe` (linha do tempo, quem ganha cena, nome, bloqueio de comandos na abertura) e
`e2e/combate/cena-de-chefe.e2e.mjs` (entrada, pular, pausar, sair, reentrada, derrota, vitória e celular, com capturas via `SHOTS_DIR`).


### ZIP 4: contador de moedas
`unit/hud/contador-de-moedas` (contas do aviso, quadros, MODO LEVE/REDUZIR TREMOR, saldo real do `playerState`, ligação nas telas) e
`e2e/hud/contador-de-moedas.e2e.mjs` (ganho pelo câmbio, gasto na loja, soma de mudanças seguidas, HUD = economia = save, recarga e
tela pequena, com capturas via `SHOTS_DIR`).

### ZIP 5: caminhos da história
`unit/historia/caminhos-da-historia` (15 missões de caminho novas: só existem para quem fez a escolha com aquela opção, cadeia passo a passo,
recompensa paga uma vez, pontos de final, fala do NPC no passo certo, save e as traduções en, es, fr e ja, inclusive nome e papel dos NPCs) e
`e2e/historia/caminhos-da-historia.e2e.mjs` (lista de missões e fala do Vovô Bento no mundo, nos 5 idiomas, trocando o idioma pelas opções, e a escolha do Bento criando a missão de caminho). As traduções ficam em
`tools/story-i18n/dogge.json` e são geradas com `node tools/build-story-texts.cjs`.

### ZIP 7: campanha base do Dogge em 5 idiomas
`unit/i18n/cobertura-dogge` (as 124 missões do Dogge, 15 de caminho incluídas: todo título, dica, capítulo, fala e passo da cadeia tem en, es, fr e ja; ja em escrita japonesa; números, marcadores `{...}` e ausência de travessão conferidos; nada fica igual ao português, salvo nomes como "Meme Fighter"; os arquivos `dogge.json` e `dogge.2.json` batem com as tabelas geradas).
No navegador, `e2e/historia/caminhos-da-historia.e2e.mjs` também confere o capítulo 1 e a primeira missão base na lista, nos 5 idiomas.
As traduções das missões ficam em `tools/story-i18n/dogge.2.json`.

### ZIP 8: NPCs e escolhas do Dogge em 5 idiomas
`unit/i18n/cobertura-npcs-dogge` (nome, papel e falas de todos os NPCs do mundo e opções, introdução e resultado das escolhas, em en, es, fr e ja; ja em escrita japonesa; números, marcadores e travessões; só nomes próprios iguais ao português; o nome do NPC bate com o das dicas das missões; os três arquivos `dogge*.json` batem com a tabela gerada) e
`e2e/historia/npcs-do-dogge.e2e.mjs` (a Iara no mundo: nome, papel e fala padrão nos 5 idiomas, trocando o idioma pelas opções). As traduções ficam em `tools/story-i18n/dogge.3.json`.

### ZIP 9: interface enxuta (loja em vitrine e tela de vitória)
`unit/itens/vitrine-da-loja` (catálogo por categoria, história e efeitos de cada produto nos 5 idiomas, compra com Diamond Meme, preço em diamante
convertido do preço em moeda, pacotes de moedas, ligação na tela) e `e2e/itens/vitrine-da-loja.e2e.mjs` (abas e setas, cartão sem raridade escrita nem
descrição, ficha com raridade, história e efeitos, compra com moeda e com diamante pela ficha, aba PREMIUM, saldo salvo na conta e a ficha nos 5 idiomas).
`e2e/itens/compra-na-loja` e `e2e/hud/contador-de-moedas` leem o preço no cartão da vitrine (o botão só diz COMPRAR).
`unit/combate/vitoria-enxuta` (prêmios em campos separados: moedas, XP, diamantes, achados e lutadores liberados; as fichas da tela de vitória).
Dois testes que liam o código da loja antiga (`unit/itens/compra-na-loja`, `unit/mundo/juice-de-mundo-e-interface`) foram ajustados para a loja nova.
Com `SHOTS_DIR`, o e2e da vitrine grava as capturas `01-vitrine-itens`, `02-ficha`, `03-premium` e `ficha_<idioma>`.

### ZIP 10: catálogo maior e lojas por mapa com estoque sorteado
`unit/itens/loja-diaria-por-mapa` (catálogo com pelo menos 58 itens, 10 armaduras e 6 mochilas à venda; ícone, nome e história nos 5 idiomas de cada produto novo;
perfis de loja de cada mapa com título traduzido; sorteio determinístico por loja, dia e semente do mundo; quantidades respeitadas; itens fixos como o piolet no gelo e a alga
nas lojas do mar; todo item aparece alguma vez; semente gravada e restaurada pelo save; virada do dia à meia-noite do relógio do jogo e do relógio real).
`e2e/itens/loja-por-mapa.e2e.mjs` entra pela porta de cada loja (praça, gelo, vulcão, ruínas e acampamento), confere o título, o aviso de renovação e que cada mapa vende uma coisa
diferente, que sair e voltar no mesmo dia mantém o estoque, que o dia seguinte e outro mundo mudam o estoque e que a compra de um item do dia desconta o preço.
Com `SHOTS_DIR` grava `10-porta-<mapa>` e `11-loja-<mapa>`.
`unit/combate/vitoria-enxuta` foi adaptado: o chefe mostra só o nome (sem "CHEFE DERROTADO!"), o lutador liberado aparece só com o nome e os diamantes saem como um "+N" flutuando.
`e2e/combate/cena-de-chefe` passou a esperar só o nome do chefe na vitória. `unit/conta/platina-metas`, `unit/mar/mergulho` e `unit/historia/vida-persistente-armaduras-e-npcs` passaram a ler as listas das lojas dos perfis.
Os ícones novos vêm de `tools/make_shop_icons.py` (rodar depois `python3 tools/gen_icon_registry.py`).
A renovação usa a meia-noite do relógio do jogo; para usar a do relógio do aparelho, troque `SHOP_RENEWAL_MODE` para `'real'` em `src/game/items/shopMarket.ts`.

### ZIP 11: venda, eventos de mercado, lojas nos mapas que faltavam e armaduras novas
`unit/itens/venda-e-eventos` (o mercador paga metade do preço de tabela; ficha do cassino e piolet não se vendem; comprar e revender nunca dá lucro, nem com oferta
relâmpago, liquidação e Preço Camarada; `sellItem` limita à quantidade da mochila e não aplica o bônus de moedas da mochila; aba VENDER presente mesmo vazia; exatamente
uma loja por dia com evento, o mesmo para a mesma semente, e só os tipos que a loja permite; ofertas relâmpago nunca repetem o estoque do dia; perfis do cassino, da Ilha dos Cães
e das Trevas; vendedoras andantes com posição no mapa; 8 armaduras novas com nome, história e ícone; nome e descrição de TODO item, armadura e mochila nos 5 idiomas, com os mesmos números
do português; `ITEMS[id].name` e `.description` seguem o idioma atual).
`e2e/itens/venda-e-eventos.e2e.mjs` anda até o balcão da loja dentro do cassino, confere que ABRIR LOJA não encosta no direcional em 1280x720, 844x390 e 390x800, abre a aba VENDER,
vende uma unidade e confere o valor mostrado, o aviso e a quantidade restante, e abre um dia com liquidação (pílula e faixa -25%). Com `SHOTS_DIR` grava `19-balcao`, `20-botoes-<tela>`, `22-aba-vender` e `24-liquidacao`.
`cobertura-npcs-dogge` continua passando: as falas, nomes e cargos das duas vendedoras novas estão em `tools/story-i18n/dogge.3.json`.
Regras de venda: `src/game/items/shopSell.ts`. Eventos: `src/game/items/shopMarket.ts` (`marketEvent`, `rollShopWithEvent`). Textos dos itens: `itemNames.ts` e `itemDescs.ts`, aplicados em
`ITEMS`, `ARMORS` e `BAGS` por `itemLocalize.ts`. Os ícones das armaduras novas vêm de `tools/make_shop_icons.py` (rodar depois `python3 tools/gen_icon_registry.py`).
As traduções não passaram por revisão de falante nativo. Só itens podem ser vendidos (armaduras e mochilas não).

### ZIP 12: interface em celular deitado, desempenho do mundo, portas, letreiro LOJA, interruptor e segurar para apagar
`unit/interface/controles-layout-e-portas` (medidas de tela baixa e faixa reservada para o VOLTAR; regras do interruptor elástico e do botão de segurar, com MODO LEVE e REDUZIR; contador de diamantes
em tela baixa; quais prédios são loja; tabelas de movimento do letreiro; blocos do mapa montados só perto da tela, `makeNear` e `chunkListForViewport`; varredura de portas e ponto de saída;
apagar mundo sem segunda tela) e `unit/desempenho/minimapa-em-imagem` (o minimapa vira uma imagem PNG de 1 pixel por bloco, conferida contra o `zlib` do Node).
`e2e/interface/sem-sobreposicao.e2e.mjs` abre 12 telas do menu em 5 tamanhos de celular deitado (818x390, 844x390, 740x360, 667x375, 932x430) e confere, medindo o pedaço visível de cada
botão (já recortado pelas áreas de rolagem), que nenhum cruza o VOLTAR nem o contador de diamantes nem sai da tela; confere as subpáginas do Status, o interruptor das Opções (liga, desliga,
grava, a bolinha anda) e o botão de segurar para apagar (toque rápido e soltar antes não apagam; segurar até o fim apaga).
`e2e/mundo/portas-letreiro-e-blocos.e2e.mjs` confere na praça (818x390) menos de 3.000 elementos na tela, o letreiro LOJA sobre as lojas (com a moeda no lugar do "O") e nenhum em casa comum,
a loja distante nem montada, entrar e sair sem reabrir o prédio (andar para o lado e para baixo logo depois de sair) e 12 portas abrindo e fechando.
Desempenho, medido no Chromium sem tela (844x390, praça, CPU 4x mais lenta): elementos na tela 7.812 -> 1.295 e imagens 1.249 -> 237; andando, de 10 para 55 quadros por segundo.
As causas eram: o minimapa montava ~2.600 Views e refazia tudo a cada área descoberta; 9 blocos de 24x24 sempre montados; uma imagem por pedra; e prédios, cenário, NPCs, itens e luzes
desenhados mesmo longe da tela. Agora só os blocos de 12x12 que tocam a tela (mais 128 px de folga) ficam montados e tudo o mais passa por `makeNear` (`src/game/world/viewCull.ts`).
Os dados do mundo já eram gerados sob demanda (0,02 ms por bloco), então isso não era o problema. Os números acima são de navegador de computador; não foram medidos em Android nem iOS de verdade.
Portas: o ponto de saída fica um tile abaixo da porta (`exitSpot`), a porta vale quando o corpo passa por ela no quadro (`sweepDoorTile`, também com passo grande), e ela fica travada até o
personagem sair de cima dela, com 600 ms de folga depois de sair do prédio. Letreiro: `src/game/world/ShopSign.tsx` (paira sobre o telhado, centrado no prédio e logo acima do beiral, com uma setinha para a loja; um relógio por letreiro; parado em MODO LEVE/REDUZIR).
Interruptor: `src/game/ui/ToggleSwitch.tsx`; botão de segurar: `src/game/ui/HoldToConfirm.tsx`; regras comuns em `src/game/ui/controlMotion.ts`. As traduções novas (3 textos) não passaram por revisão de falante nativo.
Os e2e `sistema/medidor-de-desempenho` e `sistema/opcoes-graficas-e-platina` passaram a ler o interruptor pelo testID (`aria-checked`) em vez dos botões LIGADO/DESLIGADO.

### ZIP 13: dinâmica do combate (freio pelo dano, câmera do nocaute, partículas por golpe, tom dos sons e música reativa)
`unit/combate/dinamica-do-combate` (39 testes) cobre as regras puras de `src/game/juicy/combatDynamics.ts`, a câmera em `fightJuice.ts`, as formas em `battle/combatFx.ts` e a ligação no `BattleScreen`/`audioManager`.
Já existiam e não foram refeitos: freio fixo por tipo de golpe (`hitStopMs`), câmera lenta e aproximação no nocaute, contador de combo, faíscas de contato e sons de golpe. O que foi somado:
- Hit-stop proporcional: `hitStopForDamage` multiplica o freio do tipo (FORTE 45, crítico 70, SUPER 110 ms) por 0,55 a 1,5 conforme a fração da vida máxima do atingido (satura em 12%); golpe comum só ganha até 18 ms
  quando tira 5% ou mais; combo acima de 3 golpes encurta o freio (até -45%); bloqueio e golpe sem dano não congelam; teto de 140 ms; MODO LEVE vale metade; REDUZIR EFEITOS zera.
- Câmera do nocaute: a força vem do último golpe (`koPower`, 0,7 a 1,5), o foco acompanha o corpo que cai (`koTrack`, suavizado), na segunda metade desliza até o meio entre o caído e o vencedor e a câmera
  inclina um pouco para o lado da queda (1,7 graus na luta decidida, 0,9 no round; metade em MODO LEVE; sem nada em REDUZIR EFEITOS).
- Partículas por tipo (`spawnImpactShapes`): FORTE = anel de choque; crítico = anel + riscos compridos; SUPER = anel duplo + riscos + brasas que sobem. Em MODO LEVE só o anel. O teto de partículas continua valendo.
- Som: `SfxVariator` varia o tom em até 6% e o volume em até 8% a cada golpe, sem repetir o tom do golpe anterior, e o tom sobe 1,5% por golpe de combo (teto +12%); em MODO LEVE tudo pela metade.
  `playSfx` aceita `rate` e devolve o tom original quando não é pedido.
- Música reativa (`MusicDynamics`): perto do nocaute (vida de alguém abaixo de 25%), no round final e em combo longo a música acelera até 8% e fica um pouco mais alta; na câmera lenta do nocaute desacelera e abaixa;
  no ultimate abaixa rápido e volta devagar. Tudo suavizado, mantém o tom, volta ao normal ao fim da luta e ao sair da tela. Em MODO LEVE a velocidade não muda (só o volume, pela metade).
`e2e/combate/dinamica-do-combate.e2e.mjs` luta de verdade contra a CPU e confere: anéis de choque nos golpes fortes; riscos e brasas no SUPER; em MODO LEVE só anéis; sons de golpe tocando com 40 velocidades
diferentes, todas entre 0,93 e 1,06; sem erros de página. Conferido à parte no navegador: no nocaute a arena inclina até 2,4 graus e volta. A variação de tom e a música reativa foram medidas pelo valor de
`playbackRate` aplicado ao elemento de áudio do navegador; não foram ouvidas em Android nem iOS de verdade, e a música reativa depende de cada aparelho aceitar mudar a velocidade sem mudar o tom.
O e2e `combate/game-feel` continua com a instabilidade que já tinha.
