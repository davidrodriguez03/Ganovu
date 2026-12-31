import type { SQLiteDatabase } from 'expo-sqlite';

import { categories } from './animal-registration';

export type ListingIntent = 'sell' | 'buy';
export type LivestockListing = {
  id: number;
  intent: ListingIntent;
  category: (typeof categories)[number];
  breed: string | null;
  quantity: number;
  municipality: string;
  price_cop: number | null;
  notes: string | null;
  created_at: string;
  closed_at: string | null;
};

export type ListingDraft = {
  intent: ListingIntent;
  category: LivestockListing['category'] | null;
  breed: string;
  quantity: string;
  municipality: string;
  price: string;
  notes: string;
};

export function getLivestockListings(db: SQLiteDatabase, farmId: number) {
  return db.getAllAsync<LivestockListing>(
    'SELECT * FROM livestock_listings WHERE farm_id = ? ORDER BY id DESC',
    farmId,
  );
}

export async function createLivestockListing(db: SQLiteDatabase, farmId: number, draft: ListingDraft) {
  const { intent, category } = draft;
  if (intent !== 'sell' && intent !== 'buy') throw new Error('Elige si quieres comprar o vender ganado.');
  if (!category || !categories.includes(category)) throw new Error('Selecciona una categoría de ganado.');
  const quantity = draft.quantity.trim();
  if (!/^\d{1,4}$/.test(quantity) || Number(quantity) < 1) {
    throw new Error('Escribe una cantidad de animales entre 1 y 9.999.');
  }
  const municipality = draft.municipality.trim();
  if (!municipality || municipality.length > 100) throw new Error('Escribe el municipio del anuncio.');

  const price = draft.price.trim();
  const validPrice = /^\d{1,12}$|^\d{1,3}(\.\d{3}){1,3}$/.test(price);
  const priceCop = price ? Number(price.replace(/\./g, '')) : null;
  if (priceCop !== null && (!validPrice || priceCop <= 0)) {
    throw new Error('Escribe el precio por animal en pesos, sin decimales.');
  }

  const listing = await db.getFirstAsync<LivestockListing>(
    `INSERT INTO livestock_listings
      (farm_id, intent, category, breed, quantity, municipality, price_cop, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    farmId, intent, category, draft.breed.trim() || null, Number(quantity),
    municipality, priceCop, draft.notes.trim() || null, new Date().toISOString(),
  );
  if (!listing) throw new Error('No se pudo guardar el anuncio.');
  return listing;
}

export async function setLivestockListingClosed(db: SQLiteDatabase, farmId: number, id: number, closed: boolean) {
  const listing = await db.getFirstAsync<LivestockListing>(
    'UPDATE livestock_listings SET closed_at = ? WHERE farm_id = ? AND id = ? RETURNING *',
    closed ? new Date().toISOString() : null, farmId, id,
  );
  if (!listing) throw new Error('No se encontró el anuncio.');
  return listing;
}
