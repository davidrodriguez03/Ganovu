import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, PrimaryButton, Screen, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

const conditions = ['Normal', 'Enferma', 'Recién parida', 'Seca', 'No se presentó', 'Otro'];
const placentaOptions = ['Completa', 'Parcial', 'No expulsada', 'Sin verificar'];

export default function RegisterCowScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const animalId = Number(params.id);
  const { getAnimal, records, saveMilkRecord } = useGanovu();
  const animal = getAnimal(animalId);
  const existing = records.find((record) => record.animal_id === animalId);
  const [litersText, setLitersText] = useState(existing ? String(existing.liters) : '0');
  const [condition, setCondition] = useState(existing?.condition ?? 'Normal');
  const [note, setNote] = useState(existing?.note ?? '');
  const [colostrumText, setColostrumText] = useState(String(existing?.colostrum_liters ?? 0));
  const [placenta, setPlacenta] = useState(existing?.placenta_status ?? '');
  const [saving, setSaving] = useState(false);
  const liters = useMemo(() => Math.max(0, Number(litersText.replace(',', '.')) || 0), [litersText]);

  if (!animal) {
    return (
      <Screen><Title>Animal no encontrado</Title></Screen>
    );
  }

  function changeLiters(delta: number) {
    setLitersText(String(Math.max(0, liters + delta)));
  }

  async function save() {
    if ((condition === 'Enferma' || condition === 'Otro') && !note.trim()) {
      Alert.alert('Falta una observación', 'Describe brevemente la novedad antes de guardar.');
      return;
    }
    if (condition === 'Recién parida' && !placenta) {
      Alert.alert('Falta revisar la placenta', 'Selecciona el estado de la placenta para continuar.');
      return;
    }
    setSaving(true);
    try {
      await saveMilkRecord({
        animalId,
        liters: condition === 'No se presentó' || condition === 'Seca' ? 0 : liters,
        condition,
        note: note.trim(),
        colostrumLiters: condition === 'Recién parida' ? Math.max(0, Number(colostrumText.replace(',', '.')) || 0) : 0,
        placentaStatus: condition === 'Recién parida' ? placenta : undefined,
      });
      router.back();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹ Volver al ordeño</Text></Pressable>
      <View style={styles.profile}>
        <View style={styles.cowIcon}><Text style={styles.cowIconText}>♙</Text></View>
        <View style={styles.profileText}>
          <Title>{animal.name}</Title>
          <Subtitle>Arete {animal.tag} · {animal.category}</Subtitle>
        </View>
      </View>

      <Text style={styles.label}>Litros de este ordeño</Text>
      <View style={styles.literRow}>
        <Pressable onPress={() => changeLiters(-1)} style={styles.stepButton}><Text style={styles.stepText}>−</Text></Pressable>
        <TextInput value={litersText} onChangeText={setLitersText} keyboardType="decimal-pad" selectTextOnFocus style={styles.literInput} />
        <Pressable onPress={() => changeLiters(1)} style={styles.stepButton}><Text style={styles.stepText}>+</Text></Pressable>
      </View>

      <Text style={styles.label}>Estado</Text>
      <View style={styles.chips}>
        {conditions.map((item) => (
          <Pressable key={item} onPress={() => setCondition(item)} style={[styles.chip, condition === item && styles.chipSelected]}>
            <Text style={[styles.chipText, condition === item && styles.chipTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      {(condition === 'Enferma' || condition === 'Otro') && (
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Observaciones obligatorias"
          placeholderTextColor={palette.muted}
          multiline
          style={styles.noteInput}
        />
      )}

      {condition === 'Recién parida' && (
        <Card style={styles.newbornCard}>
          <Text style={styles.label}>Litros de calostro</Text>
          <TextInput value={colostrumText} onChangeText={setColostrumText} keyboardType="decimal-pad" style={styles.inlineInput} />
          <Text style={styles.label}>Estado de la placenta</Text>
          <View style={styles.chips}>
            {placentaOptions.map((item) => (
              <Pressable key={item} onPress={() => setPlacenta(item)} style={[styles.chip, placenta === item && styles.chipSelected]}>
                <Text style={[styles.chipText, placenta === item && styles.chipTextSelected]}>{item}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput value={note} onChangeText={setNote} placeholder="Observaciones del parto" placeholderTextColor={palette.muted} multiline style={styles.noteInput} />
        </Card>
      )}

      <PrimaryButton disabled={saving} onPress={save}>
        {saving ? 'Guardando…' : existing ? 'Guardar corrección' : 'Guardar y buscar siguiente vaca'}
      </PrimaryButton>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: palette.forest600, fontSize: 14, fontWeight: '800', marginBottom: spacing.xl },
  profile: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
  cowIcon: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: palette.sage100 },
  cowIconText: { color: palette.forest800, fontSize: 31 },
  profileText: { flex: 1, paddingLeft: spacing.md },
  label: { marginTop: spacing.lg, marginBottom: spacing.sm, color: palette.ink, fontSize: 15, fontWeight: '800' },
  literRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepButton: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: palette.sage100 },
  stepText: { color: palette.forest950, fontSize: 28, fontWeight: '700' },
  literInput: { flex: 1, height: 58, borderWidth: 1, borderColor: palette.line, borderRadius: radius.md, backgroundColor: palette.white, color: palette.ink, textAlign: 'center', fontSize: 25, fontWeight: '900' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { borderWidth: 1, borderColor: palette.line, borderRadius: radius.pill, backgroundColor: palette.white, paddingHorizontal: 12, paddingVertical: 9 },
  chipSelected: { borderColor: palette.forest800, backgroundColor: palette.forest800 },
  chipText: { color: palette.ink, fontSize: 12, fontWeight: '700' },
  chipTextSelected: { color: palette.white },
  noteInput: { minHeight: 92, marginVertical: spacing.lg, borderWidth: 1, borderColor: palette.line, borderRadius: radius.md, backgroundColor: palette.white, color: palette.ink, padding: spacing.md, textAlignVertical: 'top' },
  newbornCard: { marginVertical: spacing.lg, paddingTop: 0 },
  inlineInput: { height: 50, borderWidth: 1, borderColor: palette.line, borderRadius: radius.md, backgroundColor: palette.cream, color: palette.ink, paddingHorizontal: spacing.md },
});
