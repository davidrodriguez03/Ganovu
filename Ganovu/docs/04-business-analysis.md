# Revisión de negocio y Product Backlog

15 de diciembre de 2026 · Descubrimiento · Borrador para el Product Owner

Fuentes revisadas: [AGENTS.md](../AGENTS.md), [documento para socios, pp. 1–22](Ganovu_documento_para_socios.pdf), [Product Backlog v0.1](01-product-backlog.md), [registro de decisiones](02-decisions.md) y [registro de sprints](03-sprint-log.md). Las referencias de página remiten al PDF. Los criterios de esta revisión son propuestas de refinamiento.

## Contexto e hipótesis

Ganovu busca reemplazar registros dispersos de la operación lechera colombiana con captura móvil en campo y resultados confiables para el propietario. El trabajador registra el dato en origen, el administrador coordina y corrige, el propietario controla permisos y resultados, y el veterinario colabora dentro de un alcance clínico por definir. La franja de 5 a 300+ animales expresa la visión de mercado. El segmento, los dispositivos y la finca del piloto requieren confirmación.

El ciclo de mayor valor para validar primero es identificar el animal, registrar el ordeño con conectividad intermitente, clasificar la leche y entregar un cierre reconciliable. La hipótesis comercial requiere evidencia separada de adopción, disposición a pagar y costo de operar el servicio. Propuesta de descubrimiento: observar el ordeño actual, medir tiempo y correcciones frente al cuaderno, probar UX-01 con trabajadores y entrevistar a compradores sobre alternativas, presupuesto y soporte. Medir la proporción de turnos registrados de principio a fin, tiempo de captura y cierre, discrepancias de litros y uso semanal. Acordar muestra, metas y duración con el Product Owner antes del piloto.

## Contradicciones y vacíos

| Hallazgo | Consecuencia para el backlog | Decisión |
|---|---|---|
| El PDF llama «acuerdos alcanzados» a la visión de p. 3. AGENTS.md identifica la documentación como borrador y el registro carece de ratificaciones. | Confirmar qué acuerdos de visión siguen vigentes y quién aprueba reglas, prioridades y cambios. | PO-01 |
| El prototipo del PDF incluye acceso, inicio, animales, ordeño, calendario y navegación (p. 22). UX-01 solo verifica el ordeño. La primera versión del PDF agrupa módulos que el backlog divide entre MVP 1 y 2 (pp. 20 y 22). | Proponer un prototipo de ordeño y dos incrementos de piloto, con alcance mínimo y condiciones de salida explícitos. | PO-02 |
| Arete obligatorio y único frente a alta de cría con nombre o arete y un mes para completar (pp. 8–9). | ANI-01, ANI-02 y REP-03 necesitan una regla compartida de identidad, vigencia, reemplazos, duplicados offline y vencimiento del plazo. | PO-05 |
| El PDF pide reporte de síntomas desde el inicio y permite diagnóstico, cambios y cierre a distintos perfiles (pp. 13–14). SAL-02 y SAL-03 llegan en MVP 2, VET-03 en MVP 3 y SAL-01 necesita un responsable autorizado en MVP 1. | Precisar alcance inicial de reporte y retiro, quién opera y quién valida, facultades del trabajador al cerrar un caso y canal de colaboración veterinaria para el piloto. | PO-02, PO-06 |
| La resta de categorías de leche (p. 11) admite ambigüedad cuando coincide un retiro con calostro o leche destinada a terneros (p. 14). | ORD-03 y SAL-01 requieren clasificación mutuamente excluyente, manejo de períodos superpuestos, retiro de vigencia incierta y corrección recibida tras el cierre. Definir respuesta cuando la información local esté desactualizada. | PO-06, PO-07 |
| ACC-04 y ORD-02 del MVP 1 necesitan avisos. TAR-02 aparece en MVP 2. El PDF pide avisar cada corrección, entregar el resumen y mantener pendiente una solicitud sin respuesta (pp. 5, 10 y 16). | Proponer avisos operativos mínimos en el incremento que genera los eventos. Acordar destinatarios, tiempos, deduplicación y efecto del vencimiento. | PO-07 |
| El PDF prevé transferir el historial completo y cursar invitación al receptor sin cuenta (p. 9). ANI-03 excluye información privada de la finca, pero el límite de datos y el orden aceptación/salida quedan abiertos. | Definir contenido transferible, custodia, trazabilidad, colisión de aretes, cancelación y recepción parcial. | PO-09 |
| El PDF describe precio mensual por finca como opción (p. 20). La propuesta del backlog deja abierto el tramo 101–300 y superpone el extremo 300 con «300+». El plan gratuito promete exportación y acceso esencial, sin historias de transición ni salida. | Validar unidad de cobro, límites inclusivos, costo de soporte, niveles y continuidad de registros, datos y alertas al vencer o bajar de plan. | PO-10 |

## Dependencias para ordenar el refinamiento

| Secuencia propuesta | Condición que permite avanzar |
|---|---|
| UX-01 → alcance y condiciones del piloto | Evidencia de búsqueda, captura, corrección, cierre y comprensión del estado pendiente usando datos ficticios. |
| ACC-01/02/03 → AUD-01, SYNC-01/02 y flujos de finca | Matriz de permisos por rol, acción y finca. Identidad y membresía asociadas al evento, con reglas para dispositivo compartido y revocación. |
| ANI-01 y definición de grupo productivo → ORD-01/02 → ORD-04/05 | Animal identificable, padrón inicial, turno operativo, reglas de faltantes y cierre. Correcciones conservan versiones y actualizan el resumen. |
| SAL-01 + SYNC-02 → ORD-03 → ORD-02/05 y FIN-01 | Alcance y vigencia del retiro acordados. El cierre refleja los litros clasificados y la incertidumbre. Definir si finanzas consume ese resultado y cómo concilia entrega y venta. |
| ACC-04 + AUD-01 + avisos mínimos → aprobación verificable | Un cambio pendiente puede revisarse y auditarse. Resolver cambios sobre un dato que se modificó mientras la solicitud estaba abierta. |
| INV-01/02 y TAR-01/02 → automatizaciones de REP-02/03 y SAL-03 | Consumos y tareas vinculados al evento de origen, con reintentos sin duplicación y corrección trazable si un efecto falla. REP-03 depende también del alta de cría y de las reglas de ANI-02. |
| Matriz clínica → SAL-02/03 y VET-03. Consentimiento → VET-01/02 y VET-04 | Acceso temporal explícito, limitado y revocable. La publicación de un perfil y la mensajería tienen permisos independientes. |
| Exportación, continuidad operativa y modelo comercial → SUB-01. Permisos, política de datos y evaluación de respuestas → IA-01/02/03 | Criterios de salida y degradación del servicio. En IA, acceso solo a datos autorizados, política de historial y derivación clínica verificable antes de habilitar consultas. |

## Requisitos funcionales propuestos

| Alcance candidato | Refinamiento y condición verificable |
|---|---|
| MVP 0, UX-01 | Simular búsqueda por nombre/arete, vaca duplicada, corrección, faltante, cierre y estado sin señal. Registrar errores, ayuda requerida y tiempo frente al proceso habitual. Confirmar si se incluyen navegación y calendario. |
| MVP 1, antes de ORD-01/02 | Definir padrón y grupo productivo inicial, altas/bajas manuales o carga asistida según volumen, cambios de grupo durante el turno y responsabilidad de validar los animales cargados. Verificar reconciliación de animales esperados, registrados y ausentes con motivo. Considerar una carga inicial acotada si DAT-01 sigue en MVP 3. |
| MVP 1, ACC/AUD/SYNC | Incorporar recuperación de cuenta, cambio de dispositivo, revocación y tratamiento de registros pendientes. Establecer restauración como nueva revisión auditada cuando corresponda. Probar que una edición obsoleta no aplica sobre otra versión sin revisión. |
| MVP 1, ORD/SAL | Diferenciar cierre del turno de clasificación sanitaria confirmada. Probar cruces de medianoche, corrección de turnos cerrados, dos equipos offline y retiro recibido tarde. Acordar estados rápidos, observación obligatoria, precisión de litros, cálculo de recordatorios y entrega del resumen. Definir manejo mínimo de calostro y placentas si REP-03 permanece en MVP 2. |
| MVP 1–2, avisos y panel | Trazar recordatorio de turno, nueva aprobación y resumen a sus historias de origen. Refinar comparativos y vacas en ordeño (p. 6) con ORD-05, y los indicadores de celo, tareas e inventario al habilitar cada módulo. Verificar permisos, datos incompletos y actualización tras sincronización. |
| MVP 2, salud/reproducción/inventario/tareas | Incorporar estados de diagnóstico y recuperación, administración de dosis y cambios de tratamiento, seguimiento reproductivo y parámetros validados por responsables, lote y unidades cuando apliquen, vencimiento y discrepancias de existencias, y criterios de asignación múltiple y evidencia de tarea (pp. 12–16). |
| MVP 3 o comercial, según validación | Precisar compra y procedencia animal, receptor sin cuenta y transferencia (p. 9), reportes consolidados, historial de compradores, comparación entre fincas (p. 18), y exportación de datos propios, onboarding, transición de plan y soporte. Conservar directorio, chat, IA y comunidad como hipótesis posteriores sujetas a validación. |

## Requisitos no funcionales propuestos

| Requisito | Evidencia prevista |
|---|---|
| Aislamiento, privacidad y seguridad de acceso | Matriz de pruebas negativas entre fincas y roles para app, API, exportaciones y datos en dispositivo. Cifrado, protección del almacenamiento local y límites de sesión/PIN. Acordar acceso a caché y acciones pendientes con permisos vencidos. Validar retención, exportación y eliminación con asesoría. |
| Integridad y seguridad sanitaria | Cero pérdidas silenciosas y cero duplicados en los escenarios de aceptación. Ningún retiro activo de la matriz de pruebas puede quedar como vendible. Comprobar que la incertidumbre queda visible, el total de litros se reconcilia y las correcciones generan una nueva revisión. Validación de reglas por el responsable clínico. |
| Rendimiento, escala y accesibilidad | Definir equipos, sistemas operativos y volumen representativo de animales, trabajadores y eventos. Medir percentil 95 de búsqueda y guardado local, tiempo de convergencia tras recuperar señal y tiempo de cierre. Probar texto ampliado, contraste y navegación con trabajadores. Acordar umbrales después de medir el flujo en campo. |
| Operación y recuperación | Definir horario y cobertura de soporte, objetivo de disponibilidad, pérdida máxima recuperable (RPO) y tiempo de restauración (RTO). Demostrar restauración y reconciliación. Medir errores y antigüedad de pendientes sin exponer datos sensibles en diagnósticos. |
| Mantenibilidad | Proponer reglas documentadas y versionadas, pruebas de permisos e invariantes de ordeño/sincronización, migración con datos de prueba y procedimiento de reversión. Evaluar alternativas técnicas después de aprobar criterios de operación offline y escala. |

## Entrada a planificación

Propuesta de orden para el refinamiento: aprobar alcance y responsables del prototipo, resolver las reglas críticas de identidad, acceso, retiro y cierre, preparar un escenario de demostración de punta a punta y estimar solo las historias que cumplan la Definition of Ready del backlog. La validación de usuarios, las pruebas en campo y la autorización explícita para desarrollar siguen pendientes. Las preguntas individuales y su estado están en el [registro de decisiones](02-decisions.md).

## Evidencia del prototipo Expo

Consultar el [inventario y las propuestas para revisión](05-prototipo-y-brechas.md), con el mercado local, la composición racial y el chat como candidatos a validar.
