import React from 'react';
import { StyleSheet, View } from 'react-native';
import { HoldButton } from './HoldButton';
import { PixelIcon } from './PixelIcon';
import { ButtonId, buttonFill, useButtonRects, withAlpha } from './controlsLayout';

/**
 * The action buttons (jump, flash, shield, strong, super, aura, item).
 * Every one is an independent button: its position, size, colour and
 * visibility come from the player's saved layout (controlsLayout.ts), and
 * the default arrangement is the "flower" measured from the user's own
 * mockup (see FLOWER in controlsLayout.ts). Only red=strong and gold=super
 * were explicit colour requirements; the others are free choices.
 * Cada botão mostra um ícone pixel art na cor do próprio botão (pixelIcons.ts).
 */

export const ACTION_COLORS = {
  jump: '#00AEEF',
  strong: '#E23C14',
  super: '#FFD700',
  flash: '#26C6DA',
  shield: '#8BC34A',
  aura: '#FF7A00',
  item: '#B565E8',
};

/** Nome de cada ação (leitor de tela, legenda do tutorial e registro do treino). */
export const ACTION_LABELS: Record<string, string> = {
  jump: 'PULO',
  flash: 'FLASH',
  shield: '◈',
  strong: 'FORTE',
  super: 'SUPER',
  aura: 'AURA',
  item: 'ITEM',
};

interface Props {
  onJump: () => void;
  onStrong: () => void;
  onSuper: () => void;
  onFlash: () => void;
  /** false = bloqueado (andando). */
  onShieldChange: (pressed: boolean) => boolean | void;
  onAuraChange: (pressed: boolean) => boolean | void;
  onItemMenu: () => void;
  jumpReady?: boolean;
}

type ActionKey = keyof typeof ACTION_COLORS;

export function ActionCluster({ onJump, onStrong, onSuper, onFlash, onShieldChange, onAuraChange, onItemMenu, jumpReady = true }: Props) {
  const rects = useButtonRects();

  const btn = (id: ActionKey, handlers: { onPressIn?: () => boolean | void; onPressOut?: () => void; onTap?: () => void; disabled?: boolean }) => {
    const rect = rects[id as ButtonId];
    if (rect.layout.hidden) return null;
    const color = rect.layout.color ?? ACTION_COLORS[id];
    const size = rect.size;
    return (
      <HoldButton
        key={id}
        testID={`btn-${id}`}
        label={ACTION_LABELS[id]}
        {...handlers}
        style={({ pressed, blocked }) => [
          styles.button,
          { left: rect.cx - size / 2, top: rect.cy - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: buttonFill(color), borderColor: color },
          pressed && [styles.pressed, { backgroundColor: withAlpha(color, 0.5) }],
          blocked && styles.blocked,
          handlers.disabled && styles.disabled,
        ]}
      >
        <PixelIcon name={id} size={size * 0.5} color={color} />
      </HoldButton>
    );
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {btn('flash', { onPressIn: onFlash })}
      {btn('shield', { onPressIn: () => onShieldChange(true), onPressOut: () => onShieldChange(false) })}
      {btn('super', { onPressIn: onSuper })}
      {btn('strong', { onPressIn: onStrong })}
      {/* "Farmar aura": hold, don't tap - same shape as shield (onPressIn/
          onPressOut), enforced as mutually exclusive with everything else
          by Fighter.canAct()/isCharging, not by anything in this component. */}
      {btn('aura', { onPressIn: () => onAuraChange(true), onPressOut: () => onAuraChange(false) })}
      {btn('item', { onTap: onItemMenu })}
      {btn('jump', { onPressIn: onJump, disabled: !jumpReady })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  button: { position: 'absolute', borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  // apertado: fundo acende na cor do botão, anel mais grosso e botão um pouco menor
  pressed: { borderWidth: 4, transform: [{ scale: 0.93 }] },
  blocked: { opacity: 0.4, borderColor: '#ff5252' },
  disabled: { opacity: 0.35 },
});
