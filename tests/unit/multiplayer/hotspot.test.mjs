/** O remendo do hotspot ainda encaixa no react-native-webrtc instalado. `node tests/unit/multiplayer/hotspot.test.mjs` */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { patch } = require('../../../plugins/withWebrtcLan.js');
const app = JSON.parse(readFileSync(new URL('../../../app.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));

it('desliga o monitor de redes uma única vez', () => {
  const java = readFileSync(require.resolve('react-native-webrtc/package.json').replace('package.json', 'android/src/main/java/com/oney/WebRTCModule/WebRTCModule.java'), 'utf8');
  const out = patch(java);
  assert.match(out, /lanOptions\.disableNetworkMonitor = true;\s+mFactory = PeerConnectionFactory\.builder\(\)\s+\.setOptions\(lanOptions\)/);
  assert.equal(patch(out), out);
  assert.ok(app.expo.plugins.includes('./plugins/withWebrtcLan'));
});
