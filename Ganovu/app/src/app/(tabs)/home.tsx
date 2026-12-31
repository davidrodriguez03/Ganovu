import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { fieldPhotos } from '@/components/field-photo';
import { Screen } from '@/components/ui';
import { palette, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

const litersFormat = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const eventDate = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric', month: 'short', timeZone: 'America/Bogota',
});

export default function HomeScreen() {
  const { animals, events, records, online, toggleOnline, activeSession, loading } = useGanovu();
  const { width } = useWindowDimensions();
  const lactating = animals.filter((animal) => animal.is_lactating === 1).length;
  const totalLiters = records.reduce((sum, record) => sum + record.liters, 0);
  const pendingEvents = events.slice(0, 2);
  const landscape = fieldPhotos.cumbal;

  return (
    <Screen>
      <View style={styles.page}>
        <View style={styles.masthead}>
          <Image source={require('@/assets/images/ganovu-logo.png')} style={styles.logo} />
          <Text style={styles.brand}>Ganovu</Text>
        </View>
        <Text accessibilityRole="header" style={styles.farm}>Finca El Recuerdo</Text>
        {!online && <Text style={styles.offline}>Modo sin conexión · Pendiente de sincronizar</Text>}

        <View style={styles.milking}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Ordeño</Text>
          {activeSession ? (
            <>
              <Text style={styles.production}>{litersFormat.format(totalLiters)} <Text style={styles.unit}>L</Text></Text>
              <Text style={styles.detail}>{activeSession.shift} · {records.length} de {lactating} vacas registradas</Text>
            </>
          ) : (
            <Text style={styles.detail}>{loading ? 'Cargando registros…' : 'Sin ordeño en curso'}</Text>
          )}
          <Pressable accessibilityRole="button" disabled={loading}
            onPress={() => router.push(activeSession ? '/milking/session' : '/milking')}
            style={({ pressed }) => [styles.primaryAction, (pressed || loading) && styles.pressed]}>
            <Text style={styles.primaryLabel}>{activeSession ? 'Continuar ordeño' : 'Iniciar ordeño'}</Text>
            <SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={17} tintColor={palette.white} />
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/animals')}
          style={({ pressed }) => [styles.animalLink, pressed && styles.pressed]}>
          <View style={styles.linkText}>
            <Text style={styles.rowTitle}>Animales</Text>
            <Text style={styles.detail}>{loading ? 'Cargando…' : `${animals.length} en la finca · ${lactating} vacas en producción`}</Text>
          </View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={16} tintColor={palette.forest800} />
        </Pressable>

        <View style={styles.agenda}>
          <View style={styles.agendaHeader}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Agenda</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/calendar')} style={styles.calendarLink}>
              <Text style={styles.calendarLabel}>Ver calendario</Text>
            </Pressable>
          </View>
          {!loading && !pendingEvents.length && <Text style={styles.detail}>No hay eventos pendientes.</Text>}
          {pendingEvents.map((event) => (
            <View key={event.id} style={styles.event}>
              <Text style={styles.date}>{eventDate.format(new Date(event.due_at))}</Text>
              <View style={styles.linkText}>
                <Text style={styles.rowTitle}>{event.title}</Text>
                {!!event.description && <Text style={styles.detail}>{event.description}</Text>}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.landscape}>
          <Image source={landscape.source} contentFit="cover" contentPosition={{ left: '30%', top: '65%' }}
            style={[styles.photo, { height: Math.min(195, Math.max(108, (width - 32) * 0.36)) }]}
            accessible accessibilityLabel={landscape.caption} />
          <Text style={styles.caption}>{landscape.caption}</Text>
        </View>

        <Pressable accessibilityRole="button" onPress={toggleOnline} style={styles.demoControl}>
          <Text style={styles.demoLabel}>{online ? 'Probar modo sin conexión' : 'Salir del modo sin conexión de prueba'}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 570, alignSelf: 'center', paddingHorizontal: spacing.xs },
  masthead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  logo: { width: 36, height: 36, borderRadius: 8 },
  brand: { color: palette.forest950, fontSize: 16, fontWeight: '700' },
  farm: { color: palette.ink, fontSize: 31, fontWeight: '700', letterSpacing: -0.8 },
  offline: { marginTop: spacing.sm, color: '#795318', fontSize: 13 },
  milking: { marginTop: spacing.xl, padding: spacing.lg, gap: spacing.sm, borderRadius: 14, backgroundColor: palette.sage100 },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: '700' },
  production: { color: palette.forest950, fontSize: 36, fontWeight: '700', fontVariant: ['tabular-nums'] },
  unit: { fontSize: 21, fontWeight: '600' },
  detail: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  primaryAction: { marginTop: spacing.sm, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: 9, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, backgroundColor: palette.forest800 },
  primaryLabel: { flexShrink: 1, color: palette.white, fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.72 },
  animalLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.line },
  linkText: { flex: 1, gap: spacing.xs },
  rowTitle: { color: palette.ink, fontSize: 15, fontWeight: '600' },
  agenda: { marginTop: spacing.lg },
  agendaHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md },
  calendarLink: { minHeight: 44, justifyContent: 'center' },
  calendarLabel: { color: palette.forest800, fontSize: 14, fontWeight: '600' },
  event: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.line },
  date: { width: 58, color: palette.forest800, fontSize: 13, fontWeight: '600' },
  landscape: { marginTop: spacing.xl },
  photo: { width: '100%', borderRadius: 12, backgroundColor: palette.sage100 },
  caption: { color: palette.muted, fontSize: 12, marginTop: spacing.sm },
  demoControl: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', marginTop: spacing.sm },
  demoLabel: { color: palette.muted, fontSize: 12, textDecorationLine: 'underline' },
});
