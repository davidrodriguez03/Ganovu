import { StyleSheet, Text, View } from 'react-native';

import { Card, Eyebrow, Screen, SectionTitle, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

const typeColors: Record<string, string> = {
  vacuna: palette.forest600,
  reproducción: palette.red,
  parto: palette.amber,
  peso: '#3F6E88',
};

export default function CalendarScreen() {
  const { events } = useGanovu();
  const next = events[0];

  return (
    <Screen>
      <Title>Calendario</Title>
      <Subtitle>Diciembre de 2026</Subtitle>
      {next && (
        <Card style={styles.hero}>
          <Text style={styles.heroLabel}>Próximo acontecimiento</Text>
          <Text style={styles.heroTitle}>{next.title}</Text>
          <Text style={styles.heroMeta}>{formatDate(next.due_at)}</Text>
        </Card>
      )}
      <SectionTitle>Próximos eventos</SectionTitle>
      {events.map((event) => (
        <Card key={event.id} style={styles.event}>
          <View style={[styles.bar, { backgroundColor: typeColors[event.event_type] ?? palette.forest600 }]} />
          <View style={styles.dateBox}>
            <Text style={styles.day}>{new Date(event.due_at).getDate()}</Text>
            <Eyebrow>DIC</Eyebrow>
          </View>
          <View style={styles.eventContent}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={styles.eventMeta}>{event.description}</Text>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

const styles = StyleSheet.create({
  hero: { marginTop: spacing.xl, borderWidth: 0, backgroundColor: palette.forest950 },
  heroLabel: { color: '#C8D9D1', fontSize: 12 },
  heroTitle: { marginTop: spacing.sm, color: palette.white, fontSize: 21, lineHeight: 26, fontWeight: '800' },
  heroMeta: { marginTop: spacing.sm, color: '#D7E5DF', fontSize: 13 },
  event: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, marginBottom: spacing.sm, borderRadius: radius.md },
  bar: { width: 7, height: 54, borderRadius: radius.pill },
  dateBox: { width: 50, alignItems: 'center' },
  day: { color: palette.forest950, fontSize: 22, fontWeight: '900' },
  eventContent: { flex: 1 },
  eventTitle: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  eventMeta: { marginTop: 4, color: palette.muted, fontSize: 12, lineHeight: 16 },
});
