# Meme Fighter RPG

<p align="center">
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/images/game-logo-gold.png" alt="Meme Fighter RPG" width="150" />
</p>

<h3 align="center">Um universo de memes, batalhas e aventuras.</h3>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Em%20desenvolvimento-orange?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Engine-Migra%C3%A7%C3%A3o%20para%20Godot-478CBF?style=for-the-badge&logo=godotengine&logoColor=white" />
  <img src="https://img.shields.io/badge/Plataforma-PC%20%7C%20Mobile-blue?style=for-the-badge" />
</p>

---

## 🎮 Sobre o jogo

Meme Fighter RPG é um RPG de ação 2D que mistura exploração, combates, personagens inspirados na cultura de memes e elementos tradicionais de RPG.

O jogador pode explorar diferentes regiões, conhecer personagens, realizar missões, enfrentar inimigos e desbloquear novos lutadores.

O universo do jogo combina humor, referências à internet, aventuras e batalhas.

## 🧑‍🎤 Personagens

O jogo possui um elenco de personagens com estilos, características e identidades próprias.

<p align="center">
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/avatars/dogge.png" alt="Dogge" width="110" />
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/avatars/npc_vermelhao.png" alt="Red" width="110" />
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/avatars/gadigago.png" alt="Gadigago" width="110" />
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/avatars/cara_tranquilo.png" alt="Cara Tranquilo" width="110" />
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/avatars/npc_shiba_manso.png" alt="Shiba Manso" width="110" />
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/avatars/npc_moai.png" alt="SigmaBoy" width="110" />
</p>

<p align="center">
    <sub>Dogge • Red • Gadigago • Cara Tranquilo • Shiba Manso • SigmaBoy</sub>
</p>

Hoje são **14 lutadores jogáveis**, cada um com história própria (Dogge, Gadigago, Orc, Soldado, Rei dos Cães, Tank, Ninja, Kuroshio, Mystic, Troll Face, Cara Tranquilo, Sahur, Sahur God e Sahur Evil). Os três dragões aparecem como chefes. Há ainda NPCs, inimigos e criaturas do universo do jogo.

## ⚔️ Principais funcionalidades

### Exploração
- Mundo com diferentes regiões e ambientes.
- NPCs e interações.
- Baús, recompensas e eventos.
- Áreas secretas e locais especiais.
- Exploração marítima e regiões submersas.

### Sistema de combate
- Batalhas em arena.
- Diferentes personagens jogáveis.
- Ataques e habilidades especiais.
- Combos e efeitos de impacto.
- Inimigos, adversários especiais e chefes.
- Modo Versus, torre e classificação local.

### Multiplayer em rede local
- Salas de até 5 jogadores, com o host como servidor.
- Perfil com nome único e ícone, amigos e convites.
- Mundo do host compartilhado, com progresso individual.
- Chefes em grupo e PvP (no mapa ou na arena).

### RPG e progressão
- Sistema de missões.
- Campanhas e narrativa.
- Diálogos e personagens secundários.
- Desbloqueio de personagens.
- Equipamentos e recompensas.
- Progressão do jogador.

### Mundo e conteúdo
- Regiões com características próprias.
- Eventos e encontros especiais.
- NPCs com funções diferentes.
- Campanhas e desafios.
- Conteúdo secundário e descobertas.

---

## 🚧 Estado atual do projeto

- **Versão jogável (este repositório):** Expo / React Native + TypeScript, para Android, com multiplayer em rede local.
- **Próxima versão:** o projeto está em reformulação e migração para a **Godot Engine 4** (detalhes em [Nova versão](#%EF%B8%8F-nova-versão--godot-engine)).

> A versão atual e a nova versão em desenvolvimento fazem parte da evolução do mesmo projeto. A migração está sendo realizada gradualmente, preservando a identidade e os elementos característicos do Meme Fighter RPG.

---

## 📲 Instalar e rodar

### Requisitos
- Node.js (os testes deste repositório foram rodados com o Node 22) e npm.
- Conta no [Expo](https://expo.dev) para gerar o APK pelo EAS.
- Celular Android. O multiplayer **não funciona no Expo Go**: usa código nativo (WebRTC).

### Preparar o projeto
```bash
npm ci
```
Para o multiplayer, copie `.env.example` para `.env.local` e preencha:

| Variável | O que é |
|---|---|
| `EXPO_PUBLIC_APP_KEY` | a mesma `APP_KEY` configurada na API |
| `EXPO_PUBLIC_API_URL` | opcional; sem ela vale `https://server-meme-fighter.vercel.app` |

Sem a chave, o jogo funciona sozinho e a API recusa os pedidos do multiplayer. **Nenhuma senha ou chave vai para o Git** (`.env.local` já está no `.gitignore`).

### Gerar o APK (EAS)
O EAS não lê o seu `.env.local` (ele não vai para o Git), então cadastre a chave no ambiente `preview` uma vez:
```bash
npm install -g eas-cli
eas login
eas env:create --name EXPO_PUBLIC_APP_KEY --value SUA_CHAVE --environment preview --visibility sensitive
eas build -p android --profile preview
```
Instale o APK pelo link ou QR que o EAS mostrar. O perfil `production` gera AAB (Play Store); veja o [checklist de lançamento](docs/APK_CHECKLIST.md).

### Rodar no computador
```bash
npx expo start --web    # abrir no navegador
```
No navegador, o multiplayer só conecta se a API tiver `ALLOWED_ORIGIN` com o endereço da versão web. No celular, teste pelo APK.

---

## 👥 Jogar com amigos

- Até **5 jogadores**, contando o host. Todos precisam estar na **mesma rede**: o mesmo Wi-Fi ou o roteador (hotspot) de um dos celulares.
- O celular do host é o servidor. A partida vai direto entre os aparelhos (WebRTC); a API só apresenta um ao outro e guarda nome, ícone, pedidos de amizade e convites.
- **Pedidos de amizade funcionam à distância**; jogar junto, só na mesma rede.
- **Cada jogador tem o seu progresso:** missões, itens e moedas ficam no save de quem joga.

No jogo: **MUNDOS → Amigos** → salvar o nome → um toca em **CRIAR SALA**, os outros digitam o código em **ENTRAR** → **ENTRAR NO MUNDO DO HOST**. É preciso ter um mundo próprio criado.

Juntos vocês podem explorar o mundo do host, enfrentar os mesmos inimigos, lutar em grupo contra os chefes e fazer PvP no mapa ou na arena.

Roteiro completo de teste em dois celulares: [docs/TESTE_ONLINE.md](docs/TESTE_ONLINE.md). API: [api-meme-fighter-expo](https://github.com/marcos-dev86/api-meme-fighter-expo).

---

## ✅ Testes
```bash
npm test               # testes de lógica (Node); leva alguns minutos
npm run check:i18n     # textos em pt, en, es, fr e ja
npx tsc --noEmit       # tipos (há 12 erros antigos conhecidos)
```
Os testes de navegador (Playwright), os do multiplayer e as falhas conhecidas estão em [docs/TESTES.md](docs/TESTES.md). Tudo foi rodado em Linux; **nada foi testado ainda em aparelho real** e os testes não foram rodados no Windows.

---

## 🛠️ Tecnologias da versão atual

- Expo SDK 58, React Native 0.88, React 19, TypeScript
- Expo Router (telas em `src/app/`)
- react-native-webrtc (multiplayer), react-native-reanimated, react-native-svg
- API: Vercel + Neon, em repositório separado

A nova versão está sendo desenvolvida com Godot Engine 4, GDScript e o sistema de cenas e nós da Godot.

## ⚠️ Limitações conhecidas

- O multiplayer nunca foi testado em celulares de verdade.
- O nome não tem senha: depois de reinstalar o jogo, o nome antigo continua ocupado.
- Quem está dentro de uma casa, no cassino ou mergulhando não aparece no mapa dos outros.
- No máximo 10 inimigos ativos no mundo.
- A chave do app vai dentro do APK e pode ser extraída; ela barra scripts simples, não um atacante dedicado.
- A licença de algumas músicas e de parte dos assets do mar precisa ser resolvida antes de publicar (veja [docs/ASSETS_LEDGER.md](docs/ASSETS_LEDGER.md) e [assets/sea/CREDITS.md](assets/sea/CREDITS.md)).

---

## 📁 Estrutura

| Diretório | Conteúdo |
|---|---|
| `src/app/`, `src/screens/` | Rotas e telas |
| `src/game/battle/` | Sistemas de combate |
| `src/game/world/` | Sistemas de exploração |
| `src/game/story/` | História, campanhas e missões |
| `src/game/net/` | Multiplayer |
| `assets/avatars/` | Retratos dos personagens |
| `assets/sprites-v2/` | Sprites e animações |
| `assets/scenes/` | Cenários e artes de ambientes |
| `assets/audio/` | Músicas e efeitos sonoros |
| `assets/ui/` | Recursos da interface |
| `plugins/` | Ajuste do WebRTC para o roteador do celular |
| `tests/` | Testes |
| `tools/` | Scripts que geram sprites, ícones e textos |
| `docs/` | Documentação técnica |

## 📚 Documentação

| Documento | Assunto |
|---|---|
| [TESTE_ONLINE](docs/TESTE_ONLINE.md) | Testar o multiplayer em dois celulares |
| [TESTES](docs/TESTES.md) | Como rodar os testes e o que falha |
| [APK_CHECKLIST](docs/APK_CHECKLIST.md) | Antes de gerar o APK ou publicar |
| [HISTORIA](docs/HISTORIA.md) e [CAMPANHAS](docs/CAMPANHAS.md) | Narrativa e campanhas |
| [HABILIDADES](docs/HABILIDADES.md) | Habilidade de cada personagem |
| [EFEITOS](docs/EFEITOS.md) | Efeitos visuais e de sensação |
| [CUTSCENES](docs/CUTSCENES.md) | Cenas feitas por código |
| [MUNDO_E_MOVIMENTO](docs/MUNDO_E_MOVIMENTO.md) | Mapa, colisão e movimento |
| [FUNDOS_E_TELAS](docs/FUNDOS_E_TELAS.md) | Cenários das telas |
| [SPRITES_V2](docs/SPRITES_V2.md) | Como os sprites são importados |
| [MEMES](docs/MEMES.md) | Onde cada meme aparece (arquivo gerado) |
| [ASSETS_LEDGER](docs/ASSETS_LEDGER.md) | Origem e licença dos assets |
| [AUDIT](docs/AUDIT.md) | Histórico técnico |

---

## 🖥️ Nova versão — Godot Engine

A próxima geração do Meme Fighter RPG está sendo construída na **Godot Engine 4**, com foco inicial em PC e arquitetura preparada para futura adaptação para dispositivos móveis.

A decisão de migrar para a Godot tem como objetivo permitir uma evolução técnica mais ampla, especialmente nos sistemas de combate, animação, física, renderização e gerenciamento de cenas.

### Objetivos da nova versão

| Área | Objetivo |
|---|---|
| Engine | Godot Engine 4 |
| Linguagem | GDScript |
| Plataforma inicial | PC |
| Plataforma futura | Android e iOS |
| Combate | Sistema reconstruído e aprimorado |
| Interface | UI adaptável a diferentes resoluções |
| Arquitetura | Modular e escalável |
| Performance | Otimização para diferentes dispositivos |

A intenção é manter uma única base de código, evitando a necessidade de desenvolver versões independentes para PC e mobile.

---

## 📌 Desenvolvimento

O desenvolvimento é realizado de forma incremental, com foco em qualidade, organização e estabilidade.

As prioridades da migração são:

1. Fundação técnica do novo projeto Godot.
2. Reconstrução da interface.
3. Sistemas fundamentais.
4. Personagens e animações.
5. Sistema de combate.
6. Exploração e sistemas de RPG.
7. Campanhas e conteúdo.
8. Polimento e otimização.
9. Adaptação para dispositivos móveis.

---

## 🔗 Repositório

**GitHub:** [marcos-dev86/meme-fighter-game](https://github.com/marcos-dev86/meme-fighter-game)

---

<p align="center">
  <img src="https://raw.githubusercontent.com/marcos-dev86/Meme-Fighter-Game/main/assets/images/game-logo-gold.png" alt="Meme Fighter RPG" width="180" />
</p>

<h3 align="center">Meme Fighter RPG</h3>
<p align="center">Uma nova era está sendo construída.</p>
