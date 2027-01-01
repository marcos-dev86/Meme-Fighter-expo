/** Progresso individual com dois navegadores: o visitante fala com o NPC no mundo do host e só o save DELE muda. */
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
const shot = (page, name) => page.screenshot({ path: `/tmp/progresso-${name}.png` });
const read = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2')));
const newWorld = async (page) => {
  await page.getByText('NOVO MUNDO', { exact: true }).first().click();
  await page.getByText('CRIAR E JOGAR', { exact: true }).click();
  await page.waitForTimeout(2000);
};
const join = async (page, code) => {
  await page.getByTestId('friends-tab').click();
  await page.getByLabel('Seu nome').fill('Beto');
  await page.getByLabel('Código da sala').fill(code);
  await page.getByText('ENTRAR', { exact: true }).click();
  await page.getByTestId('room-players').waitFor({ timeout: 30000 });
};
const talk = async (page) => {
  await page.getByText('FALAR', { exact: true }).click({ timeout: 20000 });
  for (let i = 0; i < 20; i++) {
    const escolha = page.getByText('Quero ser o campeão.', { exact: true });
    if (await escolha.count()) await escolha.click();
    const hint = page.getByText(/toque pra (continuar|fechar)/i).first();
    if (!(await hint.count())) break;
    await hint.click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
};
try {
  const host = await open();
  await newWorld(host);
  // o host para ao lado do Vovô Bento; o visitante nasce ali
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
  await join(guest, code);
  await guest.getByText('Crie um mundo no modo história primeiro', { exact: false }).waitFor();
  if (await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).count()) throw new Error('entrou sem save próprio');
  console.log('PASS sem save próprio, pede para criar um mundo');
  await guest.goto(`${base}/slots`);
  await newWorld(guest);
  await guest.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2'));
    d.playerState.coins = 987;
    localStorage.setItem('meme_fighter_slot_1_v2', JSON.stringify(d));
  });
  await guest.goto(`${base}/slots`);
  const mine = await read(guest);
  await join(guest, code);
  await shot(guest, 'online');
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.getByText('PULAR TUTORIAL ›').first().click({ timeout: 8000 }).catch(() => {});
  await guest.getByText('987', { exact: true }).first().waitFor({ timeout: 20000 });
  console.log('PASS visitante entra com as próprias moedas');
  await guest.waitForTimeout(2000);
  const antes = await read(host);
  await talk(guest);
  await guest.getByText('PULAR', { exact: true }).click({ timeout: 15000 });
  await guest.getByText('Primeiras Compras').first().waitFor({ timeout: 10000 });
  await shot(guest, 'guest');
  await guest.waitForTimeout(7000); // a visita grava sozinha
  const depois = await read(guest);
  if (depois.quest.quests.talk_bento !== 'completed') throw new Error('missão não ficou no save do visitante');
  if (depois.playerState.coins !== 997) throw new Error(`moedas do visitante: ${depois.playerState.coins}`);
  if (JSON.stringify(depois.player) !== JSON.stringify(mine.player)) throw new Error('lugar do visitante no mundo dele mudou');
  if (depois.createdAt !== mine.createdAt || depois.name !== mine.name) throw new Error('save do visitante trocado');
  console.log('PASS missão e moedas gravadas no save do visitante, sem mudar o lugar dele');
  const h = await read(host);
  if (h.quest.quests.talk_bento || h.playerState.coins !== antes.playerState.coins) throw new Error('progresso do visitante vazou para o host');
  await host.getByText('FALAR', { exact: true }).waitFor();
  if (await host.getByText('Primeiras Compras').count()) throw new Error('a missão do host avançou');
  await shot(host, 'host');
  console.log('PASS o host segue com o próprio progresso');
  if (errors.length) throw new Error(errors[0]);
} catch (e) {
  let i = 0;
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/progresso-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
