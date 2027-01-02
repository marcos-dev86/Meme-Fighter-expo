# Testar o online em 2 celulares Android

Nada disto foi testado em aparelho real ainda. Faça na ordem; se um passo falhar, anote o que apareceu na tela.

## 1. API (Vercel + Neon), uma vez só

1. No painel da Vercel, projeto da API → **Settings → Environment Variables**, confira:
   - `DATABASE_URL`: a connection string do Neon.
   - `APP_KEY`: chave longa e aleatória. Para gerar outra:
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. Se mudou alguma variável, faça **Redeploy** (a Vercel só lê no deploy).
3. Abra no navegador `https://server-meme-fighter.vercel.app/api/signal`. O certo é aparecer `{"error":"method"}`.
   As tabelas do Neon são criadas sozinhas no primeiro pedido.

A chave **nunca** vai para o Git. Os detalhes de publicação estão no README do repositório da API.

## 2. APK pelo EAS

Na pasta do jogo (a chave é a mesma `APP_KEY` da Vercel):

```
npm ci
npm install -g eas-cli
eas login
eas env:create --name EXPO_PUBLIC_APP_KEY --value SUA_CHAVE --environment preview --visibility sensitive
eas build -p android --profile preview
```

- Se a variável já existir: `eas env:list --environment preview` para conferir.
- Ao terminar, o EAS mostra um link/QR. Instale **o mesmo APK** nos dois celulares.
- Expo Go **não serve**: o online usa código nativo (WebRTC).
- Se o build falhar, me mande o trecho do log com o primeiro erro.

## 3. Preparar os celulares

- VPN desligada, relógio em automático, tela sempre acesa durante o teste.
- Os dois precisam de internet (a API só apresenta um ao outro; depois o jogo vai direto).
- O caminho no jogo: tela **MUNDOS** → aba **Amigos**.
- Cada celular precisa ter **um mundo próprio criado** no modo história: é nele que o progresso do jogador fica salvo.

## 4. Roteiro (marque o que passou)

Faça o bloco A em cada uma das três redes:

| Rede | Quem roteia | Quem cria a sala |
|---|---|---|
| 1 | mesmo Wi-Fi de casa | celular 1 |
| 2 | celular 1 (roteador) | celular 1 |
| 3 | celular 1 (roteador) | celular 2 |

**A. Conexão**
- [ ] Celular host: **CRIAR SALA** → aparece o código.
- [ ] Outro: digita o código → **ENTRAR** → os dois nomes aparecem.
- [ ] Os dois entram no mundo (host no mundo dele; convidado com **ENTRAR NO MUNDO DO HOST**).
- [ ] Com mais de um mundo salvo, o convidado toca em **Seu progresso** para escolher qual levar.
- [ ] Um vê o outro andar, com nick, nível, vida e energia.
- [ ] Vista skin, chapéu e capa em um dos celulares (Dogge ou Gadigago): o outro vê igual no mapa, andando para os dois lados.
- [ ] Aperte o **botão de pulo** (seta para cima): o outro vê o boneco subir e descer, sem atraso grande nem engasgo.
- [ ] Equipe uma **arma e um escudo** em um dos celulares: o outro vê os dois na mão, andando e golpeando.
- [ ] Um golpeia, levanta o **escudo** e segura a **aura**: o outro vê cada um enquanto durar.
- [ ] Um usa uma **poção** no mapa e depois atravessa de **barco**: o outro vê o efeito e o barco.
- [ ] Ficam 5 minutos conectados sem cair.

**B. Jogo (basta em uma rede)**
- [ ] Inimigos iguais nos dois; os dois causam dano.
- [ ] **Progresso separado:** o convidado chega com as moedas, itens e missões dele. O que ganhar ou concluir na visita aparece no save dele (abra o mundo dele depois) e **não** muda nada no host.
- [ ] No mundo dele, o convidado continua no mesmo lugar onde estava antes da visita.
- [ ] Inimigo morto com ajuda dos dois: cada um recebe o seu prêmio.
- [ ] Chefe em grupo: os dois no mundo do host, um desafia um chefe do mapa e o outro toca em **SIM** no convite. Aparece "Grupo: 2/5".
- [ ] O golpe de quem entrou tira vida do chefe; na vitória cada um recebe o prêmio no próprio save.
- [ ] Quem desafiou sai pelo menu (**VOLTAR AO MUNDO**): o outro recebe o aviso de luta cancelada.
- [ ] Com 3 a 5 celulares (se tiver): a luta continua fluida e os aliados aparecem com nome e vida.
- [ ] NPCs no mesmo lugar e mesma hora do dia nos dois (o relógio é o do host). Cada um conversa e faz a própria missão.
- [ ] PvP: os dois desligam o modo seguro e trocam golpes.
- [ ] Batalha em sala no mapa (convite, aceitar, pronto).
- [ ] **PvP na arena:** na sala de batalha, o líder toca em **Local: no mapa** até virar **na arena**; os dois confirmam e vão para a tela de luta. Os golpes tiram vida nos dois aparelhos.
- [ ] Na arena, **pausa → DESISTIR DO DUELO**: o outro vê **VOCÊ VENCEU** e os dois voltam ao mundo.
- [ ] Desafio **fora do mundo**: os dois na tela **Amigos**, um convida; a luta é na arena, no nível padrão do Versus (sem melhorias nem equipamento).
- [ ] Com 3 celulares: 2 contra 1 na arena; cada um vê os outros dois.
- [ ] Na arena e no chefe em grupo, os outros aparecem com skin, chapéu, capa, arma e escudo.
- [ ] No chefe em grupo, um é queimado ou congelado pelo chefe: o outro vê a cor do status nele, e ela some quando acaba.
- [ ] No 2 contra 1, o clarão branco de quem apanhou apaga logo em seguida.

**C. Amigos (pode ser em redes diferentes)**
- [ ] **SALVAR NOME** nos dois, um adiciona o outro, o outro aceita.
- [ ] Host com sala aberta convida → o aviso chega no outro.

**D. Quedas**
- [ ] Convidado minimiza por 30 s e volta.
- [ ] Desligar o Wi-Fi do convidado e religar.
- [ ] Host fecha o app: o convidado recebe o aviso de queda.

**E. Sprites e controles (um celular só)**
- [ ] Andar, pular, atacar e defender no mundo, no interior, no cassino e no mergulho: o boneco não muda de tamanho sem motivo nem sai do chão.
- [ ] Repetir com Dogge ou Gadigago, sem item e depois com chapéu, skin ou arma (com item, voltam os desenhos antigos; é esperado).
- [ ] Lutar com Cara Tranquilo, Dogking, Sahur e Tank (quadros novos).
- [ ] Botões de ação mostram o ícone na cor do botão e respondem com dois dedos; os de andar têm a cor do direcional.
- [ ] Opções > Efeito de combo: marcar e desmarcar vários; sem nenhum, a luta não mostra o combo.

## 5. Quando falhar

| Na tela | Causa provável |
|---|---|
| `(unauthorized)` | chave do APK diferente da `APP_KEY` da Vercel |
| `(not_configured)` | falta `APP_KEY` na Vercel |
| `(clock)` | relógio do celular errado |
| `(slow_down)` | muitos pedidos; espere 1 minuto |
| `(busy)` | muita gente entrando na mesma sala ao mesmo tempo; tente de novo |
| `(server)` | `DATABASE_URL` errada ou Neon fora; veja **Logs** na Vercel |
| `(Network request failed)` | celular sem internet |
| `(no_webrtc)` | está no Expo Go ou o APK é antigo |
| "Não conectou…" | redes diferentes, VPN, host com o app fechado, ou roteador que isola aparelhos (rede de visitantes) |

Me mande: qual rede (1, 2 ou 3), quem era o host, o passo que falhou e o texto exato da tela.
