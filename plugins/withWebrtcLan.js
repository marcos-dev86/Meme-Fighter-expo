/**
 * Android: faz o WebRTC enxergar a rede do próprio roteador do celular (hotspot).
 *
 * O monitor de redes do WebRTC pergunta ao Android quais redes existem, e a interface do hotspot não entra
 * nessa lista: o celular que roteia ficaria sem endereço local para oferecer. Sem o monitor, o WebRTC lê as
 * interfaces direto do sistema. Aplicado no prebuild (o EAS roda sozinho); a pasta android/ não vai pro Git.
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const ANCHOR = 'mFactory = PeerConnectionFactory.builder()';
const MARK = 'lanOptions.disableNetworkMonitor = true;';

function patch(source) {
  if (source.includes(MARK)) return source;
  if (source.split(ANCHOR).length !== 2) {
    throw new Error('withWebrtcLan: o react-native-webrtc mudou; revise plugins/withWebrtcLan.js');
  }
  return source.replace(
    ANCHOR,
    [
      'PeerConnectionFactory.Options lanOptions = new PeerConnectionFactory.Options();',
      `        ${MARK}`,
      `        ${ANCHOR}`,
      '                           .setOptions(lanOptions)',
    ].join('\n'),
  );
}

module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (cfg) => {
      const root = path.dirname(require.resolve('react-native-webrtc/package.json', { paths: [cfg.modRequest.projectRoot] }));
      const file = path.join(root, 'android/src/main/java/com/oney/WebRTCModule/WebRTCModule.java');
      fs.writeFileSync(file, patch(fs.readFileSync(file, 'utf8')));
      return cfg;
    },
  ]);
module.exports.patch = patch;
