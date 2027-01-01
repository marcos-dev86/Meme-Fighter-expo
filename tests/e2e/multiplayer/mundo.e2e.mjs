/** Convidado no mundo do host: PvP com modo seguro, e o host guarda só onde o visitante parou. Mesmo preparo de sala.e2e.mjs. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async () => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await page.getByTestId('friends-tab').click();
  return page;
};
try {
  const host = await open();
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  await host.getByText('< VOLTAR', { exact: true }).last().click();
  await host.getByText('NOVO MUNDO', { exact: true }).first().click();
  await host.getByText('CRIAR E JOGAR', { exact: true }).click();
  await host.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
  const guest = await open();
  // o visitante precisa de um mundo próprio: é nele que o progresso fica
  await guest.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await guest.getByText('NOVO MUNDO', { exact: true }).first().click();
  await guest.getByText('CRIAR E JOGAR', { exact: true }).click();
  await guest.waitForTimeout(1500);
  await guest.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await guest.getByTestId('friends-tab').click();
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.getByTestId('remote-player').waitFor({ timeout: 30000 });
  console.log('PASS convidado entrou no mundo do host');
  // Golpe: com modo seguro ligado não há dano; os dois desligam e o botão não religa.
  await host.getByTestId('safe-mode').click();
  await guest.getByTestId('safe-mode').click();
  if (await host.getByTestId('safe-mode').isEnabled()) throw new Error('modo seguro pode ser religado');
  await host.getByText('Lv.', { exact: false }).first().waitFor();
  await guest.screenshot({ path: '/tmp/pvp.png' });
  const vida = () => host.getByTestId('hp-Player').last().boundingBox().then((b) => b.width);
  const antes = await vida();
  for (let i = 0; i < 4; i++) {
    await guest.mouse.click(653, 284); // FORTE
    await guest.waitForTimeout(900);
  }
  const depois = await vida();
  if (!(depois < antes)) throw new Error(`golpe não tirou vida ${antes} -> ${depois}`);
  console.log('PASS golpe do convidado tirou vida do host', Math.round(antes), '->', Math.round(depois));
  console.log('PASS modo seguro só desliga, e nick/nível aparecem');
  await host.waitForFunction(() => {
    const g = Object.values(JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2')).ext.guests ?? {});
    return g.length === 1 && g[0].pos && !g[0].state;
  }, null, { timeout: 30000 });
  console.log('PASS host guarda só o lugar do visitante, não o progresso');
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
