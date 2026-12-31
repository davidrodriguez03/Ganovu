import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, PrimaryButton, Screen, SecondaryButton, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';
import { categories, type AnimalRegistration } from '@/data/animal-registration';
import { breeds, formatBreedPercent, parseBreedPercent, type BreedSelection } from '@/data/breeds';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const breedOptions = [...breeds, 'Desconocida'] as const;

export default function NewAnimalScreen() {
  const { authenticated, addAnimal } = useGanovu();
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [composition, setComposition] = useState<BreedSelection[]>([]);
  const [query, setQuery] = useState('');
  const [showBreeds, setShowBreeds] = useState(false);
  const [motherName, setMotherName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [origin, setOrigin] = useState<AnimalRegistration['origin']>();
  const [originFarm, setOriginFarm] = useState('');
  const [category, setCategory] = useState<AnimalRegistration['category']>();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<number>();

  const total = composition.reduce((sum, row) => sum + (parseBreedPercent(row.percent) ?? 0), 0);
  const matchingBreeds = breedOptions.filter((breed) =>
    !composition.some((row) => row.breed === breed) && normalize(breed).includes(normalize(query)));

  if (!authenticated) return <Redirect href="/" />;

  async function save() {
    if (saving || savedId !== undefined) return;
    if (!category) {
      setError('Selecciona una categoría.');
      return;
    }
    if (!origin) {
      setError('Selecciona la procedencia del animal.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const animal = await addAnimal({ name, tag, category, composition, motherName, fatherName, origin, originFarm });
      setSavedId(animal.id);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo guardar el animal.');
    } finally {
      setSaving(false);
    }
  }

  if (savedId !== undefined) {
    return (
      <Screen>
        <Title>Animal registrado</Title>
        <View style={styles.form}><Subtitle>{name.trim()} quedó guardado en este dispositivo.</Subtitle></View>
        <PrimaryButton onPress={() => router.replace({ pathname: '/animal/[id]', params: { id: String(savedId) } })}>Ver ficha</PrimaryButton>
        <View style={styles.form}><SecondaryButton onPress={() => router.back()}>Volver al listado</SecondaryButton></View>
      </Screen>
    );
  }

  return (
    <Screen>
      <SecondaryButton disabled={saving} onPress={() => router.canGoBack() ? router.back() : router.replace('/animals')}>Volver</SecondaryButton>
      <View style={styles.form}>
        <Title>Registrar animal</Title>
        <Subtitle>Finca El Recuerdo · Guardado en este dispositivo</Subtitle>
      </View>
      <Card>
        <Text style={styles.label}>Nombre</Text>
        <TextInput accessibilityLabel="Nombre" style={styles.input} value={name} onChangeText={setName} maxLength={80} editable={!saving} placeholder="Luna" placeholderTextColor={palette.muted} />
        <Text style={styles.label}>Número de arete</Text>
        <TextInput accessibilityLabel="Número de arete" style={styles.input} value={tag} onChangeText={setTag} maxLength={40} editable={!saving} autoCapitalize="characters" autoCorrect={false} placeholder="A-105" placeholderTextColor={palette.muted} />
        <Text style={styles.label}>Categoría</Text>
        <View style={styles.categories}>
          {categories.map((item) => (
            <Pressable key={item} disabled={saving} accessibilityRole="button" accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.selected]}>
              <Text style={[styles.chipText, category === item && styles.selectedText]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <Card style={styles.section}>
        <Text style={styles.label}>Composición racial</Text>
        <Subtitle>Agrega cada raza con su porcentaje. Si falta información, selecciona «Desconocida».</Subtitle>
        {composition.map((row) => (
          <View key={row.breed} style={styles.breedRow}>
            <Text style={styles.breedName}>{row.breed}</Text>
            <TextInput accessibilityLabel={`Porcentaje de ${row.breed}`} value={row.percent} keyboardType="decimal-pad" maxLength={6} editable={!saving}
              placeholder="0" placeholderTextColor={palette.muted}
              onChangeText={(percent) => setComposition((current) => current.map((entry) => entry.breed === row.breed ? { ...entry, percent } : entry))}
              style={[styles.input, styles.percent]} />
            <Text style={styles.breedLabel}>%</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Quitar ${row.breed}`} disabled={saving}
              onPress={() => setComposition((current) => current.filter((entry) => entry.breed !== row.breed))} style={styles.remove}>
              <Text style={styles.error}>Quitar</Text>
            </Pressable>
          </View>
        ))}
        <Text style={[styles.label, styles.total]}>Total: {formatBreedPercent(total)} % de 100 %</Text>
        <SecondaryButton disabled={saving} onPress={() => { setShowBreeds(!showBreeds); setQuery(''); }}>
          {showBreeds ? 'Cerrar catálogo' : '+ Agregar raza'}
        </SecondaryButton>
        {showBreeds && (
          <View style={styles.section}>
            <TextInput accessibilityLabel="Buscar raza" value={query} onChangeText={setQuery} style={styles.input}
              placeholder="Buscar entre 50 razas" placeholderTextColor={palette.muted} editable={!saving} />
            {matchingBreeds.length === 0 && <Subtitle>No hay razas disponibles con esa búsqueda.</Subtitle>}
            {matchingBreeds.map((breed) => (
              <Pressable key={breed} accessibilityRole="button" disabled={saving} style={styles.option} onPress={() => {
                setComposition((current) => [...current, { breed, percent: '' }]);
                setShowBreeds(false);
              }}>
                <Text style={styles.breedLabel}>{breed}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </Card>
      <Card style={styles.section}>
        <Text style={styles.label}>Nombre de la madre (opcional)</Text>
        <TextInput accessibilityLabel="Nombre de la madre" value={motherName} onChangeText={setMotherName} style={styles.input} maxLength={80} editable={!saving} />
        <Text style={styles.label}>Nombre del padre (opcional)</Text>
        <TextInput accessibilityLabel="Nombre del padre" value={fatherName} onChangeText={setFatherName} style={styles.input} maxLength={80} editable={!saving} />
        <Text style={styles.label}>Procedencia</Text>
        <View style={styles.categories}>
          {(['own', 'external'] as const).map((item) => (
            <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: origin === item }}
              disabled={saving} onPress={() => setOrigin(item)} style={[styles.chip, origin === item && styles.selected]}>
              <Text style={[styles.chipText, origin === item && styles.selectedText]}>
                {item === 'own' ? 'Siempre ha estado en esta finca' : 'Viene de otra finca'}
              </Text>
            </Pressable>
          ))}
        </View>
        {origin === 'external' && (
          <>
            <Text style={styles.label}>Nombre de la finca de origen</Text>
            <TextInput accessibilityLabel="Nombre de la finca de origen" value={originFarm} onChangeText={setOriginFarm} style={styles.input} maxLength={120} editable={!saving} />
          </>
        )}
      </Card>
      <View style={styles.form}>
        {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        <PrimaryButton accessibilityRole="button" disabled={saving} onPress={save}>{saving ? 'Guardando…' : 'Guardar animal'}</PrimaryButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.lg },
  breedRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  breedName: { flexGrow: 1, flexBasis: 105, color: palette.ink, fontWeight: '600' },
  breedLabel: { color: palette.ink },
  percent: { width: 72, marginBottom: 0 },
  remove: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.xs },
  total: { marginTop: spacing.md },
  option: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: palette.line },
  form: { marginVertical: spacing.lg, gap: spacing.sm },
  label: { color: palette.ink, fontSize: 15, fontWeight: '700', marginBottom: spacing.sm },
  input: { borderWidth: 1, borderColor: palette.line, borderRadius: radius.md, paddingHorizontal: spacing.md, minHeight: 50, color: palette.ink, backgroundColor: palette.cream, marginBottom: spacing.lg },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  chip: { minHeight: 44, paddingHorizontal: spacing.md, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: palette.sage100 },
  selected: { backgroundColor: palette.forest800 },
  chipText: { color: palette.forest950, fontWeight: '600' },
  selectedText: { color: palette.white },
  error: { color: palette.red, fontWeight: '700' },
});
