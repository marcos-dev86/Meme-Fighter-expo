/** Formas do direcional (traçadas da arte original de 130x130), para pintar na cor do botão: corpo e seta. */
import type { DirectionKey } from './useDirectionalInput';

export const DPAD_SHAPES: Record<DirectionKey, { body: string; arrow: string }> = {
  up: {
    body: 'M1 20 L3 14 L9 6 L19 1 L112 1 L123 7 L129 17 L129 32 L115 86 L109 96 L75 127 L71 129 L60 129 L53 125 L21 95 L14 81 L1 29 Z',
    arrow: 'M43 58 L62 27 L65 24 L69 24 L91 59 L91 62 L89 64 L44 64 Z',
  },
  down: {
    body: 'M1 102 L14 50 L18 40 L24 32 L55 4 L63 1 L68 1 L76 4 L110 36 L115 45 L129 99 L129 113 L126 120 L119 127 L112 130 L19 130 L9 125 L3 117 L1 111 Z',
    arrow: 'M41 67 L43 66 L85 66 L88 69 L88 72 L68 105 L65 107 L61 106 L40 72 Z',
  },
  left: {
    body: 'M1 19 L5 10 L14 3 L21 1 L28 1 L86 16 L95 21 L126 54 L129 60 L129 70 L127 75 L98 107 L91 112 L81 116 L29 129 L19 129 L10 125 L4 119 L1 112 Z',
    arrow: 'M24 62 L27 59 L58 40 L62 40 L64 42 L64 86 L63 87 L57 87 L24 66 Z',
  },
  right: {
    body: 'M1 59 L4 54 L35 21 L44 16 L102 1 L109 1 L116 3 L125 10 L129 18 L129 113 L124 122 L113 129 L98 129 L44 115 L35 110 L4 77 L1 72 Z',
    arrow: 'M66 45 L68 43 L72 43 L103 62 L106 65 L106 69 L71 91 L68 91 L66 89 Z',
  },
};
