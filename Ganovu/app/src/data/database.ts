import type { SQLiteDatabase } from 'expo-sqlite';

const DATABASE_VERSION = 4;

export async function migrateDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) return;

  if (currentVersion === 0) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS farms (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        country TEXT NOT NULL DEFAULT 'Colombia',
        currency TEXT NOT NULL DEFAULT 'COP'
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        pin_hash TEXT,
        farm_id INTEGER NOT NULL,
        FOREIGN KEY (farm_id) REFERENCES farms(id)
      );

      CREATE TABLE IF NOT EXISTS animals (
        id INTEGER PRIMARY KEY NOT NULL,
        farm_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        tag TEXT NOT NULL,
        sex TEXT NOT NULL DEFAULT 'hembra',
        category TEXT NOT NULL,
        breed TEXT NOT NULL,
        birth_date TEXT,
        color TEXT,
        weight_kg REAL,
        status TEXT NOT NULL DEFAULT 'Activa',
        is_lactating INTEGER NOT NULL DEFAULT 0,
        daily_target_liters REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(farm_id, tag),
        FOREIGN KEY (farm_id) REFERENCES farms(id)
      );

      CREATE TABLE IF NOT EXISTS milking_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL,
        shift TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        started_at TEXT NOT NULL,
        ended_at TEXT,
        performed_by TEXT NOT NULL,
        calf_milk_liters REAL NOT NULL DEFAULT 0,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        FOREIGN KEY (farm_id) REFERENCES farms(id)
      );

      CREATE TABLE IF NOT EXISTS milk_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        animal_id INTEGER NOT NULL,
        liters REAL NOT NULL DEFAULT 0,
        condition TEXT NOT NULL DEFAULT 'Normal',
        note TEXT,
        colostrum_liters REAL NOT NULL DEFAULT 0,
        placenta_status TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(session_id, animal_id),
        FOREIGN KEY (session_id) REFERENCES milking_sessions(id),
        FOREIGN KEY (animal_id) REFERENCES animals(id)
      );

      CREATE TABLE IF NOT EXISTS calendar_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        event_type TEXT NOT NULL,
        due_at TEXT NOT NULL,
        animal_id INTEGER,
        status TEXT NOT NULL DEFAULT 'pending',
        description TEXT,
        FOREIGN KEY (farm_id) REFERENCES farms(id),
        FOREIGN KEY (animal_id) REFERENCES animals(id)
      );

      CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        action TEXT NOT NULL,
        previous_value TEXT,
        new_value TEXT,
        performed_by TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0
      );
    `);

    const now = new Date().toISOString();
    await db.runAsync(
      'INSERT OR IGNORE INTO farms (id, name, country, currency) VALUES (?, ?, ?, ?)',
      1,
      'Finca El Recuerdo',
      'Colombia',
      'COP',
    );
    await db.runAsync(
      'INSERT OR IGNORE INTO users (id, name, role, pin_hash, farm_id) VALUES (?, ?, ?, ?, ?)',
      1,
      'Iván',
      'Propietario',
      'demo',
      1,
    );

    const animals = [
      [1, 'Luna', 'A-104', 'Vaca en producción', '60% Holstein · 40% Normando', 510, 1, 18],
      [2, 'Canela', 'A-087', 'Vaca en producción', '50% Holstein · 50% Gyr', 495, 1, 16],
      [3, 'Estrella', 'A-122', 'Vaca en producción', 'Holstein', 530, 1, 21],
      [4, 'Mora', 'A-095', 'Vaca en producción', 'Normando', 545, 1, 15],
      [5, 'Nube', 'A-131', 'Vaca en producción', 'Jersey', 430, 1, 13],
      [6, 'Paloma', 'A-076', 'Vaca en producción', 'Holstein', 520, 1, 19],
      [7, 'Mariposa', 'A-118', 'Vaca seca', '50% Holstein · 50% Normando', 535, 0, 0],
      [8, 'Lucera', 'A-043', 'Vaca en producción', 'Holstein', 515, 1, 17],
      [9, 'Almendra', 'T-208', 'Ternera', '75% Normando · 25% Holstein', 92, 0, 0],
      [10, 'Aurora', 'N-167', 'Novilla', '50% Holstein · 50% Gyr', 365, 0, 0],
    ] as const;

    for (const animal of animals) {
      await db.runAsync(
        `INSERT OR IGNORE INTO animals
        (id, farm_id, name, tag, category, breed, weight_kg, is_lactating, daily_target_liters, created_at, updated_at)
        VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        animal[0],
        animal[1],
        animal[2],
        animal[3],
        animal[4],
        animal[5],
        animal[6],
        animal[7],
        now,
        now,
      );
    }

    const events = [
      ['Vacunación de terneras', 'vacuna', '2026-12-08T08:00:00.000Z', null, '12 animales · Responsable: Carlos'],
      ['Revisión reproductiva de Lucera', 'reproducción', '2026-12-09T14:00:00.000Z', 8, 'Repitió celo · Veterinaria Ana R.'],
      ['Parto estimado de Mariposa', 'parto', '2026-12-13T07:00:00.000Z', 7, 'Preparar corral y kit de parto'],
      ['Control de peso de Almendra', 'peso', '2026-12-15T09:30:00.000Z', 9, 'Control mensual'],
    ] as const;

    for (const event of events) {
      await db.runAsync(
        `INSERT INTO calendar_events
        (farm_id, title, event_type, due_at, animal_id, description)
        VALUES (1, ?, ?, ?, ?, ?)`,
        event[0],
        event[1],
        event[2],
        event[3],
        event[4],
      );
    }
  }

  await db.withTransactionAsync(async () => {
    if (currentVersion < 2) await db.execAsync(`
      ALTER TABLE animals ADD COLUMN breed_composition TEXT;
      ALTER TABLE animals ADD COLUMN mother_name TEXT;
      ALTER TABLE animals ADD COLUMN father_name TEXT;
      ALTER TABLE animals ADD COLUMN origin_type TEXT CHECK (origin_type IN ('own', 'external'));
      ALTER TABLE animals ADD COLUMN origin_farm TEXT;
    `);
    if (currentVersion < 3) await db.execAsync(`
      ALTER TABLE animals ADD COLUMN photo_file TEXT;
    `);
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS livestock_listings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        farm_id INTEGER NOT NULL REFERENCES farms(id),
        intent TEXT NOT NULL CHECK (intent IN ('sell', 'buy')),
        category TEXT NOT NULL,
        breed TEXT,
        quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 9999),
        municipality TEXT NOT NULL,
        price_cop INTEGER CHECK (price_cop > 0),
        notes TEXT,
        created_at TEXT NOT NULL,
        closed_at TEXT
      );
      CREATE INDEX IF NOT EXISTS livestock_listings_by_farm
        ON livestock_listings(farm_id, id DESC);
      PRAGMA user_version = ${DATABASE_VERSION};
    `);
  });
}
