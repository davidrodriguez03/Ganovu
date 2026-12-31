import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { palette, spacing } from '@/constants/theme';

export function FarmBack() {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/mi-finca')} style={styles.button}>
      <Text style={styles.label}>‹ Mi finca</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', marginBottom: spacing.xs },
  label: { color: palette.forest800, fontWeight: '700' },
});
