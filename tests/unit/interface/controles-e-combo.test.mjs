/** Ícones pixel art dos botões, cor do botão e a opção de efeitos do combo salva. `node tests/unit/interface/controles-e-combo.test.mjs` */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const disk = new Map();
const storage = { getItem: async (k) => disk.get(k) ?? null, setItem: async (k, v) => void disk.set(k, v) };
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === '@react-native-async-storage/async-storage') return { __esModule: true, default: storage };
  if (req === 'react' || req === 'react-native' || req === 'react-native-safe-area-context') return {};
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const I = require('../../../src/game/input/pixelIcons.ts');
const Controls = require('../../../src/game/input/controlsLayout.ts');

/** Carrega as opções do zero, como num app recém-aberto com `saved` no aparelho. */
async function openSettings(saved) {
  disk.clear();
  if (saved) disk.set('meme_fighter_settings_v1', JSON.stringify(saved));
  delete require.cache[require.resolve('../../../src/game/state/settingsState.ts')];
  const S = require('../../../src/game/state/settingsState.ts');
  await S.ensureSettingsLoaded();
  return S;
}

describe('ícones dos botões', () => {
  it('um por botão de ação, todos em grade quadrada de 13x13 só com # e .', () => {
    assert.deepEqual(Object.keys(I.PIXEL_ICONS).sort(), [...Controls.ACTION_IDS].sort());
    for (const [name, rows] of Object.entries(I.PIXEL_ICONS)) {
      assert.equal(rows.length, 13, name);
      for (const row of rows) assert.match(row, /^[#.]{13}$/, name);
    }
  });
  it('o desenho cobre exatamente os pixels marcados', () => {
    assert.equal(I.pixelPath(['##.#', '....']), 'M0 0h2v1h-2zM3 0h1v1h-1z');
  });
  it('o fundo é a cor do botão escurecida', () => {
    assert.equal(Controls.buttonFill('#FFFFFF'), 'rgba(56,56,56,0.72)');
    assert.equal(Controls.buttonFill('#000000'), 'rgba(0,0,0,0.72)');
  });
});

describe('efeitos do combo salvos', () => {
  const ALL = ['punch', 'shake', 'tiers', 'timer', 'rolling', 'spark'];
  it('instalação nova: todos', async () => {
    assert.deepEqual((await openSettings()).getSettings().comboMods, ALL);
  });
  it('quem tinha um estilo salvo continua com o mesmo efeito', async () => {
    assert.deepEqual((await openSettings({ comboPreset: 0 })).getSettings().comboMods, []);
    assert.deepEqual((await openSettings({ comboPreset: 9 })).getSettings().comboMods, ['tiers', 'timer', 'spark']);
    assert.deepEqual((await openSettings({ comboPreset: 12 })).getSettings().comboMods, ALL);
    assert.deepEqual((await openSettings({ comboPreset: 99 })).getSettings().comboMods, ALL);
  });
  it('marcar grava no aparelho e volta igual', async () => {
    const S = await openSettings({ comboPreset: 12, musicVolume: 0.3 });
    S.setComboMods(['spark', 'punch', 'nada']);
    await new Promise((done) => setImmediate(done));
    const saved = JSON.parse(disk.get('meme_fighter_settings_v1'));
    assert.deepEqual(saved.comboMods, ['punch', 'spark']);
    assert.equal(saved.musicVolume, 0.3);
    assert.deepEqual((await openSettings(saved)).getSettings().comboMods, ['punch', 'spark']);
    assert.deepEqual((await openSettings({ comboMods: [] })).getSettings().comboMods, []);
  });
});
