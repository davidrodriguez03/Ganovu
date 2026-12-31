import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette, radius, spacing } from '@/constants/theme';
import { FieldPhoto } from '@/components/field-photo';
import { useGanovu } from '@/context/ganovu-context';

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '●'];

export default function LoginScreen() {
  const { login } = useGanovu();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  function pressKey(key: string) {
    if (key === '⌫') {
      setPin((current) => current.slice(0, -1));
      setError('');
      return;
    }
    if (key === '●' || pin.length >= 4) return;
    const next = `${pin}${key}`;
    setPin(next);
    if (next.length === 4) {
      if (login(next)) router.replace('/home');
      else setError('El PIN no es válido.');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.landscape}><FieldPhoto photo="parcelas" height={118} /></View>
        <Image source={require('@/assets/images/ganovu-logo.png')} style={styles.logo} />
        <Text style={styles.brand}>Ganovu</Text>
        <Text style={styles.tagline}>Control inteligente para tu finca</Text>

        <View style={styles.dots}>
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={[styles.dot, pin.length > index && styles.dotFilled]} />
          ))}
        </View>
        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.keypad}>
          {keys.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === '⌫' ? 'Borrar' : key}
              onPress={() => pressKey(key)}
              style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}>
              <Text style={styles.keyText}>{key}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.hint}>Versión piloto: utiliza cualquier combinación de 4 números.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.cream },
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  landscape: { width: '100%', maxWidth: 430, marginBottom: spacing.lg },
  logo: { width: 78, height: 78, borderRadius: 26, marginBottom: spacing.sm },
  brand: { color: palette.forest950, fontSize: 36, lineHeight: 41, fontWeight: '900' },
  tagline: { marginTop: spacing.xs, color: palette.muted, fontSize: 15 },
  dots: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg, marginBottom: spacing.lg },
  dot: { width: 17, height: 17, borderRadius: 9, borderWidth: 2, borderColor: palette.forest600 },
  dotFilled: { backgroundColor: palette.forest800 },
  error: { marginTop: -12, marginBottom: spacing.md, color: palette.red, fontSize: 13 },
  keypad: { width: 286, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  key: {
    width: 86,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
  },
  keyPressed: { transform: [{ scale: 0.96 }], backgroundColor: palette.sage100 },
  keyText: { color: palette.forest950, fontSize: 23, fontWeight: '700' },
  hint: { marginTop: spacing.xl, textAlign: 'center', color: palette.muted, fontSize: 12 },
});
