/** Inimigos compartilhados: o host começa ao lado de um inimigo. Mesmo preparo de sala.e2e.mjs. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async () => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
  await context.addInitScript(() => {
    const create = window.RTCPeerConnection.prototype.createDataChannel;
    window.RTCPeerConnection.prototype.createDataChannel = function (label, o) {
      const ch = create.call(this, label, o);
      if (label === 'p') ch.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.en) window.__en = m.en; });
      if (label === 'a') {
        window.__safe = ch;
        ch.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.k === 'flags') window.__w = m.w; });
      }
      return ch;
    };
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await page.getByTestId('friends-tab').click();
  return page;
};
const saves = (page) => page.evaluate(() => Object.entries(localStorage).filter(([k]) => /meme_fighter_(slot|cover)/.test(k)));
try {
  const host = await open();
  const voltar = () => host.getByText('< VOLTAR', { exact: true }).last().click();
  await host.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await host.getByText('NOVO MUNDO', { exact: true }).first().click();
  await host.getByText('CRIAR E JOGAR', { exact: true }).click();
  await host.waitForTimeout(2000);
  // leva o save para junto de um inimigo (fora da vila) e reabre
  await host.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2'));
    d.player = { ...d.player, x: 17 * 32, y: 765 * 32 };
    localStorage.setItem('meme_fighter_slot_1_v2', JSON.stringify(d));
  });
  await host.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await host.getByTestId('friends-tab').click();
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  await voltar();
  const guest = await open();
  // o visitante precisa de um mundo próprio: é nele que o progresso fica
  await guest.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await guest.getByText('NOVO MUNDO', { exact: true }).first().click();
  await guest.getByText('CRIAR E JOGAR', { exact: true }).click();
  await guest.waitForTimeout(1500);
  await guest.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await guest.getByTestId('friends-tab').click();
  await host.getByTestId('slot-play-0').click();
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.waitForFunction(() => window.__en?.length, null, { timeout: 25000 });
  console.log('PASS convidado recebe os inimigos do host');
  const alvo = await guest.evaluate(() => window.__en[0]);
  await guest.evaluate((eid) => window.__safe.send(JSON.stringify({ k: 'ehit', eid, dmg: 4 })), alvo[0]);
  await guest.waitForFunction(([eid, hp]) => window.__en?.some((e) => e[0] === eid && e[3] < hp), [alvo[0], alvo[3]], { timeout: 8000 });
  console.log('PASS o golpe do convidado tira a vida do inimigo no host');
  await guest.screenshot({ path: '/tmp/inimigos.png' });
} catch (e) {
  let i = 0;
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/inimigos-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
