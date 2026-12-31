# Qué falta desarrollar en la app Ganovu

Revisión del código de la rama de integración, base `63c8a5a`. Cada fila identifica lo que existe y el cambio que permitiría cerrar la brecha. Los criterios son propuestas para revisión de socios.

## Pantallas y botones incompletos

| Dónde se ve | Qué hace hoy | Qué falta construir |
|---|---|---|
| Mi finca → Inventario | Abre la pantalla genérica «Módulo pendiente de desarrollo». | Catálogo de insumos, entradas y consumos, existencias y vencimientos. Comprobar que un consumo descuenta una sola vez y que un trabajador no ve costos. INV-01/02/03. |
| Mi finca → Tareas del personal | Abre la misma pantalla genérica. | Crear, asignar, completar y reprogramar tareas. Mostrar las pendientes por responsable y fecha en el calendario. TAR-01/02. |
| Mi finca → Finanzas | Abre la pantalla genérica. | Registrar ingresos y gastos con permisos, y calcular resultados por periodo y finca. FIN-01. |
| Mi finca → Salud y tratamientos | Abre la pantalla genérica. El ordeño sí registra un estado rápido del animal. | Empezar por retiro sanitario autorizado con vigencia e historial. Después, registrar casos, vacunas, tratamientos y seguimiento. SAL-01 a SAL-05. |
| Mi finca → Reproducción | Abre la pantalla genérica. El ordeño sí puede capturar calostro y placenta. | Crear historial de celos, servicios, preñez y partos. Vincular la cría con la madre y generar seguimientos. REP-01/02/03. |
| Más → Veterinarios | La tarjeta es pulsable visualmente, pero carece de acción. | Conectar con un directorio, citas y permisos clínicos temporales según lo que aprueben los socios. VET-01/02/03. |
| Más → Configuración de la finca | La tarjeta también carece de acción. | Crear pantallas de ajustes para turnos, grupos, usuarios, permisos y alertas. Acordar qué roles pueden guardar cada cambio. ACC-02/03, PO-04 y PO-07. |
| Calendario | Lista eventos pendientes precargados. El encabezado dice «Diciembre de 2026» y todas las fichas muestran «DIC». | Derivar mes y fecha del evento, mostrar el estado vacío y permitir crear, editar y completar eventos. Verificar un cambio de mes y la persistencia al reabrir la app. TAR-01/02. |

La [ruta de módulos de finca](../app/src/app/(tabs)/(finca)/mi-finca/%5Bmodulo%5D.tsx), el [catálogo de módulos](../app/src/data/farm-modules.ts), la [pantalla Más](../app/src/app/(tabs)/more.tsx) y el [calendario](../app/src/app/(tabs)/calendar.tsx) muestran estos puntos.

## Flujos que ya guardan datos y necesitan completarse

| Flujo | Evidencia y siguiente trabajo |
|---|---|
| Ordeño e historial | Registra y corrige litros durante el turno, y guarda el cierre en SQLite. Inicio, Mi finca y la ficha usan los registros del turno abierto. Construir consulta de turnos cerrados y totales por fecha y animal. Al cerrar y volver a abrir la app, el turno debe seguir consultable. ORD-04/05. |
| Litros vendibles | El resumen calcula la cifra restando descarte, calostro y leche para terneros; un valor negativo se muestra como cero. El campo de terneros no valida que la cantidad esté dentro del saldo disponible. Persistir y validar categorías excluyentes al cerrar, impedir el doble descuento y manejar retiros activos o inciertos según PO-06/07. ORD-03 y SAL-01. |
| Integridad del turno | La apertura depende del turno en memoria y la lista de vacas esperadas se calcula con el padrón actual. Las operaciones escriben el dato, la auditoría y la cola en pasos separados. Probar concurrencia, fallo parcial y un cambio de padrón durante un turno. Garantizar un turno abierto por finca y una regla explícita para el padrón esperado. ORD-01/02 y AUD-01. |
| Acceso y sincronización | Cualquier PIN de cuatro cifras abre la sesión de demostración. El proveedor consulta la finca 1, atribuye el ordeño a «Carlos M.» y activa el modo offline con un interruptor. La cola solo recibe registros de ordeño en modo simulado y carece de envío y confirmación remotos. Implementar identidad, permisos y sincronización real con borrado o confirmación de pendientes tras recibir respuesta del servidor. Probar dos equipos offline, reintentos y aislamiento entre fincas. ACC-01/02/03, SYNC-01/02 y AUD-01. |
| Ficha animal | Permite alta y cambios de peso o foto. Extender a cambios de identificación, categoría y estado productivo, historial de pesos y baja por causa. Acordar primero reglas para aretes de crías, bajas y transferencias. ANI-01/02/03 y PO-05. |
| Mercado | Crea, filtra, cierra y reabre anuncios en SQLite. Faltan publicación visible para terceros, contacto con consentimiento y moderación. Confirmar primero si el mercado entra al piloto. |
| Asistente | La guía local funciona en el navegador. El adaptador al modelo está preparado para configuración local. Antes de ofrecerlo a clientes, validar llamadas reales y respuestas, añadir autenticación, cuotas, fuentes aprobadas e historial por cuenta. El acceso a registros de finca requiere autorización por membresía. IA-01/02/03. |

Referencias de implementación: [proveedor de datos](../app/src/context/ganovu-context.tsx), [esquema SQLite](../app/src/data/database.ts), [cierre de ordeño](../app/src/app/milking/summary.tsx), [mercado local](../app/src/data/livestock-market.ts) y [asistente](../app/src/data/assistant.ts).

## Orden de trabajo para acordar

1. **Completar el flujo de ordeño.** Empezar por el historial de turnos cerrados y validar el cierre con datos ficticios. Resolver las reglas sanitarias con el responsable de la finca antes de usar la cifra de leche vendible en el piloto.
2. **Preparar el piloto con personas y dispositivos reales.** Resolver permisos, aislamiento y sincronización con dos equipos. Comprobar que el historial conserva el autor real y que los reintentos no duplican datos.
3. **Desarrollar módulos de finca completos.** Priorizar salud y retiro, y después coordinar tareas, calendario, reproducción e inventario por sus dependencias. Revisar con los socios cuándo avanzar en finanzas, mercado y veterinarios.
4. **Validar el asistente con preguntas representativas.** Medir si resuelve dudas de uso y deriva las consultas clínicas. Ampliar su acceso solo con permisos y criterios de privacidad acordados.

La revisión se hizo leyendo rutas, acciones y persistencia. Los escenarios de aceptación descritos quedan como pruebas a ejecutar al desarrollar cada capacidad.
