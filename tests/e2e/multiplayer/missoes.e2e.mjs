/** Missões no mundo compartilhado com dois navegadores: o visitante fala com o NPC e o host grava no save dele. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const errors = [];
const open = async () => {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', (e) => !e.message.includes('#418') && errors.push(e.message));
  await page.goto(`${base}/slots`);
  return page;
};
const shot = (page, name) => page.screenshot({ path: `/tmp/missoes-${name}.png` });
const read = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2')));
/** Fala com o NPC mais próximo e avança até fechar a conversa. */
const talk = async (page) => {
  await page.getByText('FALAR', { exact: true }).click({ timeout: 20000 });
  for (let i = 0; i < 20; i++) {
    const hint = page.getByText(/toque pra (continuar|fechar)/i).first();
    if (!(await hint.count())) break;
    await hint.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
};
/** O save do host até cumprir a condição (a gravação vem logo depois da resposta do visitante). */
const until = async (page, ok, what) => {
  for (let i = 0; i < 60; i++) {
    const d = await read(page);
    if (ok(d)) return d;
    await page.waitForTimeout(500);
  }
  throw new Error(what);
};
try {
  const host = await open();
  await host.getByText('NOVO MUNDO', { exact: true }).first().click();
  await host.getByText('CRIAR E JOGAR', { exact: true }).click();
  await host.waitForTimeout(2000);
  await host.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2'));
    d.player = { ...d.player, x: 27776, y: 30304 };
    localStorage.setItem('meme_fighter_slot_1_v2', JSON.stringify(d));
  });
  await host.goto(`${base}/slots`);
  await host.getByTestId('friends-tab').click();
  await host.getByLabel('Seu nome').fill('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  await host.getByText('< VOLTAR', { exact: true }).last().click();
  await host.getByTestId('slot-play-0').click();
  await host.getByText('PULAR TUTORIAL ›').first().click({ timeout: 5000 }).catch(() => {});

  const guest = await open();
  await guest.getByTestId('friends-tab').click();
  await guest.getByLabel('Seu nome').fill('Beto');
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.getByText('PULAR TUTORIAL ›').first().click({ timeout: 8000 }).catch(() => {});
  await guest.waitForTimeout(3000);
  const antes = await read(host);
  if (antes.quest.quests.talk_bento) throw new Error('missão já feita antes do teste');
  await shot(guest, 'antes-guest');

  await talk(guest);
  const d = await until(host, (x) => x.quest.quests.talk_bento === 'completed', 'a conversa do visitante não chegou ao save do host');
  console.log('PASS conversa do visitante concluiu a missão no mundo do host');
  if (d.playerState.coins !== antes.playerState.coins + 10) throw new Error(`moedas do host: ${antes.playerState.coins} -> ${d.playerState.coins}`);
  // A cena da missão toca nos dois aparelhos.
  for (const p of [host, guest]) await p.getByText('PULAR', { exact: true }).click({ timeout: 15000 });
  console.log('PASS a cena da missão tocou nos dois');
  await guest.getByText('Primeiras Compras').first().waitFor({ timeout: 10000 });
  await host.getByText('Primeiras Compras').first().waitFor({ timeout: 10000 });
  console.log('PASS os dois passam para a próxima missão e o host ganha o prêmio');
  await shot(host, 'host');
  await shot(guest, 'guest');
  await until(host, (x) => Object.values(x.ext.guests ?? {}).some((g) => g.state.coins === 50), 'prêmio do visitante não foi guardado no host');
  console.log('PASS prêmio do visitante guardado no save do host');
  if (errors.length) throw new Error(errors[0]);
} catch (e) {
  let i = 0;
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/missoes-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
