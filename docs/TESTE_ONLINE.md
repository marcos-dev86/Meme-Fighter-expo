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

A chave **nunca** vai para o Git.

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
- [ ] Um vê o outro andar, com nick, nível, vida e energia.
- [ ] Ficam 5 minutos conectados sem cair.

**B. Jogo (basta em uma rede)**
- [ ] Inimigos iguais nos dois; os dois causam dano.
- [ ] Convidado ganha moeda/XP/item, sai, volta: o progresso continua.
- [ ] Chefe em grupo: os dois no mundo do host, um desafia um chefe do mapa e o outro toca em **SIM** no convite. Aparece "Grupo: 2/5".
- [ ] O golpe de quem entrou tira vida do chefe; na vitória os dois recebem prêmio e o chefe conta como vencido no host.
- [ ] Quem desafiou sai pelo menu (**VOLTAR AO MUNDO**): o outro recebe o aviso de luta cancelada.
- [ ] Com 3 a 5 celulares (se tiver): a luta continua fluida e os aliados aparecem com nome e vida.
- [ ] Missões: o visitante vê a mesma missão do host. Ele fala com o NPC indicado e a missão avança nos dois; feche o jogo do host e abra de novo para confirmar que ficou salva.
- [ ] Entrega de item (Mestre Gaspar → Iara): um pega o pacote e o outro entrega.
- [ ] Luta de missão vencida pelo visitante: a missão conclui no host.
- [ ] Dentro de uma casa, a conversa do visitante também chega ao host.
- [ ] NPCs no mesmo lugar e mesma hora do dia nos dois.
- [ ] O host precisa estar no mundo dele (não no menu) para a missão avançar na hora.
- [ ] PvP: os dois desligam o modo seguro e trocam golpes.
- [ ] Batalha em sala (convite, aceitar, pronto).

**C. Amigos (pode ser em redes diferentes)**
- [ ] **SALVAR NOME** nos dois, um adiciona o outro, o outro aceita.
- [ ] Host com sala aberta convida → o aviso chega no outro.

**D. Quedas**
- [ ] Convidado minimiza por 30 s e volta.
- [ ] Desligar o Wi-Fi do convidado e religar.
- [ ] Host fecha o app: o convidado recebe o aviso de queda.

**E. Sprites (um celular só)**
- [ ] Andar, pular, atacar e defender no mundo, no interior, no cassino e no mergulho: o boneco não muda de tamanho sem motivo nem sai do chão.
- [ ] Repetir com Dogge ou Gadigago, sem item e depois com chapéu, skin ou arma (com item, voltam os desenhos antigos; é esperado).
- [ ] Lutar com Cara Tranquilo, Dogking, Sahur e Tank (quadros novos).

## 5. Quando falhar

| Na tela | Causa provável |
|---|---|
| `(unauthorized)` | chave do APK diferente da `APP_KEY` da Vercel |
| `(not_configured)` | falta `APP_KEY` na Vercel |
| `(clock)` | relógio do celular errado |
| `(slow_down)` | muitos pedidos; espere 1 minuto |
| `(server)` | `DATABASE_URL` errada ou Neon fora; veja **Logs** na Vercel |
| `(Network request failed)` | celular sem internet |
| `(no_webrtc)` | está no Expo Go ou o APK é antigo |
| "Não conectou…" | redes diferentes, VPN, host com o app fechado, ou roteador que isola aparelhos (rede de visitantes) |

Me mande: qual rede (1, 2 ou 3), quem era o host, o passo que falhou e o texto exato da tela.
