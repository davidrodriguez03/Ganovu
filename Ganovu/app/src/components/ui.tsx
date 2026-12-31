import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette, radius, spacing } from '@/constants/theme';

export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  const body = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={styles.staticContent}>{children}</View>
  );
  return <SafeAreaView style={styles.safe}>{body}</SafeAreaView>;
}

export function Eyebrow({ children }: PropsWithChildren) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function Title({ children }: PropsWithChildren) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: PropsWithChildren) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function SectionTitle({ children, action }: PropsWithChildren<{ action?: ReactNode }>) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {action}
    </View>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: ViewStyle }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function MetricCard({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <Card style={styles.metricCard}>
      <View style={styles.metricIcon}>
        <Text style={styles.metricIconText}>{icon}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </Card>
  );
}

export function StatusPill({ online, onPress }: { online: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.statusPill, !online && styles.statusPillOffline]}>
      <View style={[styles.statusDot, !online && styles.statusDotOffline]} />
      <Text style={[styles.statusText, !online && styles.statusTextOffline]}>
        {online ? 'Sincronizado' : 'Pendiente de sincronizar'}
      </Text>
    </Pressable>
  );
}

export function PrimaryButton({ children, disabled, ...props }: PressableProps & PropsWithChildren) {
  return (
    <Pressable
      {...props}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.primaryDisabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text style={styles.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ children, ...props }: PressableProps & PropsWithChildren) {
  return (
    <Pressable {...props} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={styles.secondaryButtonText}>{children}</Text>
    </Pressable>
  );
}

export function LoadingScreen() {
  return (
    <SafeAreaView style={styles.loading}>
      <ActivityIndicator size="large" color={palette.forest800} />
      <Text style={styles.loadingText}>Preparando Ganovu…</Text>
    </SafeAreaView>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const safeValue = Math.min(1, Math.max(0, value));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${safeValue * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.cream },
  scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 120 },
  staticContent: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  eyebrow: {
    color: palette.forest600,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: { color: palette.forest950, fontSize: 28, lineHeight: 33, fontWeight: '800' },
  subtitle: { color: palette.muted, fontSize: 15, lineHeight: 21 },
  sectionTitleRow: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { color: palette.ink, fontSize: 18, fontWeight: '800' },
  card: {
    backgroundColor: palette.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  metricCard: { width: '48%', minHeight: 145 },
  metricIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: palette.sage100,
  },
  metricIconText: { fontSize: 20 },
  metricValue: { marginTop: spacing.md, fontSize: 24, fontWeight: '800', color: palette.forest950 },
  metricLabel: { marginTop: spacing.xs, fontSize: 13, lineHeight: 17, color: palette.muted },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: radius.pill,
    backgroundColor: palette.sage100,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  statusPillOffline: { backgroundColor: palette.amberPale },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.forest600 },
  statusDotOffline: { backgroundColor: palette.amber },
  statusText: { fontSize: 12, fontWeight: '700', color: palette.forest800 },
  statusTextOffline: { color: '#855910' },
  primaryButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: palette.forest800,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  primaryDisabled: { opacity: 0.42 },
  primaryButtonText: { color: palette.white, fontSize: 16, fontWeight: '800' },
  secondaryButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.white,
    paddingHorizontal: spacing.lg,
  },
  secondaryButtonText: { color: palette.forest800, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.cream },
  loadingText: { marginTop: spacing.md, color: palette.muted, fontSize: 14 },
  progressTrack: { height: 8, borderRadius: radius.pill, backgroundColor: palette.line, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: palette.forest600 },
});
