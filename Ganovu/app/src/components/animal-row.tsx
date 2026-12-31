import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing } from '@/constants/theme';
import type { Animal } from '@/types/domain';

export function AnimalRow({ animal, onPress, trailing }: { animal: Animal; onPress: () => void; trailing?: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.icon}>
        <Text style={styles.iconText}>♙</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.name}>{animal.name}</Text>
        <Text style={styles.meta}>Arete {animal.tag} · {animal.category}</Text>
      </View>
      <Text style={styles.trailing}>{trailing ?? '›'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radius.md,
    backgroundColor: palette.white,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  pressed: { opacity: 0.78 },
  icon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: palette.sage100,
  },
  iconText: { fontSize: 23, color: palette.forest800 },
  content: { flex: 1, paddingHorizontal: spacing.md },
  name: { color: palette.ink, fontSize: 16, fontWeight: '800' },
  meta: { marginTop: 3, color: palette.muted, fontSize: 12 },
  trailing: { color: palette.forest600, fontSize: 22, fontWeight: '700' },
});
