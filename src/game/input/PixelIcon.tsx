import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PIXEL_ICONS, pixelPath, type PixelIconName } from './pixelIcons';

/** Ícone pixel art de uma cor, no tamanho inteiro (múltiplo da grade) mais próximo de `size`: os pixels ficam todos iguais. */
export function PixelIcon({ name, size, color }: { name: PixelIconName; size: number; color: string }) {
  const rows = PIXEL_ICONS[name];
  const grid = rows.length;
  const side = Math.max(1, Math.round(size / grid)) * grid;
  return (
    <View pointerEvents="none" testID={`icon-${name}`}>
      <Svg width={side} height={side} viewBox={`0 0 ${grid} ${grid}`}>
        <Path d={pixelPath(rows)} fill={color} />
      </Svg>
    </View>
  );
}
