import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Eyebrow, Screen, StatusPill, Subtitle, Title } from '@/components/ui';
import { FarmBack } from '@/components/farm-back';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

export default function MilkingStartScreen() {
  const { activeSession, animals, online, startMilking } = useGanovu();
  const expected = animals.filter((animal) => animal.is_lactating === 1).length;

  async function begin(shift: string) {
    await startMilking(shift);
    router.push('/milking/session');
  }

  if (activeSession) {
    return (
      <Screen>
        <FarmBack />
        <Eyebrow>Ordeño en curso</Eyebrow>
        <Title>Turno de {activeSession.shift.toLowerCase()}</Title>
        <Subtitle>Iniciado por {activeSession.performed_by}</Subtitle>
        <StatusPill online={online} />
        <Card style={styles.activeCard}>
          <Text style={styles.activeIcon}>◉</Text>
          <Text style={styles.activeTitle}>Este ordeño todavía no se ha cerrado</Text>
          <Text style={styles.activeDescription}>Continúa registrando las vacas o revisa el resumen antes de finalizar.</Text>
          <Pressable onPress={() => router.push('/milking/session')} style={styles.continueButton}>
            <Text style={styles.continueText}>Continuar ordeño</Text>
          </Pressable>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <FarmBack />
      <Eyebrow>Finca El Recuerdo</Eyebrow>
      <Title>Nuevo ordeño</Title>
      <Subtitle>Selecciona el turno. Una vez iniciado, debe cerrarse desde la aplicación.</Subtitle>

      <View style={styles.choices}>
        <Pressable onPress={() => begin('Mañana')} style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
          <View style={styles.choiceIcon}><Text style={styles.choiceIconText}>☀</Text></View>
          <View style={styles.choiceContent}>
            <Text style={styles.choiceTitle}>Ordeño de la mañana</Text>
            <Text style={styles.choiceMeta}>Horario habitual: 4:30 a. m.</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
        <Pressable onPress={() => begin('Tarde')} style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
          <View style={styles.choiceIcon}><Text style={styles.choiceIconText}>☾</Text></View>
          <View style={styles.choiceContent}>
            <Text style={styles.choiceTitle}>Ordeño de la tarde</Text>
            <Text style={styles.choiceMeta}>Horario habitual: 3:30 p. m.</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      <Card style={styles.estimate}>
        <Text style={styles.estimateLabel}>Duración estimada</Text>
        <Text style={styles.estimateValue}>{formatDuration(expected * 10)}</Text>
        <Text style={styles.estimateMeta}>Basada en {expected} vacas · 10 minutos por vaca</Text>
      </Card>
    </Screen>
  );
}

function formatDuration(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours} h ${minutes} min`;
}

const styles = StyleSheet.create({
  choices: { marginTop: spacing.xl, gap: spacing.md },
  choice: { flexDirection: 'row', alignItems: 'center', minHeight: 82, padding: spacing.md, borderWidth: 1, borderColor: palette.line, borderRadius: radius.lg, backgroundColor: palette.white },
  pressed: { opacity: 0.78 },
  choiceIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: palette.sage100 },
  choiceIconText: { fontSize: 23, color: palette.forest800 },
  choiceContent: { flex: 1, paddingHorizontal: spacing.md },
  choiceTitle: { color: palette.ink, fontSize: 16, fontWeight: '800' },
  choiceMeta: { marginTop: 4, color: palette.muted, fontSize: 12 },
  arrow: { color: palette.forest600, fontSize: 25 },
  estimate: { marginTop: spacing.xl },
  estimateLabel: { color: palette.muted, fontSize: 12 },
  estimateValue: { marginTop: spacing.sm, color: palette.forest950, fontSize: 27, fontWeight: '900' },
  estimateMeta: { marginTop: 4, color: palette.muted, fontSize: 12 },
  activeCard: { marginTop: spacing.xl, alignItems: 'center', paddingVertical: spacing.xl },
  activeIcon: { fontSize: 36, color: palette.forest600 },
  activeTitle: { marginTop: spacing.md, color: palette.ink, fontSize: 19, fontWeight: '800', textAlign: 'center' },
  activeDescription: { marginTop: spacing.sm, color: palette.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  continueButton: { marginTop: spacing.xl, alignSelf: 'stretch', alignItems: 'center', borderRadius: radius.md, backgroundColor: palette.forest800, padding: spacing.lg },
  continueText: { color: palette.white, fontSize: 15, fontWeight: '800' },
});
