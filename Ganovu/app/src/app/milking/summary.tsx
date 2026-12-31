import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, PrimaryButton, Screen, SecondaryButton, StatusPill, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

export default function MilkingSummaryScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { activeSession, animals, records, online, finishMilking } = useGanovu();
  const [calfMilk, setCalfMilk] = useState('0');
  const [closing, setClosing] = useState(false);
  const closeInProgress = useRef(false);
  const sessionRecords = activeSession ? records.filter((record) => record.session_id === activeSession.id) : [];
  const expected = animals.filter((animal) => animal.is_lactating === 1);
  const pending = expected.filter((animal) => !sessionRecords.some((record) => record.animal_id === animal.id));
  const total = sessionRecords.reduce((sum, record) => sum + record.liters, 0);
  const discarded = sessionRecords
    .filter((record) => record.condition === 'Enferma')
    .reduce((sum, record) => sum + record.liters, 0);
  const colostrum = sessionRecords.reduce((sum, record) => sum + record.colostrum_liters, 0);
  const calfLiters = Math.max(0, Number(calfMilk.replace(',', '.')) || 0);
  const saleable = Math.max(0, total - discarded - colostrum - calfLiters);

  function goToRecords() {
    if (from === 'finca') {
      router.dismissTo({ pathname: '/milking/session', params: { from: 'finca' } });
    } else {
      router.dismissTo('/milking/session');
    }
  }

  async function close() {
    if (!activeSession || closeInProgress.current || pending.length > 0 || !sessionRecords.length) return;
    closeInProgress.current = true;
    setClosing(true);
    try {
      await finishMilking(calfLiters);
      Alert.alert('Ordeño cerrado', 'El resumen se guardó en este dispositivo.');
      router.dismissTo(from === 'finca' ? '/mi-finca' : '/home');
    } catch {
      Alert.alert('No se pudo completar el cierre', 'Vuelve al ordeño y comprueba su estado antes de intentarlo de nuevo.');
    } finally {
      closeInProgress.current = false;
      setClosing(false);
    }
  }

  if (!activeSession) return <Screen><Title>No hay un ordeño abierto</Title></Screen>;

  return (
    <Screen>
      <View style={styles.backAction}>
        <SecondaryButton disabled={closing}
          onPress={() => router.dismissTo(from === 'finca' ? '/mi-finca' : '/milking/session')}>
          {from === 'finca' ? 'Volver a Mi finca' : 'Volver al registro'}
        </SecondaryButton>
      </View>
      <Title>Resumen del ordeño</Title>
      <Subtitle>{activeSession.shift} · Finca El Recuerdo</Subtitle>
      <View style={styles.status}><StatusPill online={online} /></View>

      <Card>
        <SummaryRow label="Producción total" value={`${total.toFixed(1)} L`} strong />
        <View style={styles.calfRow}>
          <Text style={styles.rowLabel}>Para terneros</Text>
          <TextInput value={calfMilk} onChangeText={setCalfMilk} keyboardType="decimal-pad" style={styles.calfInput} />
          <Text style={styles.unit}>L</Text>
        </View>
        <SummaryRow label="Calostro" value={`${colostrum.toFixed(1)} L`} />
        <SummaryRow label="Leche descartada" value={`${discarded.toFixed(1)} L`} />
        <SummaryRow label="Disponible para vender" value={`${saleable.toFixed(1)} L`} strong />
        <SummaryRow label="Vacas registradas" value={String(sessionRecords.length)} />
        <SummaryRow label="Vacas pendientes" value={String(pending.length)} warning={pending.length > 0} />
        <SummaryRow label="Trabajador" value={activeSession.performed_by} />
      </Card>

      {pending.length > 0 && (
        <Card style={styles.pendingCard}>
          <Text style={styles.pendingTitle}>No se puede cerrar todavía</Text>
          <Text style={styles.pendingText}>{pending.map((animal) => animal.name).join(', ')}</Text>
          <Text style={styles.pendingHelp}>Cada vaca debe registrarse con litros o con un motivo como “No se presentó”, “Seca” u “Otro”.</Text>
          <SecondaryButton disabled={closing} onPress={goToRecords}>Registrar pendientes</SecondaryButton>
        </Card>
      )}
      {!pending.length && !sessionRecords.length && (
        <Card style={styles.pendingCard}>
          <Subtitle>Registra al menos una vaca para cerrar este turno.</Subtitle>
          <SecondaryButton onPress={goToRecords}>Ir al registro</SecondaryButton>
        </Card>
      )}

      {!online && <Text style={styles.offlineNote}>Se guardará en el teléfono y quedará pendiente de sincronizar.</Text>}
      <PrimaryButton disabled={closing || pending.length > 0 || !sessionRecords.length} onPress={close}>
        {closing ? 'Cerrando…' : 'Confirmar y cerrar ordeño'}
      </PrimaryButton>
    </Screen>
  );
}

function SummaryRow({ label, value, strong, warning }: { label: string; value: string; strong?: boolean; warning?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.rowLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.strong, warning && styles.warning]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backAction: { alignSelf: 'flex-start', marginBottom: spacing.md },
  status: { marginVertical: spacing.lg },
  summaryRow: { minHeight: 47, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: palette.line },
  rowLabel: { color: palette.muted, fontSize: 13 },
  rowValue: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  strong: { color: palette.forest950, fontSize: 15, fontWeight: '900' },
  warning: { color: palette.red },
  calfRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: palette.line },
  calfInput: { width: 64, height: 36, marginLeft: 'auto', borderWidth: 1, borderColor: palette.line, borderRadius: radius.sm, color: palette.ink, textAlign: 'center', fontWeight: '800' },
  unit: { marginLeft: spacing.sm, color: palette.ink, fontWeight: '800' },
  pendingCard: { marginVertical: spacing.lg, borderColor: palette.amber, backgroundColor: palette.amberPale },
  pendingTitle: { color: '#704A0C', fontSize: 16, fontWeight: '900' },
  pendingText: { marginTop: spacing.sm, color: '#704A0C', fontSize: 13, fontWeight: '700' },
  pendingHelp: { marginVertical: spacing.md, color: '#855F24', fontSize: 12, lineHeight: 17 },
  offlineNote: { marginBottom: spacing.md, borderRadius: radius.md, backgroundColor: palette.amberPale, color: '#7A5518', padding: spacing.md, fontSize: 12, lineHeight: 17 },
});
