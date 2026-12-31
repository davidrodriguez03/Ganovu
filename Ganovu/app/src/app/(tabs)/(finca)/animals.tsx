import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimalRow } from '@/components/animal-row';
import { FieldPhoto } from '@/components/field-photo';
import { FarmBack } from '@/components/farm-back';
import { MetricCard, PrimaryButton, Screen, SectionTitle, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

const groups = {
  Vacas: ['Vaca en producción', 'Vaca seca'],
  Toros: ['Toro'],
  Novillas: ['Novilla'],
  Terneros: ['Ternera', 'Ternero'],
} satisfies Record<string, readonly string[]>;
const filters = Object.keys(groups) as (keyof typeof groups)[];

export default function AnimalsScreen() {
  const { animals } = useGanovu();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<keyof typeof groups>('Vacas');
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return animals.filter((animal) => groups[group].includes(animal.category)
      && `${animal.name} ${animal.tag}`.toLowerCase().includes(normalized));
  }, [animals, group, query]);
  const lactating = animals.filter((animal) => animal.is_lactating === 1).length;

  return (
    <Screen>
      <FarmBack />
      <Title>Animales</Title>
      <Subtitle>Finca El Recuerdo</Subtitle>
      <View style={styles.photo}><FieldPhoto photo="herd" height={128} /></View>
      <View style={styles.photo}>
        <PrimaryButton accessibilityRole="button" onPress={() => router.push('/animal/nuevo')}>Registrar animal</PrimaryButton>
      </View>
      <View style={styles.filters}>
        {filters.map((filter) => (
          <Pressable key={filter} accessibilityRole="button" accessibilityState={{ selected: group === filter }}
            onPress={() => setGroup(filter)} style={[styles.filter, group === filter && styles.selected]}>
            <Text style={[styles.filterLabel, group === filter && styles.selectedLabel]}>{filter}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar por nombre o número de arete"
        placeholderTextColor={palette.muted}
        style={styles.search}
      />
      <View style={styles.metrics}>
        <MetricCard icon="♙" value={String(animals.length)} label="Animales registrados" />
        <MetricCard icon="◉" value={String(lactating)} label="En producción" />
      </View>
      <SectionTitle>{group} ({filtered.length})</SectionTitle>
      {filtered.length === 0 && <Subtitle>No hay animales que coincidan en este grupo.</Subtitle>}
      {filtered.map((animal) => (
        <AnimalRow key={animal.id} animal={animal} onPress={() => router.push(`/animal/${animal.id}`)} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  filter: { minHeight: 44, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: palette.sage100 },
  selected: { backgroundColor: palette.forest800 },
  filterLabel: { color: palette.forest950, fontWeight: '700' },
  selectedLabel: { color: palette.white },
  photo: { marginTop: spacing.lg },
  search: {
    height: 52,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radius.md,
    backgroundColor: palette.white,
    color: palette.ink,
    paddingHorizontal: spacing.lg,
    fontSize: 14,
  },
  metrics: { flexDirection: 'row', justifyContent: 'space-between' },
});
