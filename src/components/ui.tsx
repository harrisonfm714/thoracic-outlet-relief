import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

import { theme } from '@/theme';

export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.screen}>
      {children}
    </ScrollView>
  );
}

export function Title({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children, style }: { children: string; style?: TextStyle }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  quiet,
}: {
  label: string;
  onPress: () => void;
  quiet?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.button, quiet ? styles.quiet : null]}>
      <Text style={[styles.buttonText, quiet ? styles.quietText : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: theme.bg },
  screen: { flexGrow: 1, backgroundColor: theme.bg, padding: 24, gap: 16 },
  title: { color: theme.text, fontSize: 28, fontWeight: '500' },
  muted: { color: theme.muted, fontSize: 16, lineHeight: 22 },
  card: { backgroundColor: theme.card, borderRadius: 16, padding: 16, gap: 8 },
  button: { backgroundColor: theme.accent, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  quiet: { backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.line },
  buttonText: { color: '#10201c', fontSize: 18, fontWeight: '500' },
  quietText: { color: theme.text },
});
