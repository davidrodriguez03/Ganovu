import { Stack } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'mi-finca',
};

export default function FarmLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
