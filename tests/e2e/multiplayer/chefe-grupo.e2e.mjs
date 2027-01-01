/** Chefe em grupo com dois navegadores: convite na tela, vida do chefe compartilhada, vitória nos dois e saída do líder. */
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
const shot = (page, name) => page.screenshot({ path: `/tmp/grupo-${name}.png` });
const bossHp = (page) => page.getByTestId('fight-hp-right').boundingBox().then((b) => b?.width ?? 0);
try {
  const host = await open();
  await host.getByText('NOVO MUNDO', { exact: true }).first().click();
  await host.getByText('CRIAR E JOGAR', { exact: true }).click();
  await host.waitForTimeout(2000);
  // começa ao lado do Cara Tranquilo (chefe fraco, longe dos inimigos)
  await host.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2'));
    d.player = { ...d.player, x: 880 * 32, y: 951 * 32 };
    d.playerState.upgrades = { health: 10, aura: 1, speed: 1, force: 10 }; // para a vitória caber no tempo do teste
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
  // o visitante precisa de um mundo próprio: é nele que o progresso fica
  await guest.getByText('NOVO MUNDO', { exact: true }).first().click();
  await guest.getByText('CRIAR E JOGAR', { exact: true }).click();
  await guest.waitForTimeout(1500);
  await guest.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2'));
    d.ext.cosmetics = { owned: ['hat_crown'], equipped: { hat: 'hat_crown', cape: null, skin: null } };
    localStorage.setItem('meme_fighter_slot_1_v2', JSON.stringify(d));
  });
  await guest.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await guest.getByTestId('friends-tab').click();
  await guest.getByLabel('Seu nome').fill('Beto');
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.waitForTimeout(4000);

  const moedas = await guest.evaluate(() => JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2')).playerState.coins);
  const challenge = async () => {
    await host.getByText('DESAFIAR', { exact: true }).click({ timeout: 20000 });
    await shot(host, 'oferta');
    await host.getByText('ACEITAR', { exact: true }).click();
  };
  await challenge();
  await guest.getByTestId('raid-card').waitFor({ timeout: 20000 });
  await shot(guest, 'convite');
  await guest.getByTestId('raid-yes').click();
  await host.getByText('Grupo: 2/5').waitFor({ timeout: 20000 });
  await guest.getByText('Grupo: 2/5').waitFor({ timeout: 20000 });
  await host.getByTestId('raid-ally-Beto').waitFor();
  await guest.getByTestId('raid-ally-Ana').waitFor();
  console.log('PASS os dois na mesma luta');
  await host.waitForTimeout(1500);
  const coroa = await host.locator('img[src*="crown"]').evaluateAll((imgs) => imgs.filter((i) => i.parentElement.checkVisibility({ checkVisibilityCSS: true })).length);
  if (!coroa) throw new Error('o líder não vê o chapéu do aliado na luta');
  console.log('PASS o líder vê o chapéu do aliado na luta');
  await shot(host, 'host');
  await shot(guest, 'guest');

  // Sair como líder encerra para o aliado.
  await host.getByTestId('pause-button').last().click();
  await host.getByText('VOLTAR AO MUNDO', { exact: true }).click();
  await guest.getByTestId('raid-cancelled').waitFor({ timeout: 15000 });
  console.log('PASS líder saiu: aliado avisado');
  await guest.getByText('CONTINUAR', { exact: true }).click();

  // Segunda luta até o fim: primeiro só o aliado bate, depois os dois.
  await challenge();
  await guest.getByTestId('raid-yes').click({ timeout: 20000 });
  await host.getByText('Grupo: 2/5').waitFor({ timeout: 20000 });
  await host.waitForTimeout(1500);
  const antes = await bossHp(host);
  const forte = (page) => page.getByText('FORTE', { exact: true }).last().click({ timeout: 1000 }).catch(() => {});
  for (let i = 0; i < 25 && (await bossHp(host)) >= antes - 1; i++) {
    await forte(guest);
    await guest.waitForTimeout(500);
  }
  const depois = await bossHp(host);
  if (!(depois < antes - 1)) throw new Error(`golpe do aliado não chegou: ${antes} -> ${depois}`);
  console.log('PASS golpe do aliado tira vida do chefe no líder', Math.round(antes), '->', Math.round(depois));
  const fim = Date.now() + 150000;
  const acabou = async () => (await host.getByTestId('victory-rewards').count()) && (await guest.getByTestId('victory-rewards').count());
  while (Date.now() < fim && !(await acabou())) {
    await Promise.all([forte(host), forte(guest)]);
    await host.waitForTimeout(400);
  }
  await shot(host, 'fim-host');
  await shot(guest, 'fim-guest');
  if (!(await acabou())) throw new Error('não houve vitória nos dois');
  console.log('PASS vitória e prêmio nos dois');
  // o prêmio do aliado vai para o save DELE
  const ler = () => guest.evaluate(() => JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2')));
  await guest.getByText('CONTINUAR', { exact: true }).last().click();
  await guest.waitForTimeout(7000);
  const meu = await ler();
  if (!(meu.ext.bosses?.defeated?.length && meu.playerState.coins > moedas)) throw new Error(`prêmio do aliado não foi salvo: ${moedas} -> ${meu.playerState.coins}`);
  console.log('PASS prêmio do aliado salvo no save dele', moedas, '->', meu.playerState.coins);
  if (errors.length) throw new Error(errors[0]);
} catch (e) {
  let i = 0;
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/grupo-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
