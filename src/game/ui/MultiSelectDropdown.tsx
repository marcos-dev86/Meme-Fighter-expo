import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  label: string;
  note?: string;
  options: { id: string; label: string }[];
  selected: readonly string[];
  /** Recebe a lista nova, na ordem das opções. */
  onChange: (next: string[]) => void;
  /** Texto do campo fechado. */
  summary: string;
  allLabel: string;
  noneLabel: string;
  testID: string;
}

/**
 * Lista suspensa de escolha múltipla: toque no campo para abrir, marque quantas quiser, toque de novo para fechar.
 * Abre dentro da própria página (que já rola), sem janela por cima.
 */
export function MultiSelectDropdown({ label, note, options, selected, onChange, summary, allLabel, noneLabel, testID }: Props) {
  const [open, setOpen] = useState(false);
  const toggle = (id: string) => onChange(options.map((o) => o.id).filter((o) => (o === id ? !selected.includes(o) : selected.includes(o))));
  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <Pressable testID={testID} onPress={() => setOpen((v) => !v)} style={[styles.field, open && styles.fieldOpen]} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.summary} numberOfLines={1}>{summary}</Text>
        <Text style={styles.chevron}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open && (
        <View style={styles.list} testID={`${testID}-list`}>
          {options.map((o) => {
            const on = selected.includes(o.id);
            return (
              <Pressable key={o.id} testID={`${testID}-${o.id}`} onPress={() => toggle(o.id)} style={styles.item} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on}>
                <View style={[styles.box, on && styles.boxOn]}>{on && <Text style={styles.tick}>✓</Text>}</View>
                <Text style={[styles.itemText, on && styles.itemTextOn]}>{o.label}</Text>
              </Pressable>
            );
          })}
          <View style={styles.actions}>
            <Pressable testID={`${testID}-all`} onPress={() => onChange(options.map((o) => o.id))} style={styles.action}>
              <Text style={styles.actionText}>{allLabel}</Text>
            </Pressable>
            <Pressable testID={`${testID}-none`} onPress={() => onChange([])} style={styles.action}>
              <Text style={styles.actionText}>{noneLabel}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 4 },
  label: { color: '#FFD700', fontWeight: '700', fontSize: 15 },
  note: { color: '#fff', opacity: 0.72, fontSize: 11, lineHeight: 14 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, paddingHorizontal: 12, borderRadius: 10, borderWidth: 2, borderColor: 'rgba(255,215,0,0.4)', backgroundColor: 'rgba(10,10,18,0.6)' },
  fieldOpen: { borderColor: '#FFD700' },
  summary: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '700' },
  chevron: { color: '#FFD700', fontSize: 11 },
  list: { borderRadius: 10, borderWidth: 2, borderColor: 'rgba(255,215,0,0.4)', backgroundColor: 'rgba(10,10,18,0.92)', paddingVertical: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, paddingHorizontal: 12 },
  box: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center' },
  boxOn: { borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.25)' },
  tick: { color: '#FFD700', fontSize: 13, fontWeight: '900', lineHeight: 15 },
  itemText: { color: '#fff', opacity: 0.8, fontSize: 13, fontWeight: '600' },
  itemTextOn: { color: '#FFD700', opacity: 1 },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 12, paddingVertical: 6 },
  action: { borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 12, paddingVertical: 8 },
  actionText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});
