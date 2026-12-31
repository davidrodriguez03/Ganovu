import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { GanovuProvider } from '@/context/ganovu-context';
import { migrateDatabase } from '@/data/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="ganovu.db" onInit={migrateDatabase}>
      <GanovuProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
      </GanovuProvider>
    </SQLiteProvider>
  );
}
