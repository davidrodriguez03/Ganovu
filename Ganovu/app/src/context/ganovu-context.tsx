import { useSQLiteContext } from 'expo-sqlite';
import { registerAnimal, type AnimalRegistration } from '@/data/animal-registration';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type {
  Animal,
  CalendarEvent,
  MilkingSession,
  MilkRecord,
  SaveMilkRecordInput,
} from '@/types/domain';

type GanovuContextValue = {
  authenticated: boolean;
  loading: boolean;
  online: boolean;
  animals: Animal[];
  events: CalendarEvent[];
  activeSession: MilkingSession | null;
  records: MilkRecord[];
  login: (pin: string) => boolean;
  logout: () => void;
  toggleOnline: () => void;
  refresh: () => Promise<void>;
  addAnimal: (input: AnimalRegistration) => Promise<Animal>;
  updateAnimalProfile: (id: number, change: { weightKg: number } | { photoFile: string }) => Promise<void>;
  startMilking: (shift: string) => Promise<number>;
  saveMilkRecord: (input: SaveMilkRecordInput) => Promise<void>;
  finishMilking: (calfMilkLiters: number) => Promise<void>;
  getAnimal: (id: number) => Animal | undefined;
};

const GanovuContext = createContext<GanovuContextValue | null>(null);

export function GanovuProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(true);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [activeSession, setActiveSession] = useState<MilkingSession | null>(null);
  const [records, setRecords] = useState<MilkRecord[]>([]);

  const loadRecords = useCallback(
    async (sessionId: number | null) => {
      if (!sessionId) {
        setRecords([]);
        return;
      }
      const rows = await db.getAllAsync<MilkRecord>(
        `SELECT mr.*, a.name AS animal_name, a.tag AS animal_tag
         FROM milk_records mr
         JOIN animals a ON a.id = mr.animal_id
         WHERE mr.session_id = ?
         ORDER BY mr.created_at ASC`,
        sessionId,
      );
      setRecords(rows);
    },
    [db],
  );

  const refresh = useCallback(async () => {
    const [animalRows, eventRows, session] = await Promise.all([
      db.getAllAsync<Animal>('SELECT * FROM animals WHERE farm_id = 1 ORDER BY name ASC'),
      db.getAllAsync<CalendarEvent>(
        "SELECT * FROM calendar_events WHERE farm_id = 1 AND status = 'pending' ORDER BY due_at ASC",
      ),
      db.getFirstAsync<MilkingSession>(
        "SELECT * FROM milking_sessions WHERE farm_id = 1 AND status = 'open' ORDER BY id DESC LIMIT 1",
      ),
    ]);
    setAnimals(animalRows);
    setEvents(eventRows);
    setActiveSession(session ?? null);
    await loadRecords(session?.id ?? null);
    setLoading(false);
  }, [db, loadRecords]);

  useEffect(() => {
    // La carga inicial sincroniza el estado React con la base SQLite del dispositivo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh().catch((error) => {
      console.error('No se pudo cargar Ganovu', error);
      setLoading(false);
    });
  }, [refresh]);

  const login = useCallback((pin: string) => {
    const valid = /^\d{4}$/.test(pin);
    if (valid) setAuthenticated(true);
    return valid;
  }, []);

  const logout = useCallback(() => setAuthenticated(false), []);

  const startMilking = useCallback(
    async (shift: string) => {
      if (activeSession) return activeSession.id;
      const now = new Date().toISOString();
      const result = await db.runAsync(
        `INSERT INTO milking_sessions
        (farm_id, shift, started_at, performed_by, sync_status)
        VALUES (1, ?, ?, ?, ?)`,
        shift,
        now,
        'Carlos M.',
        online ? 'synced' : 'pending',
      );
      await db.runAsync(
        `INSERT INTO audit_log
        (farm_id, entity_type, entity_id, action, new_value, performed_by, created_at)
        VALUES (1, 'milking_session', ?, 'created', ?, 'Carlos M.', ?)`,
        String(result.lastInsertRowId),
        JSON.stringify({ shift }),
        now,
      );
      await refresh();
      return Number(result.lastInsertRowId);
    },
    [activeSession, db, online, refresh],
  );

  const saveMilkRecord = useCallback(
    async (input: SaveMilkRecordInput) => {
      if (!activeSession) throw new Error('No hay un ordeño abierto.');
      const now = new Date().toISOString();
      const previous = await db.getFirstAsync<MilkRecord>(
        'SELECT * FROM milk_records WHERE session_id = ? AND animal_id = ?',
        activeSession.id,
        input.animalId,
      );

      await db.runAsync(
        `INSERT INTO milk_records
        (session_id, animal_id, liters, condition, note, colostrum_liters, placenta_status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(session_id, animal_id) DO UPDATE SET
          liters = excluded.liters,
          condition = excluded.condition,
          note = excluded.note,
          colostrum_liters = excluded.colostrum_liters,
          placenta_status = excluded.placenta_status,
          updated_at = excluded.updated_at`,
        activeSession.id,
        input.animalId,
        input.liters,
        input.condition,
        input.note ?? null,
        input.colostrumLiters ?? 0,
        input.placentaStatus ?? null,
        now,
        now,
      );

      await db.runAsync(
        `INSERT INTO audit_log
        (farm_id, entity_type, entity_id, action, previous_value, new_value, performed_by, created_at)
        VALUES (1, 'milk_record', ?, ?, ?, ?, 'Carlos M.', ?)`,
        `${activeSession.id}:${input.animalId}`,
        previous ? 'updated' : 'created',
        previous ? JSON.stringify(previous) : null,
        JSON.stringify(input),
        now,
      );

      if (!online) {
        await db.runAsync(
          `INSERT INTO sync_queue (entity_type, entity_id, operation, payload, created_at)
           VALUES ('milk_record', ?, ?, ?, ?)`,
          `${activeSession.id}:${input.animalId}`,
          previous ? 'update' : 'create',
          JSON.stringify(input),
          now,
        );
      }
      await loadRecords(activeSession.id);
    },
    [activeSession, db, loadRecords, online],
  );

  const finishMilking = useCallback(
    async (calfMilkLiters: number) => {
      if (!activeSession) return;
      const now = new Date().toISOString();
      await db.runAsync(
        `UPDATE milking_sessions
         SET status = 'closed', ended_at = ?, calf_milk_liters = ?, sync_status = ?
         WHERE id = ?`,
        now,
        calfMilkLiters,
        online ? 'synced' : 'pending',
        activeSession.id,
      );
      await db.runAsync(
        `INSERT INTO audit_log
        (farm_id, entity_type, entity_id, action, new_value, performed_by, created_at)
        VALUES (1, 'milking_session', ?, 'closed', ?, 'Carlos M.', ?)`,
        String(activeSession.id),
        JSON.stringify({ calfMilkLiters }),
        now,
      );
      await refresh();
    },
    [activeSession, db, online, refresh],
  );

  const getAnimal = useCallback((id: number) => animals.find((animal) => animal.id === id), [animals]);

  const addAnimal = useCallback(async (input: AnimalRegistration) => {
    if (!authenticated) throw new Error('Inicia sesión para registrar un animal.');
    const animal = await registerAnimal(db, 1, input);
    setAnimals((current) => [...current.filter((item) => item.id !== animal.id), animal]
      .sort((left, right) => left.name.localeCompare(right.name, 'es-CO')));
    return animal;
  }, [authenticated, db]);

  const updateAnimalProfile = useCallback(async (id: number, change: { weightKg: number } | { photoFile: string }) => {
    if (!authenticated) throw new Error('Inicia sesión para editar la ficha.');
    const now = new Date().toISOString();
    const animal = 'weightKg' in change
      ? await db.getFirstAsync<Animal>(
        'UPDATE animals SET weight_kg = ?, updated_at = ? WHERE id = ? AND farm_id = 1 RETURNING *',
        change.weightKg, now, id,
      )
      : await db.getFirstAsync<Animal>(
        'UPDATE animals SET photo_file = ?, updated_at = ? WHERE id = ? AND farm_id = 1 RETURNING *',
        change.photoFile, now, id,
      );
    if (!animal) throw new Error('No se encontró el animal en esta finca.');
    setAnimals((current) => current.map((item) => item.id === animal.id ? animal : item));
  }, [authenticated, db]);

  const value = useMemo<GanovuContextValue>(
    () => ({
      authenticated,
      loading,
      online,
      animals,
      events,
      activeSession,
      records,
      login,
      logout,
      toggleOnline: () => setOnline((current) => !current),
      refresh,
      addAnimal,
      updateAnimalProfile,
      startMilking,
      saveMilkRecord,
      finishMilking,
      getAnimal,
    }),
    [
      activeSession,
      addAnimal,
      animals,
      authenticated,
      events,
      finishMilking,
      getAnimal,
      loading,
      login,
      logout,
      online,
      records,
      refresh,
      saveMilkRecord,
      startMilking,
      updateAnimalProfile,
    ],
  );

  return <GanovuContext.Provider value={value}>{children}</GanovuContext.Provider>;
}

export function useGanovu() {
  const context = useContext(GanovuContext);
  if (!context) throw new Error('useGanovu debe usarse dentro de GanovuProvider');
  return context;
}
