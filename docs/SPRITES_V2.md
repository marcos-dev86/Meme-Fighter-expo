# Sprites dos lutadores: como funcionam e como trocar

## Estrutura
| Pasta ou arquivo | O que é |
| --- | --- |
| `tools/art_src/sheets/<personagem>.png` | folhas originais do dono (16 personagens e a segunda folha do orc). **Nunca são apagadas.** |
| `assets/sprites-v2/<personagem>/` | quadros base (`<pose>.png` e `ORIGEM.json`), registrados em `src/game/battle/spritesV2.ts` (gerado) |
| `assets/sprites-v2-extra/<personagem>/` | quadros extras na qualidade original (andar, pulo, golpes e aura em sequência). É a fonte; o jogo não importa daqui |
| `assets/sprites-v2/<personagem>/x/` | cópia recortada dos extras que o jogo usa, registrada em `src/game/battle/spritesExtra.ts` (gerado) |
| `assets/skins-v2/` e `src/game/cosmetics/wearV2.ts` | skins, chapéu, capa e âncoras |

Os quadros extras entram **por cima** dos base (`battle/sprites.ts`). Eles existem para os 14 lutadores jogáveis; os 3 dragões e o Sea Beast usam só
os base. Não comprima nem otimize os arquivos de `assets/sprites-v2`.

## Comandos
```bash
python3 tools/import_sheets.py [personagem ...]            # folhas -> assets/sprites-v2 + spritesV2.ts
python3 tools/make_wear_v2.py                              # depois do anterior: skins e âncoras (Dogge e Gadigago)
python3 tools/import_sprites_extra.py assets/sprites-v2-extra   # extras -> x/ + spritesExtra.ts
python3 tools/import_poseidon.py <personagem.png>          # Kuroshio
python3 tools/import_sea_beast.py <pasta das folhas>       # Sea Beast
```
Os scripts de `tools/art/` (`stride.py`, `aura.py` e apoio) geraram parte dos quadros extras. Precisam de Pillow, NumPy e SciPy.

- `import_sheets.py` reduz os quadros (`tools/png_opt.py`: corpo com até 200 px e 256 cores). Para manter sem perdas: `MF_NO_OPT=1` antes do comando
  (no PowerShell: `$env:MF_NO_OPT=1`).
- `import_sprites_extra.py` só recorta a margem; não reduz cores.

## Modelo de folha reconhecido
| Linha | `std` (gadigago, dogge, sahur) | `soldier` | `orc` |
|---|---|---|---|
| 0 | retrato grande + 5 passos | idem | idem |
| 1 | guarda, soco curto, soco longo, investida | guarda, jab, soco longo, recuo, carregando | frente, costas, agachado, golpe com arco |
| 2 | aura, bola, rastro, conjurar, levando golpe | explosão de gelo, bola, rastro, conjurar, levando golpe | bola grande, bola pequena, rastro, levando golpe, nocaute |
| 3 | 4 expressões + nocaute | 4 agachados, ajoelhado, nocaute | 4 rostos |

As folhas que vieram depois têm cortes próprios (`SHEET_CFG` no importador). Se uma folha vier com outra contagem de quadros, o importador **para e
diz qual linha não bate**.

## Quadros no jogo
O motor usa `idle`, `walk`, `dash`, `flash` (soco curto), `strong` (soco longo), `hurt`, `ko`, `charge` (aura), `cast` (pose do ultimate), `ult`,
`guard` e `jump`, mais as variações numeradas que existirem (`animFrames` e `seqFrames`). Quadro que o personagem não tem cai num alternativo
(`resolvePose`: por exemplo `cast` vira `dash`). O tamanho em tela de cada lutador não muda com a troca de quadros.

Skins, chapéu, capa e arma são desenhados sobre os quadros base (`originalSprite`), então com item equipado valem os desenhos base.

## Particularidades
- **Dragões** (`green_dragon`, `ice_dragon`, `shadow_dragon`): o voo (idle, walk e ult) usa os desenhos antigos guardados em
  `tools/art_src/legacy_flight`, ampliados, porque as folhas não trouxeram um voo bom. O tamanho em tela vem do idle (`V2_LAYOUT_FROM_IDLE`).
- **Ninja:** recortado com `flood` (só o preto ligado à borda vira transparente), para capa e botas ficarem opacas. A sombra da folha é mantida.
- **Orc:** usa as duas folhas (`orc.png` e `orc_2.png`).
- Alguns quadros menores que o parado são ampliados só na tela (`AJUSTE` em `import_sprites_extra.py`).
