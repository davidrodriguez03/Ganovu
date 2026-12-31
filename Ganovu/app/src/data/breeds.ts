// Lecheras frecuentes primero. Catálogo práctico de 50 razas, no un ranking censal.
export const breeds = [
  'Holstein', 'Normando', 'Jersey', 'Pardo Suizo', 'Ayrshire', 'Gyr', 'Girolando',
  'Simental', 'Montbéliarde', 'Guernsey', 'Rojo Sueco', 'Viking Red', 'Rojo Noruego',
  'Sahiwal', 'Red Sindhi', 'Guzerat', 'Sardo Negro', 'Lucerna', 'Hartón del Valle',
  'Blanco Orejinegro (BON)', 'Romosinuano', 'Sanmartinero', 'Costeño con Cuernos',
  'Chino Santandereano', 'Casanareño', 'Caqueteño', 'Campuzano', 'Velásquez',
  'Brahman', 'Brahman Rojo', 'Nelore', 'Indubrasil', 'Tabapuã', 'Simbrah',
  'Senepol', 'Angus', 'Brangus', 'Hereford', 'Braford', 'Beefmaster', 'Bonsmara',
  'Charolais', 'Charbray', 'Blonde d’Aquitaine', 'Limousin', 'Wagyu', 'Gelbvieh',
  'Salers', 'Siboney', 'Santa Gertrudis',
] as const;

export type BreedName = (typeof breeds)[number];
export type BreedSelection = { breed: BreedName | 'Desconocida'; percent: string };

export function parseBreedPercent(value: string) {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(normalized)) return null;
  const units = Math.round(Number(normalized) * 100);
  return units >= 1 && units <= 10000 ? units : null;
}

export function formatBreedPercent(units: number) {
  return String(units / 100).replace('.', ',');
}
