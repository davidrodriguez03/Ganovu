import { Redirect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton, Screen, SecondaryButton, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';
import { categories } from '@/data/animal-registration';
import {
  createLivestockListing, getLivestockListings, setLivestockListingClosed,
  type ListingDraft, type LivestockListing,
} from '@/data/livestock-market';

const farmId = 1;
const priceFormat = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const filters = [
  { key: 'all', label: 'Activos' },
  { key: 'sell', label: 'En venta' },
  { key: 'buy', label: 'Se busca' },
  { key: 'closed', label: 'Cerrados' },
] as const;
const initialDraft: ListingDraft = {
  intent: 'sell', category: null, breed: '', quantity: '1', municipality: '', price: '', notes: '',
};

export default function LivestockMarket() {
  const { authenticated } = useGanovu();
  if (!authenticated) return <Redirect href="/" />;
  return <MarketContent />;
}

function MarketContent() {
  const db = useSQLiteContext();
  const [listings, setListings] = useState<LivestockListing[]>();
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<(typeof filters)[number]['key']>('all');
  const [draft, setDraft] = useState<ListingDraft>();
  const [selectedId, setSelectedId] = useState<number>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const actionInProgress = useRef(false);

  useEffect(() => {
    let active = true;
    getLivestockListings(db, farmId).then(
      (rows) => { if (active) setListings(rows); },
      () => { if (active) setLoadError(true); },
    );
    return () => { active = false; };
  }, [db, attempt]);

  const selected = listings?.find((listing) => listing.id === selectedId);
  const visible = listings?.filter((listing) => {
    if (filter === 'closed') return listing.closed_at !== null;
    return listing.closed_at === null && (filter === 'all' || listing.intent === filter);
  });

  function updateDraft(patch: Partial<ListingDraft>) {
    setDraft((current) => current ? { ...current, ...patch } : current);
  }

  async function save() {
    if (!draft || actionInProgress.current) return;
    actionInProgress.current = true;
    setBusy(true);
    setError('');
    try {
      const created = await createLivestockListing(db, farmId, draft);
      setListings((rows) => [created, ...(rows ?? [])]);
      setDraft(undefined);
      setFilter('all');
      setSelectedId(created.id);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo guardar el anuncio.');
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  async function changeStatus(listing: LivestockListing) {
    if (actionInProgress.current) return;
    actionInProgress.current = true;
    setBusy(true);
    setError('');
    try {
      const updated = await setLivestockListingClosed(db, farmId, listing.id, listing.closed_at === null);
      setListings((rows) => rows?.map((row) => row.id === updated.id ? updated : row));
      setFilter(updated.closed_at ? 'closed' : 'all');
    } catch {
      setError('No se pudo cambiar el estado. Intenta de nuevo.');
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  function back() {
    if (actionInProgress.current) return;
    setError('');
    if (draft) setDraft(undefined);
    else if (selected) setSelectedId(undefined);
  }

  return (
    <Screen key={draft ? 'draft' : selected ? 'detail' : 'list'}>
      <View style={styles.page}>
        {(draft || selected) && (
          <Pressable accessibilityRole="button" onPress={back} disabled={busy} style={styles.back}>
            <Text style={styles.link}>‹ Mercado ganadero</Text>
          </Pressable>
        )}
        {draft ? (
          <>
            <Title>Nuevo anuncio</Title>
            <Subtitle>Guarda un anuncio de compra o venta en este dispositivo.</Subtitle>
            <View style={styles.section}>
              <Text style={styles.label}>Tipo de anuncio</Text>
              <View style={styles.choices}>
                <Choice label="Quiero vender" selected={draft.intent === 'sell'} disabled={busy} onPress={() => updateDraft({ intent: 'sell' })} />
                <Choice label="Quiero comprar" selected={draft.intent === 'buy'} disabled={busy} onPress={() => updateDraft({ intent: 'buy' })} />
              </View>
              <Text style={styles.label}>Categoría de ganado</Text>
              <View style={styles.choices}>
                {categories.map((category) => (
                  <Choice key={category} label={category} selected={draft.category === category}
                    disabled={busy} onPress={() => updateDraft({ category })} />
                ))}
              </View>
              <Field label="Raza o cruce (opcional)" value={draft.breed} onChange={(breed) => updateDraft({ breed })} placeholder="Ej. Holstein" limit={120} disabled={busy} />
              <Field label="Cantidad de animales" value={draft.quantity} onChange={(quantity) => updateDraft({ quantity })} limit={4} numeric disabled={busy} />
              <Field label="Municipio" value={draft.municipality} onChange={(municipality) => updateDraft({ municipality })} placeholder="Ej. Guachucal" limit={100} disabled={busy} />
              <Field label="Precio por animal en COP (opcional)" value={draft.price} onChange={(price) => updateDraft({ price })} placeholder="Ej. 4500000" limit={15} numeric disabled={busy} />
              <Field label="Descripción (opcional)" value={draft.notes} onChange={(notes) => updateDraft({ notes })} limit={600} multiline disabled={busy} />
            </View>
            <ErrorText message={error} />
            <PrimaryButton accessibilityRole="button" disabled={busy} onPress={save}>{busy ? 'Guardando…' : 'Guardar anuncio'}</PrimaryButton>
          </>
        ) : selected ? (
          <>
            <Title>{selected.category}</Title>
            <Subtitle>{intentLabel(selected)} · {selected.closed_at ? 'Cerrado' : 'Activo'} · Anuncio local</Subtitle>
            <View style={styles.section}>
              <Detail label="Municipio" value={selected.municipality} />
              <Detail label="Cantidad" value={String(selected.quantity)} />
              {!!selected.breed && <Detail label="Raza o cruce" value={selected.breed} />}
              <Detail label="Precio por animal" value={priceLabel(selected)} />
              {!!selected.notes && <Detail label="Descripción" value={selected.notes} />}
            </View>
            <ErrorText message={error} />
            <SecondaryButton accessibilityRole="button" disabled={busy} onPress={() => changeStatus(selected)}>
              {selected.closed_at ? 'Reactivar anuncio' : 'Cerrar anuncio'}
            </SecondaryButton>
          </>
        ) : (
          <>
            <Title>Mercado ganadero</Title>
            <Subtitle>Compra y venta de ganado · Anuncios en este dispositivo</Subtitle>
            {listings && (
              <View style={styles.section}>
                <PrimaryButton accessibilityRole="button" onPress={() => setDraft(initialDraft)}>Nuevo anuncio</PrimaryButton>
                <View style={styles.choices}>
                  {filters.map(({ key, label }) => (
                    <Choice key={key} label={label} selected={filter === key} onPress={() => setFilter(key)} />
                  ))}
                </View>
                {visible?.length === 0 && <Subtitle>No hay anuncios en esta vista.</Subtitle>}
                {visible?.map((listing) => (
                  <Pressable key={listing.id} accessibilityRole="button" onPress={() => setSelectedId(listing.id)}
                    style={({ pressed }) => [styles.listing, pressed && styles.pressed]}>
                    <View style={styles.listingMain}>
                      <Text style={styles.listingTitle}>{listing.category}</Text>
                      <Text style={styles.secondary}>{intentLabel(listing)} · {listing.municipality}</Text>
                      <Text style={styles.secondary}>{listing.quantity} {listing.quantity === 1 ? 'animal' : 'animales'} · {priceLabel(listing)}</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                ))}
              </View>
            )}
            {!listings && (
              <View style={styles.section}>
                <Subtitle>{loadError ? 'No se pudieron cargar los anuncios.' : 'Cargando anuncios…'}</Subtitle>
                {loadError && <SecondaryButton onPress={() => { setLoadError(false); setAttempt((count) => count + 1); }}>Reintentar</SecondaryButton>}
              </View>
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

function intentLabel(listing: LivestockListing) {
  return listing.intent === 'sell' ? 'En venta' : 'Se busca';
}

function priceLabel(listing: LivestockListing) {
  return listing.price_cop === null ? 'Precio a convenir' : `$ ${priceFormat.format(listing.price_cop)} COP`;
}

function Choice({ label, selected, disabled, onPress }: {
  label: string; selected: boolean; disabled?: boolean; onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled}
      onPress={onPress} style={[styles.choice, selected && styles.choiceSelected]}>
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function Field({ label, value, onChange, placeholder, limit, numeric, multiline, disabled }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string;
  limit: number; numeric?: boolean; multiline?: boolean; disabled: boolean;
}) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} maxLength={limit}
        placeholder={placeholder} placeholderTextColor={palette.muted} editable={!disabled}
        keyboardType={numeric ? 'number-pad' : 'default'} multiline={multiline}
        style={[styles.input, multiline && styles.multiline]} />
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <View style={styles.detail}><Text style={styles.secondary}>{label}</Text><Text style={styles.listingTitle}>{value}</Text></View>;
}

function ErrorText({ message }: { message: string }) {
  return message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null;
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 570, alignSelf: 'center' },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginBottom: spacing.sm },
  link: { color: palette.forest800, fontWeight: '700' },
  section: { marginVertical: spacing.lg, gap: spacing.md },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  choice: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, borderWidth: 1, borderColor: palette.line, borderRadius: radius.sm, backgroundColor: palette.white },
  choiceSelected: { borderColor: palette.forest800, backgroundColor: palette.sage100 },
  choiceText: { color: palette.muted, fontWeight: '600' },
  choiceTextSelected: { color: palette.forest950 },
  label: { color: palette.ink, fontWeight: '700', marginBottom: spacing.xs },
  input: { minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: palette.line, borderRadius: radius.sm, color: palette.ink, backgroundColor: palette.white, fontSize: 16 },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  listing: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.line },
  listingMain: { flex: 1, gap: spacing.xs },
  listingTitle: { color: palette.ink, fontSize: 16, fontWeight: '600' },
  secondary: { color: palette.muted, fontSize: 14 },
  chevron: { color: palette.forest800, fontSize: 22 },
  pressed: { opacity: 0.7 },
  detail: { gap: spacing.xs, paddingBottom: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.line },
  error: { color: palette.red, marginBottom: spacing.md, fontWeight: '600' },
});
