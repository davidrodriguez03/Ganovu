import type { SQLiteDatabase } from 'expo-sqlite';

import type { Animal } from '@/types/domain';
import { breeds, formatBreedPercent, parseBreedPercent, type BreedSelection } from './breeds';

export const categories = ['Vaca en producción', 'Vaca seca', 'Novilla', 'Ternera', 'Ternero', 'Toro'] as const;

export type AnimalRegistration = {
  name: string;
  tag: string;
  category: (typeof categories)[number];
  composition: BreedSelection[];
  motherName: string;
  fatherName: string;
  origin: 'own' | 'external';
  originFarm: string;
};

export async function registerAnimal(db: SQLiteDatabase, farmId: number, input: AnimalRegistration) {
  const name = input.name.trim();
  const tag = input.tag.trim().toUpperCase();
  if (!name || !tag) throw new Error('Escribe el nombre y el número de arete.');
  if (!categories.includes(input.category)) throw new Error('Selecciona una categoría.');
  if (input.origin !== 'own' && input.origin !== 'external') throw new Error('Selecciona la procedencia del animal.');
  const originFarm = input.origin === 'external' ? input.originFarm.trim() : null;
  if (input.origin === 'external' && !originFarm) throw new Error('Escribe el nombre de la finca de origen.');
  const seen = new Set<string>();
  const composition = input.composition.map(({ breed, percent }) => {
    if (breed !== 'Desconocida' && !breeds.includes(breed)) throw new Error('Selecciona una raza del catálogo.');
    if (seen.has(breed)) throw new Error('Agrega cada raza una sola vez.');
    seen.add(breed);
    const units = parseBreedPercent(percent);
    if (units === null) throw new Error(`Escribe un porcentaje válido para ${breed} (de 0,01 a 100, con hasta dos decimales).`);
    return { breed, units };
  });
  if (!composition.length || composition.reduce((total, row) => total + row.units, 0) !== 10000) {
    throw new Error('Los porcentajes de raza deben sumar 100 %. Puedes agregar «Desconocida» para la parte que no sabes.');
  }
  const description = composition.map(({ breed, units }) => `${formatBreedPercent(units)} % ${breed}`).join(' · ');

  const now = new Date().toISOString();
  const male = input.category === 'Ternero' || input.category === 'Toro';
  const animal = await db.getFirstAsync<Animal>(
    `INSERT INTO animals
      (farm_id, name, tag, category, breed, sex, is_lactating, created_at, updated_at,
       breed_composition, mother_name, father_name, origin_type, origin_farm)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
     WHERE NOT EXISTS (
       SELECT 1 FROM animals WHERE farm_id = ? AND UPPER(TRIM(tag)) = ?
     )
     ON CONFLICT(farm_id, tag) DO NOTHING
     RETURNING *`,
    farmId, name, tag, input.category, description, male ? 'macho' : 'hembra',
    Number(input.category === 'Vaca en producción'), now, now,
    JSON.stringify(composition.map(({ breed, units }) => ({ breed, percent: units / 100 }))),
    input.motherName.trim() || null, input.fatherName.trim() || null, input.origin, originFarm, farmId, tag,
  );
  if (!animal) throw new Error('Este número de arete ya está registrado en la finca.');
  return animal;
}
