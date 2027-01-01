/** Arena 2 contra 1 com três navegadores, desafio feito pela tela online (sem abrir o mundo). */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const errors = [];
const open = async (name) => {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', (e) => !e.message.includes('#418') && errors.push(e.message));
  await page.goto(`${base}/slots`);
  await page.getByTestId('friends-tab').click();
  await page.getByLabel('Seu nome').fill(name);
  return page;
};
const join = async (page, code) => {
  await page.getByLabel('Código da sala').fill(code);
  await page.getByText('ENTRAR', { exact: true }).click();
  await page.getByTestId('room-code').waitFor({ timeout: 30000 });
};
try {
  const host = await open('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  const b = await open('Beto');
  await join(b, code);
  const c = await open('Caio');
  await join(c, code);
  const all = [host, b, c];

  for (const [name, page] of [['Beto', b], ['Caio', c]]) {
    await host.getByTestId('duel-invite').filter({ hasText: name }).click({ timeout: 15000 });
    await page.getByTestId('duel-yes').click({ timeout: 10000 });
    await page.getByTestId('duel-lobby').waitFor({ timeout: 10000 });
  }
  await host.waitForTimeout(500);
  for (const p of all) await p.getByTestId('duel-ready').click();
  for (const p of all) await p.getByTestId('fight-hp-right').last().waitFor({ timeout: 20000 });
  await host.waitForTimeout(4500);
  // Ana + Caio contra Beto: cada um vê os outros dois
  await host.getByTestId('raid-ally-Caio').waitFor({ timeout: 10000 });
  await b.getByTestId('raid-ally-Caio').waitFor({ timeout: 10000 });
  await c.getByTestId('raid-ally-Ana').waitFor({ timeout: 10000 });
  await host.screenshot({ path: '/tmp/times-host.png' });
  console.log('PASS 2 contra 1: os três na mesma luta');
  // um do time de dois desiste: a luta segue; o outro desiste: Beto vence
  const quit = async (p) => {
    await p.getByTestId('pause-button').last().click();
    await p.getByText('DESISTIR DO DUELO', { exact: true }).click();
  };
  await quit(c);
  await host.waitForTimeout(2500);
  if (await b.getByTestId('pvp-result').count()) throw new Error('acabou com um do time ainda de pé');
  console.log('PASS um do time sai e a luta continua');
  await quit(host);
  await b.getByTestId('pvp-result').filter({ hasText: 'VOCÊ VENCEU' }).waitFor({ timeout: 15000 });
  console.log('PASS time inteiro fora: vitória do outro');
  if (errors.length) throw new Error(errors[0]);
} catch (e) {
  let i = 0;
  for (const ctx of browser.contexts()) for (const p of ctx.pages()) await p.screenshot({ path: `/tmp/times-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
