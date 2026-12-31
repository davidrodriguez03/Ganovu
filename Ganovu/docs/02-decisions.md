# Registro de decisiones

## Decisiones aprobadas

### PO-02 · Alcance del MVP 0 y del piloto de ordeño

Aprobada por el Product Owner el 15 de diciembre de 2026 en la conversación de revisión de decisiones («para la primera la a y para la segunda b»).

- **MVP 0, opción A.** Prototipo del flujo de ordeño con datos ficticios. Abrir turno, buscar por nombre o arete, registrar y corregir litros, justificar faltantes y confirmar el cierre. Simular pérdida de señal y mostrar el estado pendiente de sincronización. La navegación general y el calendario quedan fuera de este prototipo. Historia vinculada: UX-01.
- **MVP 1, opción B.** Piloto de ordeño en una finca con padrón básico, registro y cierre offline, resumen de producción, permisos por finca, auditoría de correcciones, conflictos visibles y retiro sanitario básico registrado por un responsable autorizado. El cierre muestra litros por categoría y casos pendientes de revisión. El seguimiento de casos clínicos y el acceso veterinario temporal quedan fuera del piloto de ordeño. Historias vinculadas: ACC-01/02/03, ANI-01, ORD-01 a ORD-05, SYNC-01/02, AUD-01 y SAL-01.
- **Condiciones pendientes.** PO-03 define finca, condiciones y métricas del piloto. PO-04, PO-05, PO-06 y PO-07 precisan acceso, identidad, retiro y cierre. Aprobar el alcance no implica aprobar criterios de cada historia, estimaciones ni iniciar el desarrollo.

Los acuerdos de visión descritos en la p. 3 del documento para socios quedan como antecedentes por ratificar en PO-01.

## Decisiones pendientes de aprobación

15 de diciembre de 2026 · Todas las filas están pendientes. El orden sugiere cuándo resolverlas. Los IDs permiten registrar respuestas y vincularlas con las historias afectadas.

| ID | Resolver antes de | Pregunta para el Product Owner | Propuesta de partida |
|---|---|---|---|
| PO-01 | Cerrar descubrimiento | ¿Quién tiene autoridad de Product Owner y qué acuerdos de visión de la p. 3 ratifica? ¿Qué temas requieren acuerdo de socios? | Registrar el alcance de cada aprobación con fecha, responsable y evidencia. |
| PO-03 | Preparar el piloto | ¿Qué finca, segmento, turnos, teléfonos y usuarios participan? ¿Qué resultados, presupuesto, capacitación y soporte habilitan pasar a la siguiente etapa? | Medir contra el cuaderno y acordar metas con los usuarios y el propietario de la finca piloto. |
| PO-04 | Refinar ACC y SYNC | ¿Qué se puede ver o editar por rol sin señal? ¿Cómo se manejan primer acceso, PIN, dispositivos compartidos o perdidos, revocación y cambios pendientes? | Acotar las operaciones offline y documentar la matriz por rol y finca, incluidos los escenarios de revocación. |
| PO-05 | Refinar ANI-01 y REP-03 | ¿La cría puede darse de alta sin arete? ¿Cuándo vence la excepción y cómo se corrigen, sustituyen o reutilizan aretes? | Evaluar un ID interno estable y una excepción explícita para recién nacidos. |
| PO-06 | Refinar SAL-01 y ORD-03 | ¿Quién autoriza, corrige y cierra retiros o casos? ¿Cómo se decide la clasificación ante solapamientos, datos desactualizados y correcciones tras el cierre? ¿Quién valida los parámetros clínicos y reproductivos? | Validación con el responsable clínico y bloqueo de clasificación vendible cuando el estado sanitario sea incierto. |
| PO-07 | Refinar ORD, AUD y ACC-04 | ¿Qué define un turno, un día operativo y sus límites de corrección? ¿Quién reabre un turno, qué cambios requieren aprobación y qué avisos se entregan? | Acordar zona horaria por finca, reglas de revisión y avisos mínimos del piloto antes de comprometer criterios. |
| PO-08 | Usar datos reales y evaluar tecnología | ¿Qué obligaciones de privacidad, retención, seguridad y recuperación debe cubrir el piloto? ¿Qué presupuesto, propiedad del código, modelo de equipo y criterios de escala condicionan la elección técnica? | Revisar privacidad con asesoría. Comparar opciones después de autorizar y medir una prueba offline con datos ficticios. |
| PO-09 | Refinar transferencias y colaboración | ¿Qué historial se entrega al receptor y qué permanece bajo custodia de la finca original? ¿Cómo se conceden y revocan los permisos temporales del veterinario? | Acordar alcance por tipo de dato y tratar publicación de perfil y acceso clínico como autorizaciones independientes. |
| PO-10 | Comprometer la oferta comercial | ¿Cómo se cobra, qué límites y tramos se ofrecen, qué datos se pueden recuperar y qué funciones continúan al vencer o bajar de plan? | Validar alternativas, disposición a pagar, costos de operación, soporte y transición. |
| PO-11 | Priorizar capacidades posteriores | ¿Qué evidencia habilita alimentación avanzada, finanzas, directorio, WhatsApp, IA y comunidad? ¿Qué política de datos y revisión se exigirá para IA? | Priorizar según uso observado, valor para la finca, costos y capacidad operativa. |

Al aprobar una decisión, registrar ID, fecha, responsable, resolución, alcance, evidencia e historias afectadas. La [revisión de negocio](04-business-analysis.md) conserva el contexto y las alternativas.

## Decisión técnica de integración

31 de diciembre de 2026. Se incorpora Expo con SQLite para evaluar el prototipo compartido. El chat de prueba usa una guía local y un adaptador opcional de OpenAI. La selección de arquitectura de producción y las condiciones de IA para clientes siguen en PO-08 y PO-11.
