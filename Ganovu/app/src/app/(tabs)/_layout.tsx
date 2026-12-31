import { Image } from 'expo-image';
import { Redirect, Tabs } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/theme';
import { useGanovu } from '@/context/ganovu-context';

const icons: Record<string, SymbolViewProps['name']> = {
  home: { ios: 'house', android: 'home', web: 'home' },
  mercado: { ios: 'storefront', android: 'storefront', web: 'storefront' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
};

export default function TabLayout() {
  const { authenticated } = useGanovu();
  const { bottom } = useSafeAreaInsets();
  if (!authenticated) return <Redirect href="/" />;

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.forest800,
        tabBarInactiveTintColor: palette.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          height: 57 + bottom,
          backgroundColor: palette.white,
          borderTopColor: palette.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          overflow: 'visible',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color }) => <SymbolView name={icons[route.name] ?? icons.more} tintColor={color} size={21} />,
      })}>
      <Tabs.Screen name="home" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="mercado" options={{ title: 'Mercado' }} />
      <Tabs.Screen name="(finca)" options={{
        title: 'Mi finca',
        tabBarLabelStyle: styles.farmLabel,
        tabBarIcon: ({ focused }) => (
          <View style={[styles.farmCircle, focused && styles.farmCircleSelected]}>
            <Image source={require('@/assets/images/ganovu-logo.png')}
              contentFit="contain" style={styles.farmMark} accessible={false} />
          </View>
        ),
      }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendario' }} />
      <Tabs.Screen name="more" options={{ title: 'Más' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  farmCircle: {
    width: 49,
    height: 49,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: palette.white,
    backgroundColor: palette.forest800,
    transform: [{ translateY: -11 }],
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 6px rgba(18, 63, 49, 0.18)',
  },
  farmCircleSelected: { backgroundColor: palette.forest950, borderColor: palette.sage100 },
  farmMark: { width: 35, height: 35, borderRadius: 18 },
  farmLabel: { fontSize: 11, fontWeight: '800', color: palette.forest950 },
});
