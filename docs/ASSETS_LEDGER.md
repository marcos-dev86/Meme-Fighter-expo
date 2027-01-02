# Registro de assets — Meme Fighter RPG

Este documento registra os arquivos recebidos no pacote `assets.zip` enviado pelo desenvolvedor. A declaração do desenvolvedor é que os assets do jogo, exceto áudios e músicas, foram criados por ele manualmente ou por scripts próprios.

## Política atualizada

- **Preservar** personagens, sprites, animações, avatares, logo, cenários, itens, ícones, memes, textos e demais recursos autorais enviados pelo desenvolvedor.
- Não substituir assets por placeholders por causa de nomes, memes ou referências visuais sem autorização explícita.
- Áudios e músicas são uma categoria separada: a procedência e a licença devem ser avaliadas arquivo por arquivo. Arquivos cuja licença não esteja confirmada devem ficar sinalizados para revisão e não ser distribuídos até a validação. Não excluir sons ou músicas em lote apenas pela extensão.
- A política anterior de “zero terceiros” e a blacklist de nomes/memes foram revogadas por interpretação incorreta do pedido original.

## Inventário

Contagem dos arquivos versionados em janeiro de 2027 (`git ls-files assets`).

| Caminho | Arquivos | Status | Origem / observação |
|---|---:|---|---|
| `assets/achievements/` | 133 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/audio/` | 74 | audio-a-revisar | Áudios recebidos no pacote; origem/licença individual ainda precisa ser validada antes da distribuição. |
| `assets/avatars/` | 58 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/boats/` | 12 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/buildings/` | 25 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/effects/` | 10 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/enemies/` | 29 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/furniture/` | 33 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/icons/` | 199 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/images/` | 13 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/items/` | 28 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/legacy-art/` | 42 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. Inclui os cenários das arenas (`stages/`, com entardecer e noite), gerados por script do autor e usados pelo combate, as telas antigas (`screens/`) e o `escudo.gif`. |
| `assets/npc-portraits/` | 10 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/npc-walk/` | 33 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/npcs/` | 33 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/scenes/` | 20 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/sea/` | 38 | a-confirmar | Pacote do mar enviado pelo autor; parte é de terceiros ou sem licença informada. Ver `assets/sea/CREDITS.md`. |
| `assets/skins-v2/` | 104 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/sprites-v2-extra/` | 668 | autoral-confirmado | Quadros extras (andar, pulo, golpes e aura em sequência) feitos a partir de `sprites-v2/`; os originais não mudam. No Orc e no Soldado a aura parte de artes enviadas pelo autor. É a fonte de `sprites-v2/<personagem>/x/` (`tools/import_sprites_extra.py`); o jogo não importa esta pasta diretamente. |
| `assets/sprites-v2/` | 1053 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. Inclui os quadros base (recortados das folhas do autor), as pastas `x/` com os quadros extras usados pelo jogo e o Sea Beast (recorte do pacote do mar, ver `assets/sea/CREDITS.md`). |
| `assets/textures/` | 23 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |
| `assets/ui/` | 7 | autoral-confirmado | Conteúdo visual/sonoro de interface informado pelo desenvolvedor como criado por ele manualmente ou por scripts e enviado no pacote assets.zip. |

## Observação sobre áudio

O pacote contém 74 arquivos em `assets/audio/`. Eles foram mantidos nesta etapa, pois não há evidência suficiente neste ambiente para determinar individualmente quais têm licença autorizada ou não. A revisão e eventual remoção devem considerar cada arquivo, sua fonte e os termos de uso aplicáveis.

### Verificação de metadados (fase do combate, dez/2026)

Nenhum áudio foi removido nem substituído.

- **Kevin MacLeod** (breaktime, comic_hero, goblin_king, move_forward, retrofuture, spy_glass, trapalhoes): os metadados indicam licença Creative Commons Attribution; o crédito já aparece na tela de Créditos.
- **Tabletop Audio** (forest_day, forest_night, frozen_wastes, ice_cavern, medieval_library, mountain_pass, open_ocean, secret_garden, winter_woods): o site publica as faixas sob CC BY-NC-ND 4.0 (https://tabletopaudio.com/about.html). Permite apenas uso não comercial, com crédito e sem obras derivadas. **Sinalizado para decisão do autor**: hoje não há crédito na tela de Créditos, e essas faixas tocam no mundo (`audio/music.ts`). Resolva antes de publicar.
- **Efeitos sonoros** (`assets/audio/sfx/`): sem metadados de origem. **Procedência a confirmar.**
- **Ambientes** (`assets/audio/ambient/`): o protótipo documenta que foram sintetizados por script próprio (`tools/make_ambient.py`).

O combate usa somente os efeitos sonoros do pacote e, como música, faixas de Kevin MacLeod.
