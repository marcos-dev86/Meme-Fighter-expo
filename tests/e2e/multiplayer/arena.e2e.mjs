/** PvP na tela de arena com dois navegadores: pelo mundo (líder escolhe "arena") e por desafio feito fora do mundo. */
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
const shot = (page, name) => page.screenshot({ path: `/tmp/arena-${name}.png` });
const enterWorld = async (page) => {
  await page.getByText('< VOLTAR', { exact: true }).last().click();
  await page.getByText('NOVO MUNDO', { exact: true }).first().click();
  await page.getByText('CRIAR E JOGAR', { exact: true }).click();
  await page.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
};
const hp = (page, side) => page.getByTestId(`fight-hp-${side}`).last().boundingBox().then((b) => b?.width ?? 0);
const forte = (page) => page.getByText('FORTE', { exact: true }).last().click({ timeout: 1000 }).catch(() => {});
/** Seta do direcional na tela: direita (162) ou esquerda (42). */
const hold = async (page, right) => {
  await page.mouse.move(right ? 162 : 42, 283);
  await page.mouse.down();
};
/** Os dois andam um para o outro (o time 1 começa à direita) e `a` bate até a barra cair nos DOIS aparelhos. */
const brawl = async (a, b, aRight) => {
  const meu = await hp(b, 'left');
  const dele = await hp(a, 'right');
  await hold(a, aRight);
  await hold(b, !aRight);
  await a.waitForTimeout(1600);
  await a.mouse.up();
  await b.mouse.up();
  for (let i = 0; i < 20; i++) {
    await forte(a);
    await a.waitForTimeout(600);
    if ((await hp(b, 'left')) < meu - 1 && (await hp(a, 'right')) < dele - 1) return [meu, await hp(b, 'left')];
  }
  throw new Error(`golpe não chegou: quem apanhou ${meu} -> ${await hp(b, 'left')}, quem bateu vê ${dele} -> ${await hp(a, 'right')}`);
};
try {
  const host = await open('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  const guest = await open('Beto');
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByTestId('room-code').waitFor({ timeout: 30000 });
  await enterWorld(host);
  await enterWorld(guest);

  // Pelo mundo: quem convida é o líder e escolhe onde lutar.
  await guest.getByTestId('duel-invite').click({ timeout: 20000 });
  await host.getByTestId('duel-yes').click();
  await host.getByTestId('duel-where').filter({ hasText: 'Local: no mapa' }).waitFor();
  await guest.getByTestId('duel-where').click();
  await host.getByTestId('duel-where').filter({ hasText: 'Local: na arena' }).waitFor({ timeout: 10000 });
  await shot(host, 'sala');
  console.log('PASS o líder escolhe a arena e o outro vê');
  await guest.getByTestId('duel-ready').click();
  await host.getByTestId('duel-ready').click();
  for (const p of [host, guest]) await p.getByTestId('fight-hp-right').last().waitFor({ timeout: 20000 });
  await host.waitForTimeout(4500); // abertura da luta
  await host.getByText('Beto', { exact: true }).first().waitFor({ timeout: 5000 });
  await guest.getByText('Ana', { exact: true }).first().waitFor({ timeout: 5000 });
  console.log('PASS os dois foram para a tela de arena, com o nome do adversário');
  await shot(guest, 'luta-guest');
  const [antes, depois] = await brawl(guest, host, true);
  await shot(host, 'luta-host');
  console.log('PASS golpe tira vida na arena, igual nos dois', Math.round(antes), '->', Math.round(depois));
  await guest.getByTestId('pause-button').last().click();
  await guest.getByText('DESISTIR DO DUELO', { exact: true }).click();
  await host.getByTestId('pvp-result').filter({ hasText: 'VOCÊ VENCEU' }).waitFor({ timeout: 15000 });
  await shot(host, 'vitoria');
  console.log('PASS desistir dá a vitória ao outro');
  await host.getByText('CONTINUAR', { exact: true }).last().click();
  for (const p of [host, guest]) await p.getByText('FORTE', { exact: true }).last().waitFor({ timeout: 10000 });
  console.log('PASS os dois voltam ao mundo');

  // De fora do mundo (tela online): vai direto para a arena, no nível padrão.
  for (const p of [host, guest]) {
    await p.getByTestId('pause-button').last().click();
    await p.getByText('SALVAR E SAIR', { exact: true }).click();
    await p.getByTestId('friends-tab').click({ timeout: 10000 });
    await p.getByTestId('room-code').waitFor({ timeout: 10000 });
  }
  await shot(host, 'online');
  await guest.getByTestId('duel-invite').last().click({ timeout: 10000 });
  await host.getByTestId('duel-yes').last().click();
  await host.getByTestId('duel-where').filter({ hasText: 'no nível padrão' }).waitFor({ timeout: 10000 });
  await shot(host, 'sala-fora');
  await guest.getByTestId('duel-ready').last().click();
  await host.getByTestId('duel-ready').last().click();
  for (const p of [host, guest]) await p.getByTestId('fight-hp-right').last().waitFor({ timeout: 20000 });
  await host.waitForTimeout(4500);
  await brawl(host, guest, false);
  await shot(guest, 'fora-guest');
  console.log('PASS desafio de fora do mundo luta na arena');
  if (errors.length) throw new Error(errors[0]);
} catch (e) {
  let i = 0;
  for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `/tmp/arena-falha${i++}.png` });
  console.log('FAIL', e.message.slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
