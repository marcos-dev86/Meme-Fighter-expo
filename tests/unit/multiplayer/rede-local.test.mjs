/** Só passam endereços da rede local. `node tests/unit/multiplayer/rede-local.test.mjs` */
import { createRequire } from 'node:module';
import { it } from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const { lanOnly } = require('../../../src/game/net/lan.ts');

it('mantém Wi-Fi e descarta internet e relay', () => {
  const c = (ip, typ = 'host') => `a=candidate:1 1 udp 1 ${ip} 5000 typ ${typ}`;
  const sdp = ['v=0', c('192.168.0.8'), c('10.0.0.2'), c('172.20.1.1'), c('abc.local'), c('200.10.1.1'), c('2804:14c::1'), c('200.10.1.1', 'srflx'), c('10.9.9.9', 'relay')].join('\r\n');
  const out = JSON.parse(lanOnly(JSON.stringify({ type: 'offer', sdp }))).sdp.split('\r\n');
  assert.deepEqual(out, ['v=0', c('192.168.0.8'), c('10.0.0.2'), c('172.20.1.1'), c('abc.local')]);
});
