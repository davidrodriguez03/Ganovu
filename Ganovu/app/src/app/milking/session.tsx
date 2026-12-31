import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimalRow } from '@/components/animal-row';
import { Card, PrimaryButton, ProgressBar, Screen, StatusPill, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

export default function MilkingSessionScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { activeSession, animals, records, online } = useGanovu();
  const [query, setQuery] = useState('');
  const expected = animals.filter((animal) => animal.is_lactating === 1);
  const registeredIds = useMemo(() => new Set(records.map((record) => record.animal_id)), [records]);
  const total = records.reduce((sum, record) => sum + record.liters, 0);
  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    return expected.filter((animal) => {
      if (registeredIds.has(animal.id)) return false;
      return !normalized || `${animal.name} ${animal.tag}`.toLowerCase().includes(normalized);
    });
  }, [expected, query, registeredIds]);

  if (!activeSession) {
    return (
      <Screen>
        <Title>No hay un ordeño abierto</Title>
        <PrimaryButton onPress={() => router.replace('/milking')}>Volver</PrimaryButton>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.eyebrow}>ORDEÑO · {activeSession.shift.toUpperCase()}</Text>
          <Title>{records.length} de {expected.length} vacas</Title>
        </View>
        <StatusPill online={online} />
      </View>
      <ProgressBar value={expected.length ? records.length / expected.length : 0} />
      <Card style={styles.hero}>
        <Text style={styles.heroLabel}>Leche registrada</Text>
        <Text style={styles.heroValue}>{total.toFixed(1)} L</Text>
        <Text style={styles.heroMeta}>{Math.max(0, expected.length - records.length)} vacas pendientes</Text>
      </Card>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar por nombre o número de arete"
        placeholderTextColor={palette.muted}
        style={styles.search}
      />
      <Subtitle>Selecciona la vaca que acaba de llegar.</Subtitle>
      <View style={styles.list}>
        {filtered.map((animal) => (
          <AnimalRow key={animal.id} animal={animal} onPress={() => router.push(`/milking/cow/${animal.id}`)} />
        ))}
        {filtered.length === 0 && (
          <Card><Text style={styles.empty}>No hay vacas pendientes con esta búsqueda.</Text></Card>
        )}
      </View>

      {records.length > 0 && (
        <View style={styles.registeredBlock}>
          <Text style={styles.registeredTitle}>Registradas</Text>
          {records.map((record) => {
            const animal = animals.find((item) => item.id === record.animal_id);
            if (!animal) return null;
            return (
              <AnimalRow
                key={record.id}
                animal={animal}
                trailing={`${record.liters.toFixed(1)} L`}
                onPress={() => router.push(`/milking/cow/${animal.id}`)}
              />
            );
          })}
        </View>
      )}

      <PrimaryButton disabled={records.length === 0}
        onPress={() => router.push(from === 'finca' ? { pathname: '/milking/summary', params: { from } } : '/milking/summary')}>
        Revisar y cerrar ordeño
      </PrimaryButton>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: spacing.md },
  eyebrow: { color: palette.forest600, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  hero: { marginTop: spacing.lg, borderWidth: 0, backgroundColor: palette.forest950 },
  heroLabel: { color: '#C7D9D0', fontSize: 12 },
  heroValue: { marginTop: 4, color: palette.white, fontSize: 35, fontWeight: '900' },
  heroMeta: { color: '#C7D9D0', fontSize: 12 },
  search: { height: 52, marginTop: spacing.lg, marginBottom: spacing.sm, borderWidth: 1, borderColor: palette.line, borderRadius: radius.md, backgroundColor: palette.white, color: palette.ink, paddingHorizontal: spacing.lg },
  list: { marginTop: spacing.lg },
  empty: { color: palette.muted, textAlign: 'center' },
  registeredBlock: { marginTop: spacing.xl, marginBottom: spacing.lg },
  registeredTitle: { marginBottom: spacing.md, color: palette.ink, fontSize: 18, fontWeight: '800' },
});
