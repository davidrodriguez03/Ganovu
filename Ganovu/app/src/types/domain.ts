export type Animal = {
  id: number;
  farm_id: number;
  name: string;
  tag: string;
  sex: string;
  category: string;
  breed: string;
  breed_composition: string | null;
  mother_name: string | null;
  father_name: string | null;
  origin_type: 'own' | 'external' | null;
  origin_farm: string | null;
  birth_date: string | null;
  color: string | null;
  weight_kg: number | null;
  photo_file: string | null;
  status: string;
  is_lactating: number;
  daily_target_liters: number;
};

export type MilkingSession = {
  id: number;
  farm_id: number;
  shift: string;
  status: 'open' | 'closed';
  started_at: string;
  ended_at: string | null;
  performed_by: string;
  calf_milk_liters: number;
  sync_status: 'pending' | 'synced';
};

export type MilkRecord = {
  id: number;
  session_id: number;
  animal_id: number;
  animal_name: string;
  animal_tag: string;
  liters: number;
  condition: string;
  note: string | null;
  colostrum_liters: number;
  placenta_status: string | null;
};

export type CalendarEvent = {
  id: number;
  title: string;
  event_type: string;
  due_at: string;
  animal_id: number | null;
  status: string;
  description: string | null;
};

export type SaveMilkRecordInput = {
  animalId: number;
  liters: number;
  condition: string;
  note?: string;
  colostrumLiters?: number;
  placentaStatus?: string;
};
