import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Screen, Subtitle, Title } from '@/components/ui';
import { palette, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';
import { farmModules } from '@/data/farm-modules';

const formatLiters = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

export default function FarmScreen() {
  const { animals, activeSession, records, loading } = useGanovu();
  const { width, fontScale } = useWindowDimensions();
  const singleColumn = width < 350 || fontScale >= 1.35;
  const animalCount = animals.length === 1 ? '1 animal registrado' : `${animals.length} animales registrados`;
  const productionCows = animals.filter((animal) => animal.is_lactating === 1);
  const sessionRecords = activeSession ? records.filter((record) => record.session_id === activeSession.id) : [];
  const recordedIds = new Set(sessionRecords.map((record) => record.animal_id));
  const recordedCount = productionCows.filter((animal) => recordedIds.has(animal.id)).length;
  const progress = productionCows.length ? Math.round(recordedCount / productionCows.length * 100) : 0;
  const liters = sessionRecords.reduce((total, record) => total + record.liters, 0);
  const action = activeSession ? 'Continuar ordeño' : 'Iniciar ordeño';

  return (
    <Screen>
      <View style={styles.page}>
        <Title>Mi finca</Title>
        <Subtitle>Finca El Recuerdo</Subtitle>

        <View style={styles.milking}>
          <View style={styles.milkingHeader}>
            <Text accessibilityRole="header" style={styles.milkingTitle}>Ordeño</Text>
            {!loading && <Text style={styles.milkingStatus}>{activeSession ? `En curso · ${activeSession.shift}` : 'Sin turno activo'}</Text>}
          </View>
          {loading ? (
            <Text style={styles.milkingDetail}>Cargando registros…</Text>
          ) : (
            <View style={styles.milkingSummary}>
              <Text style={styles.milkingNumber}>
                {activeSession ? formatLiters.format(liters) : productionCows.length}
                {activeSession && <Text style={styles.milkingUnit}> L</Text>}
              </Text>
              <Text style={styles.milkingDetail}>{activeSession ? 'Litros registrados en este turno' : 'Vacas en producción'}</Text>
              {activeSession && productionCows.length > 0 && (
                <View style={styles.progressBlock}>
                  <Text style={styles.milkingDetail}>{recordedCount} de {productionCows.length} vacas registradas</Text>
                  <View accessibilityRole="progressbar" accessibilityLabel="Avance del ordeño"
                    accessibilityValue={{ min: 0, max: 100, now: progress }}
                    style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${progress}%` }]} />
                  </View>
                </View>
              )}
            </View>
          )}
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: loading }} disabled={loading}
            onPress={() => router.push(activeSession ? '/milking/session' : '/milking')}
            style={({ pressed }) => [styles.milkingAction, (pressed || loading) && styles.milkingActionMuted]}>
            <Text style={styles.milkingActionText}>{action}</Text>
            <Text accessible={false} style={styles.milkingActionArrow}>→</Text>
          </Pressable>
          {!loading && activeSession && (
            <Pressable accessibilityRole="button" accessibilityHint="Abre el resumen antes de confirmar"
              onPress={() => router.push({ pathname: '/milking/summary', params: { from: 'finca' } })}
              style={({ pressed }) => [styles.closeAction, pressed && styles.milkingActionMuted]}>
              <Text style={styles.closeActionText}>Cerrar ordeño</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.grid}>
          <FarmTile title="Animales" detail={loading ? 'Cargando animales…' : animalCount}
            fullWidth={singleColumn} href="/animals" />
          {farmModules.map((module) => (
            <FarmTile key={module.id} title={module.title} detail={module.description} fullWidth={singleColumn}
              href={{ pathname: '/mi-finca/[modulo]', params: { modulo: module.id } }} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

function FarmTile({ title, detail, fullWidth, href }: {
  title: string;
  detail: string;
  fullWidth: boolean;
  href: Href;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${detail}`}
      onPress={() => router.push(href)}
      style={({ pressed }) => [styles.tile, fullWidth && styles.fullWidth, pressed && styles.tilePressed]}>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 570, alignSelf: 'center', paddingHorizontal: spacing.xs },
  milking: { marginTop: spacing.xl, padding: spacing.lg, borderRadius: 12, gap: spacing.md, backgroundColor: palette.forest950 },
  milkingHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  milkingTitle: { color: palette.white, fontSize: 18, fontWeight: '700' },
  milkingStatus: { color: '#e3eee7', fontSize: 12 },
  milkingSummary: { gap: spacing.xs },
  milkingNumber: { color: palette.white, fontSize: 42, fontWeight: '700', fontVariant: ['tabular-nums'] },
  milkingUnit: { fontSize: 23 },
  milkingDetail: { color: '#e3eee7', fontSize: 14 },
  progressBlock: { marginTop: spacing.sm, gap: spacing.sm },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: '#4d6e61', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: '#dce9cb' },
  milkingAction: { minHeight: 46, marginTop: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md, backgroundColor: palette.cream },
  milkingActionMuted: { opacity: 0.75 },
  milkingActionText: { color: palette.forest950, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  milkingActionArrow: { color: palette.forest950, fontSize: 19 },
  closeAction: { minHeight: 46, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 8, borderWidth: 1, borderColor: '#94a99f' },
  closeActionText: { color: palette.white, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  grid: { marginTop: spacing.md, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.md },
  tile: { width: '48%', minHeight: 100, padding: spacing.md, gap: spacing.sm, borderRadius: 12, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.white },
  fullWidth: { width: '100%', minHeight: 60 },
  tilePressed: { backgroundColor: palette.sage100, borderColor: palette.forest600 },
  tileTitle: { color: palette.forest950, fontSize: 16, fontWeight: '700' },
  detail: { color: palette.muted, fontSize: 13 },
});
