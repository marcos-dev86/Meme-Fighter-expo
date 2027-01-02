import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { DirectionKey } from './useDirectionalInput';
import { HoldButton } from './HoldButton';
import { DPAD_SHAPES } from './dpadShapes';
import { buttonFill, useButtonRects } from './controlsLayout';

interface Props {
  onPress: (key: DirectionKey, pressed: boolean) => void;
}

/** Cor do direcional quando o jogador não escolheu outra em "Editar controles". */
export const DPAD_COLOR = '#FFD700';

function DPadButton({ dKey, onPress }: { dKey: DirectionKey; onPress: Props['onPress'] }) {
  const rect = useButtonRects()[dKey];
  if (rect.layout.hidden) return null;
  const color = rect.layout.color ?? DPAD_COLOR;
  const size = rect.size * 1.1;
  const shape = DPAD_SHAPES[dKey];
  return (
    <HoldButton
      onPressIn={() => onPress(dKey, true)}
      onPressOut={() => onPress(dKey, false)}
      testID={`dpad-${dKey}`}
      style={({ pressed }) => [{ position: 'absolute', left: rect.cx - size / 2, top: rect.cy - size / 2, width: size, height: size, opacity: pressed ? 0.7 : 0.94, transform: [{ scale: pressed ? 0.93 : 1 }] }]}
    >
      <View pointerEvents="none">
        <Svg width={size} height={size} viewBox="-2 -2 134 135">
          <Path d={shape.body} fill={buttonFill(color)} stroke={color} strokeWidth={4} strokeLinejoin="round" />
          <Path d={shape.arrow} fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" />
        </Svg>
      </View>
    </HoldButton>
  );
}
/** The four direction buttons. Each one is placed/sized/coloured on its
 * own by the player (see controlsLayout.ts / "EDITAR CONTROLES"). */
export function DPad({ onPress }: Props) {
  return (
    <View style={styles.container} pointerEvents="box-none">
      <DPadButton dKey="up" onPress={onPress} />
      <DPadButton dKey="left" onPress={onPress} />
      <DPadButton dKey="right" onPress={onPress} />
      <DPadButton dKey="down" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute', left: 0, top: 0, right: 0, bottom: 0,
  },
});
