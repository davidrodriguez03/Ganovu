# Ganovu móvil

Primera base funcional de Ganovu para iPhone y Android, construida con Expo,
React Native, TypeScript y SQLite.

## Funciones disponibles

- Acceso rápido con PIN de cuatro cifras.
- Panel principal de la finca.
- Estado de sincronización y simulación de trabajo sin conexión.
- Listado, búsqueda y ficha individual de animales.
- Inicio de ordeño de mañana o tarde.
- Registro de litros por vaca con botones `+1` y `-1`.
- Estados: normal, enferma, recién parida, seca, ausente y otro.
- Registro de calostro y estado de la placenta.
- Control de animales registrados y pendientes.
- Resumen y cierre obligatorio del ordeño.
- Calendario de vacunas, reproducción, partos y controles de peso.
- Base local con historial de cambios y cola de sincronización.

## Ejecutar la aplicación

Instalar las dependencias:

```powershell
pnpm install
```

Iniciar Expo:

```powershell
pnpm start
```

Después se puede abrir con Expo Go en un teléfono o con un emulador de Android.
Para probar en un iPhone físico, la cuenta usada en Expo CLI y Expo Go debe ser
la misma.

En esta versión piloto se puede ingresar con cualquier PIN de cuatro números.

## Estructura principal

- `src/app`: pantallas y navegación.
- `src/context`: estado general y operaciones de la aplicación.
- `src/data`: esquema SQLite, migraciones y datos de demostración.
- `src/components`: componentes visuales compartidos.
- `src/types`: tipos de animales, ordeños y calendario.

## Verificaciones realizadas

- TypeScript sin errores.
- ESLint sin advertencias.
- Expo Doctor: 20 de 20 comprobaciones aprobadas.
- Exportación de prueba para Android completada.

## Próximos módulos

1. Alta y edición de animales.
2. Reproducción y partos.
3. Salud, tratamientos y retiro de leche.
4. Inventarios.
5. Sincronización con servidor y permisos multiusuario.
