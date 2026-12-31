import { File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { FieldPhoto } from '@/components/field-photo';
import { Card, PrimaryButton, Screen, SecondaryButton, SectionTitle, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

export default function AnimalDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const { authenticated, getAnimal, records, updateAnimalProfile } = useGanovu();
  const animal = getAnimal(Number(params.id));
  const [weight, setWeight] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const [message, setMessage] = useState<{ field: 'weight' | 'photo'; text: string; error?: boolean }>();
  if (!authenticated) return <Redirect href="/" />;
  if (!animal) return <Screen><Title>Animal no encontrado</Title></Screen>;

  const latestRecord = [...records].reverse().find((record) => record.animal_id === animal.id);
  const animalId = animal.id;
  const photoUri = animal.photo_file ? new File(Paths.document, animal.photo_file).uri : null;

  async function choosePhoto() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMessage(undefined);
    let destination: File | undefined;
    try {
      const result = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.75 });
      if (result.canceled) return;
      const source = new File(result.assets[0].uri);
      const extension = /^\.[a-z0-9]{1,8}$/i.test(source.extension) ? source.extension : '.jpg';
      const name = `ganovu-animal-${animalId}-${Date.now()}${extension}`;
      destination = new File(Paths.document, name);
      await source.copy(destination);
      await updateAnimalProfile(animalId, { photoFile: name });
      setMessage({ field: 'photo', text: 'Foto guardada en este dispositivo.' });
    } catch {
      try { if (destination?.exists) destination.delete(); } catch { /* Preserve the original error. */ }
      setMessage({ field: 'photo', text: 'No se pudo guardar la foto. Intenta elegirla de nuevo.', error: true });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  async function saveWeight() {
    if (busy.current || weight === null) return;
    const normalized = weight.trim().replace(',', '.');
    const kilograms = Number(normalized);
    if (!/^\d{1,5}(?:\.\d{1,2})?$/.test(normalized) || kilograms <= 0) {
      setMessage({ field: 'weight', text: 'Escribe un peso positivo en kg, con hasta dos decimales.', error: true });
      return;
    }
    busy.current = true;
    setPending(true);
    try {
      await updateAnimalProfile(animalId, { weightKg: kilograms });
      setWeight(null);
      setMessage({ field: 'weight', text: 'Peso guardado en este dispositivo.' });
    } catch {
      setMessage({ field: 'weight', text: 'No se pudo guardar el peso. Intenta de nuevo.', error: true });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹ Volver a animales</Text></Pressable>
      <View style={styles.nameRow}>
        <View>
          <Title>{animal.name}</Title>
          <Subtitle>Arete {animal.tag}</Subtitle>
        </View>
        <View style={styles.badge}><Text style={styles.badgeText}>{animal.status}</Text></View>
      </View>
      {photoUri ? (
        <Image source={photoUri} style={styles.photo} contentFit="contain" accessible accessibilityLabel={`Foto de ${animal.name}`} />
      ) : ['Holstein', '100 % Holstein'].includes(animal.breed) ? (
        <FieldPhoto photo="cow" height={214} full />
      ) : (
        <Card><Text style={styles.empty}>Aún no hay una foto registrada de este animal.</Text></Card>
      )}
      <View style={styles.edit}>
        <SecondaryButton accessibilityRole="button" disabled={pending} onPress={choosePhoto}>
          {photoUri ? 'Cambiar foto' : 'Añadir foto desde la galería'}
        </SecondaryButton>
        {message?.field === 'photo' && <Text accessibilityLiveRegion="polite" style={message.error ? styles.error : styles.empty}>{message.text}</Text>}
      </View>

      <SectionTitle>Información general</SectionTitle>
      <Card>
        <InfoRow label="Categoría" value={animal.category} />
        <InfoRow label="Raza" value={animal.breed} />
        <InfoRow label="Peso" value={animal.weight_kg ? `${String(animal.weight_kg).replace('.', ',')} kg` : 'Sin registrar'} />
        <InfoRow label="Estado productivo" value={animal.is_lactating ? 'En producción' : 'Fuera de producción'} />
        <InfoRow label="Meta diaria" value={animal.daily_target_liters ? `${animal.daily_target_liters} L` : 'No aplica'} last />
      </Card>
      <View style={styles.edit}>
        {weight === null ? (
          <SecondaryButton accessibilityRole="button" disabled={pending} onPress={() => {
            setMessage(undefined);
            setWeight(animal.weight_kg === null ? '' : String(animal.weight_kg).replace('.', ','));
          }}>{animal.weight_kg === null ? 'Registrar peso' : 'Actualizar peso'}</SecondaryButton>
        ) : (
          <Card style={styles.weightForm}>
            <Text style={styles.sectionCardText}>Peso en kilogramos</Text>
            <TextInput accessibilityLabel="Peso en kilogramos" keyboardType="decimal-pad" placeholder="450,5"
              placeholderTextColor={palette.muted} maxLength={8} editable={!pending} value={weight}
              onChangeText={setWeight} style={styles.input} />
            <PrimaryButton accessibilityRole="button" disabled={pending} onPress={saveWeight}>Guardar peso</PrimaryButton>
            <SecondaryButton accessibilityRole="button" disabled={pending} onPress={() => { setWeight(null); setMessage(undefined); }}>Cancelar</SecondaryButton>
          </Card>
        )}
        {message?.field === 'weight' && <Text accessibilityLiveRegion="polite" style={message.error ? styles.error : styles.empty}>{message.text}</Text>}
      </View>

      <SectionTitle>Familia y procedencia</SectionTitle>
      <Card>
        <InfoRow label="Madre" value={animal.mother_name || 'Sin registrar'} />
        <InfoRow label="Padre" value={animal.father_name || 'Sin registrar'} />
        <InfoRow label="Procedencia" value={animal.origin_type === 'own' ? 'Siempre en esta finca' : animal.origin_farm || 'Sin registrar'} last />
      </Card>

      <SectionTitle>Último registro</SectionTitle>
      <Card>
        {latestRecord ? (
          <>
            <Text style={styles.recordValue}>{latestRecord.liters.toFixed(1)} L</Text>
            <Text style={styles.recordMeta}>Estado: {latestRecord.condition}</Text>
          </>
        ) : (
          <Text style={styles.empty}>Todavía no hay producción registrada en el ordeño actual.</Text>
        )}
      </Card>

      <SectionTitle>Secciones de la ficha</SectionTitle>
      <View style={styles.grid}>
        {['Producción', 'Reproducción', 'Salud', 'Genealogía', 'Pesos', 'Documentos'].map((item) => (
          <Card key={item} style={styles.sectionCard}><Text style={styles.sectionCardText}>{item}</Text></Card>
        ))}
      </View>
    </Screen>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.infoRow, last && styles.infoRowLast]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: 235, borderRadius: radius.lg, backgroundColor: palette.sage100 },
  edit: { marginTop: spacing.md, gap: spacing.sm },
  weightForm: { gap: spacing.md },
  input: { minHeight: 48, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: palette.line, color: palette.ink },
  error: { color: palette.red, fontWeight: '700' },
  back: { color: palette.forest600, fontSize: 14, fontWeight: '800', marginBottom: spacing.lg },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  badge: { borderRadius: radius.pill, backgroundColor: palette.sage100, paddingHorizontal: 12, paddingVertical: 8 },
  badgeText: { color: palette.forest800, fontSize: 11, fontWeight: '800' },
  infoRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: palette.line },
  infoRowLast: { borderBottomWidth: 0 },
  infoLabel: { color: palette.muted, fontSize: 13 },
  infoValue: { maxWidth: '63%', color: palette.ink, fontSize: 13, fontWeight: '800', textAlign: 'right' },
  recordValue: { color: palette.forest950, fontSize: 28, fontWeight: '900' },
  recordMeta: { marginTop: 4, color: palette.muted, fontSize: 12 },
  empty: { color: palette.muted, fontSize: 13, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm },
  sectionCard: { width: '48%', minHeight: 70, justifyContent: 'center', borderRadius: radius.md },
  sectionCardText: { color: palette.forest800, fontSize: 14, fontWeight: '800' },
});
