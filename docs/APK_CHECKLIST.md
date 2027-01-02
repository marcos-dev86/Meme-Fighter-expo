# Checklist do APK / lançamento

Conferido contra `app.json`, `eas.json` e `package.json` em janeiro de 2027. Itens marcados valem **por leitura do projeto**: nenhum APK foi
gerado nem testado em aparelho durante essa conferência.

## O que já está configurado
- [x] Nome "Meme Fighter", slug `meme-fighter-rpg`, versão `1.0.0`, orientação `landscape`.
- [x] `android.package` = `com.marcosros4.memefighterrpg`; ícone adaptativo (primeiro plano, fundo e monocromático).
- [x] `eas.json`: `preview` gera APK (ambiente `preview` do EAS), `production` gera AAB com `autoIncrement` (`appVersionSource: remote`).
- [x] Expo SDK 58, React Native 0.88, React Compiler ligado.
- [x] Plugins: `expo-router`, `@config-plugins/react-native-webrtc`, `./plugins/withWebrtcLan` (hotspot), `expo-splash-screen`, `expo-asset`.
- [x] Saves antigos migram sem erro (`tests/unit/conta/saves-antigos.test.mjs`).
- [x] `npm test` passa e `npm run check:i18n` não acha problemas. `npx tsc --noEmit` aponta 12 erros antigos.

## Antes de gerar o APK
1. **Chave do multiplayer:** `EXPO_PUBLIC_APP_KEY` no ambiente `preview` do EAS, igual à `APP_KEY` da API (ver `README.md`).
   Para o perfil `production`, cadastre também no ambiente `production` e acrescente `"environment": "production"` ao perfil no `eas.json`.
2. **API publicada e respondendo** (ver o README do repositório da API).
3. Rode `npx expo-doctor` e `npx expo install --check` (precisam de internet).
4. **Script `lint`:** `package.json` tem `"lint": "expo lint"`, mas o ESLint não está nas dependências. Rode `npx expo lint` uma vez (ele oferece instalar)
   ou remova o script.
5. Confira `version`, o ícone (`assets/images/icon.png`) e a tela de abertura (`assets/images/splash-icon.png`).
6. **Tamanho:** os assets somam cerca de 80 MB no repositório (áudio ~31 MB, sprites ~22 MB, quadros-fonte ~18 MB, o resto ~11 MB). Os quadros-fonte
   (`assets/sprites-v2-extra/`) não são importados pelo jogo. Confira o tamanho do APK depois do primeiro build.

## Testar num aparelho Android de verdade
- Multiplayer: roteiro completo em `docs/TESTE_ONLINE.md`.
- Controles com dois dedos, ícones dos botões e toque duplo para dash.
- Cutscenes (movimento, fala, pular, skin e chapéu, apelido) e a cena de subir de nível em chãos diferentes.
- Áudio (músicas, sons, ambientes por região, dia e noite) e vibração; RESPOSTA TÁTIL desliga a vibração.
- Desempenho da luta e do mundo em aparelho fraco, com e sem MODO LEVE e as opções gráficas.
- Efeitos de sensação (`docs/EFEITOS.md`), pausa e retomada, salvar e carregar os mundos.

## Antes de publicar na Play Store
1. **Assinatura:** o EAS gera e guarda o keystore; faça o backup (`eas credentials`). `*.jks` e `*.keystore` já estão no `.gitignore`.
2. **Privacidade e classificação:** o jogo **usa rede**. Quem abre o multiplayer grava na API o nome escolhido e o ícone, além de pedidos de amizade e
   convites; o endereço IP só é guardado como código (hash), para limitar pedidos. Quem joga na mesma sala recebe, entre os aparelhos, o nome, a
   posição, o nível, a vida e a aparência do personagem. O resto do progresso fica no aparelho. Não há anúncios. A política de privacidade e o formulário de dados do
   Play Console precisam dizer isso.
3. **Licenças:** resolva os itens sinalizados em `docs/ASSETS_LEDGER.md` (músicas e efeitos) e em `assets/sea/CREDITS.md`.
4. **Arquivo `LICENSE`:** é o modelo MIT do Expo (em nome da 650 Industries). Troque pelo texto que você quer para o seu projeto.

## Comandos
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview      # APK para testar
eas build -p android --profile production   # AAB para a Play Store
```
