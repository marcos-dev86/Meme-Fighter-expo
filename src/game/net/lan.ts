/** Jogo só na mesma rede (menor atraso): sem STUN/TURN e só endereços locais. */
export const LAN_CONFIG = { iceServers: [] as never[] };
// Faixa extra para redes fora do padrão (os testes usam).
const EXTRA = process.env.EXPO_PUBLIC_LAN_PREFIX;
const LOCAL = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|fe80:|f[cd][0-9a-f]{2}:)|\.local$/i;

/** Tira da oferta/resposta (JSON) todo candidato que sairia da rede local. */
export function lanOnly(description: string): string {
  const d = JSON.parse(description) as { type: string; sdp: string };
  const keep = (line: string) => {
    if (!line.startsWith('a=candidate:')) return true;
    const part = line.split(' ');
    return part[7] === 'host' && (LOCAL.test(part[4]) || (!!EXTRA && part[4].startsWith(EXTRA)));
  };
  return JSON.stringify({ type: d.type, sdp: d.sdp.split('\r\n').filter(keep).join('\r\n') });
}
