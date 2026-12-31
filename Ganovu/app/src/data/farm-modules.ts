type FarmModule = {
  id: string;
  title: string;
  description: string;
};

export const farmModules: readonly FarmModule[] = [
  {
    id: 'inventario',
    title: 'Inventario',
    description: 'Alimentos, medicamentos y otros insumos',
  },
  {
    id: 'tareas',
    title: 'Tareas del personal',
    description: 'Actividades y responsables',
  },
  {
    id: 'finanzas',
    title: 'Finanzas',
    description: 'Ingresos, gastos y rentabilidad',
  },
  {
    id: 'salud',
    title: 'Salud y tratamientos',
    description: 'Historial médico, vacunas y tratamientos',
  },
  {
    id: 'reproduccion',
    title: 'Reproducción',
    description: 'Celos, servicios, preñeces y partos',
  },
];
