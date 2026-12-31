import { Redirect, useLocalSearchParams } from 'expo-router';

import { FarmBack } from '@/components/farm-back';
import { Screen, Subtitle, Title } from '@/components/ui';
import { farmModules } from '@/data/farm-modules';

export default function FarmModuleScreen() {
  const { modulo } = useLocalSearchParams<{ modulo: string }>();
  const module = farmModules.find((item) => item.id === modulo);

  if (!module) return <Redirect href="/mi-finca" />;

  return (
    <Screen>
      <FarmBack />
      <Title>{module.title}</Title>
      <Subtitle>{module.description}</Subtitle>
      <Subtitle>Módulo pendiente de desarrollo.</Subtitle>
    </Screen>
  );
}
