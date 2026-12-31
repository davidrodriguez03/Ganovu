import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen, SecondaryButton, Subtitle, Title } from '@/components/ui';
import { palette, radius, spacing } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

const modules = [
  ['✚', 'Veterinarios', 'Citas y acceso temporal'],
  ['⚙', 'Configuración de la finca', 'Horarios, grupos, permisos y alertas'],
];

export default function MoreScreen() {
  const { logout } = useGanovu();
  return (
    <Screen>
      <Title>Más opciones</Title>
      <Subtitle>Ganovu · Finca El Recuerdo</Subtitle>
      <View style={styles.list}>
        {modules.map(([icon, title, description]) => (
          <Pressable key={title} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={styles.icon}><Text style={styles.iconText}>{icon}</Text></View>
            <View style={styles.content}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.description}>{description}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}
      </View>
      {Platform.OS === 'web' && (<SecondaryButton onPress={() => router.push('/asistente')}>Asistente Ganovu</SecondaryButton>)}
      <View style={styles.credits}><SecondaryButton onPress={() => router.push('/creditos-fotos')}>Créditos de fotografía</SecondaryButton></View>
      <Pressable
        style={styles.logout}
        onPress={() => {
          logout();
          router.replace('/');
        }}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  credits: { marginTop: spacing.lg },
  list: { marginTop: spacing.xl, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radius.md,
    backgroundColor: palette.white,
    padding: spacing.md,
  },
  pressed: { opacity: 0.75 },
  icon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: palette.sage100 },
  iconText: { color: palette.forest800, fontSize: 19, fontWeight: '800' },
  content: { flex: 1, paddingHorizontal: spacing.md },
  title: { color: palette.ink, fontSize: 15, fontWeight: '800' },
  description: { marginTop: 3, color: palette.muted, fontSize: 11 },
  arrow: { color: palette.forest600, fontSize: 22 },
  logout: { marginTop: spacing.xl, alignItems: 'center', padding: spacing.lg },
  logoutText: { color: palette.red, fontSize: 14, fontWeight: '800' },
});
