import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { palette, radius, spacing } from '@/constants/theme';

export const fieldPhotos = {
  cumbal: { source: require('@/assets/images/volcan-cumbal.jpg'), caption: 'Volcán Cumbal y cordillera de los Andes', author: 'Felipeortegag', file: 'Volc%C3%A1n_Cumbal_y_Cordillera_de_los_Andes.jpg', license: '4.0' },
  parcelas: { source: require('@/assets/images/parcelas-ipiales.jpg'), caption: 'Paisaje de parcelas en la región de Ipiales, Nariño', author: 'Luis Eduardo Bernal M.', file: 'Foto_a%C3%A9rea_de_la_regi%C3%B3n_de_Ipiales.JPG', license: '2.5' },
  herd: { source: require('@/assets/images/holstein.jpg'), caption: 'Ganado lechero Holstein', author: 'Scott Bauer / USDA', file: 'Holstein_dairy_cows.jpg', license: null },
  cow: { source: require('@/assets/images/vaca.jpg'), caption: 'Foto de referencia · Vaca Holstein', author: 'Keith Weller / USDA', file: 'Cow_female_black_white.jpg', license: null },
} as const;

export function FieldPhoto({ photo, height, full = false }: {
  photo: keyof typeof fieldPhotos;
  height: number;
  full?: boolean;
}) {
  const { source, caption } = fieldPhotos[photo];
  return (
    <View style={styles.frame}>
      <Image
        source={source}
        contentFit={full ? 'contain' : 'cover'}
        contentPosition={photo === 'cumbal' ? { left: '30%', top: '50%' } : 'center'}
        style={[styles.photo, { height }, full && styles.full]}
        accessible
        accessibilityLabel={caption}
      />
      <View style={styles.caption}>
        <Text style={styles.captionText}>{caption}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderRadius: radius.lg, backgroundColor: palette.forest950 },
  photo: { width: '100%' },
  full: { backgroundColor: palette.sage100 },
  caption: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  captionText: { color: palette.white, fontSize: 12, fontWeight: '600' },
});
