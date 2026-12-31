import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { fieldPhotos } from '@/components/field-photo';
import { Card, Screen, SecondaryButton, Subtitle, Title } from '@/components/ui';
import { palette, spacing } from '@/constants/theme';

export default function PhotoCredits() {
  return (
    <Screen>
      <SecondaryButton onPress={() => router.canGoBack() ? router.back() : router.replace('/more')}>Volver</SecondaryButton>
      <View style={styles.heading}>
        <Title>Créditos de fotografía</Title>
        <Subtitle>Algunas fotos se redujeron de tamaño o se encuadran para la pantalla.</Subtitle>
      </View>
      {Object.values(fieldPhotos).map((photo) => (
        <Card key={photo.file} style={styles.card}>
          <Text style={styles.name}>{photo.caption}</Text>
          <Text style={styles.author}>{photo.author}</Text>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://commons.wikimedia.org/wiki/File:' + photo.file)}>
            <Text style={styles.link}>Foto original en Wikimedia Commons</Text>
          </Pressable>
          {photo.license ? (
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://creativecommons.org/licenses/by-sa/' + photo.license + '/')}>
              <Text style={styles.link}>Licencia CC BY-SA {photo.license}</Text>
            </Pressable>
          ) : <Text style={styles.author}>Dominio público según Wikimedia Commons</Text>}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginVertical: spacing.lg },
  card: { marginBottom: spacing.sm, gap: spacing.sm },
  name: { color: palette.ink, fontSize: 16, fontWeight: '800' },
  author: { color: palette.muted, fontSize: 14 },
  link: { color: palette.forest800, fontSize: 14, textDecorationLine: 'underline' },
});
