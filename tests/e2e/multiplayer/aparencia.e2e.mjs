/** Com dois navegadores: o outro aparece com skin, chapéu e capa, pula na tela do amigo e leva o visual para a arena. */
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
const shot = (page, name) => page.screenshot({ path: `/tmp/aparencia-${name}.png` });
const LOOK = { hat: 'hat_crown', cape: 'cape_gold', skin: 'skin_sombra' };
const newWorld = async (page) => {
  await page.getByText('NOVO MUNDO', { exact: true }).first().click();
  await page.getByText('CRIAR E JOGAR', { exact: true }).click();
  await page.waitForTimeout(2000);
};
/** Imagens desenhadas para o outro jogador (a web guarda o endereço no <img> interno). */
const drawn = (page) => page.getByTestId('remote-player').first().locator('img').evaluateAll((imgs) => imgs.map((i) => decodeURIComponent(i.src)));
const wearing = (srcs) => ['crown', 'cape_gold', 'sombra'].filter((part) => srcs.some((s) => s.includes(part)));
try {
  const host = await open();
  await newWorld(host);
  await host.goto(`${base}/slots`);
  await host.getByTestId('friends-tab').click();
  await host.getByLabel('Seu nome').fill('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  await host.getByText('< VOLTAR', { exact: true }).last().click();
  await host.getByTestId('slot-play-0').click();
  await host.getByText('PULAR TUTORIAL ›').first().click({ timeout: 5000 }).catch(() => {});

  const guest = await open();
  await newWorld(guest);
  await guest.evaluate((look) => {
    const d = JSON.parse(localStorage.getItem('meme_fighter_slot_1_v2'));
    d.ext.cosmetics = { owned: Object.values(look), equipped: look };
    localStorage.setItem('meme_fighter_slot_1_v2', JSON.stringify(d));
  }, LOOK);
  await guest.goto(`${base}/slots`);
  await guest.getByTestId('friends-tab').click();
  await guest.getByLabel('Seu nome').fill('Beto');
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.getByText('PULAR TUTORIAL ›').first().click({ timeout: 8000 }).catch(() => {});

  await host.getByTestId('remote-player').waitFor({ timeout: 30000 });
  await guest.getByTestId('remote-player').waitFor({ timeout: 30000 });
  await host.waitForTimeout(1500);
  const srcs = await drawn(host);
  if (srcs.length !== 3 || wearing(srcs).length !== 3) throw new Error(`o host vê: ${srcs.join(' | ')}`);
  const semNada = await drawn(guest);
  if (semNada.length !== 1 || wearing(semNada).length) throw new Error(`o visitante vê no host: ${semNada.join(' | ')}`);
  console.log('PASS o host vê skin, chapéu e capa do visitante; o host aparece sem nada');
  await shot(host, 'mundo-host');

  // Pulo: mede a maior subida do boneco do outro enquanto ele aperta o botão.
  const watch = (page) =>
    page.evaluate(
      () =>
        new Promise((done) => {
          const top = () => document.querySelector('[data-testid="remote-player"]').getBoundingClientRect().top;
          const start = top();
          let min = start;
          const end = performance.now() + 2500;
          const frame = () => {
            min = Math.min(min, top());
            if (performance.now() < end) requestAnimationFrame(frame);
            else done({ up: start - min, back: top() - start });
          };
          requestAnimationFrame(frame);
        }),
    );
  const medida = watch(host);
  await host.waitForTimeout(300);
  await guest.getByText('PULO', { exact: true }).last().click();
  const { up, back } = await medida;
  if (up < 15 || Math.abs(back) > 2) throw new Error(`pulo visto pelo host: subiu ${up}, terminou ${back}`);
  console.log('PASS o pulo aparece na tela do amigo e volta ao chão', Math.round(up));

  // Na arena, o adversário vai vestido.
  await guest.getByTestId('duel-invite').click({ timeout: 20000 });
  await host.getByTestId('duel-yes').click();
  await guest.getByTestId('duel-where').click();
  await host.getByTestId('duel-where').filter({ hasText: 'Local: na arena' }).waitFor({ timeout: 10000 });
  await guest.getByTestId('duel-ready').click();
  await host.getByTestId('duel-ready').click();
  for (const p of [host, guest]) await p.getByTestId('fight-hp-right').last().waitFor({ timeout: 20000 });
  await host.waitForTimeout(5000);
  const visiveis = (page, part) => page.locator(`img[src*="${part}"]`).evaluateAll((imgs) => imgs.filter((i) => i.parentElement.checkVisibility({ checkVisibilityCSS: true })).length);
  await shot(host, 'arena-host');
  await shot(guest, 'arena-guest');
  for (const [p, quem] of [[host, 'host'], [guest, 'visitante']])
    for (const part of ['crown', 'cape_gold', 'sombra']) if (!(await visiveis(p, part))) throw new Error(`arena (${quem}): falta ${part}`);
  console.log('PASS na arena os dois veem o visitante vestido');
  if (errors.length) throw new Error(errors[0]);
} catch (e) {
  let i = 0;
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/aparencia-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 800));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
