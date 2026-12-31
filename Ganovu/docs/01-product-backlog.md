# Ganovu — Análisis de negocio y Product Backlog
Versión 0.1 | Borrador para aprobación de socios | 14 diciembre 2026

Revisión del 15 de diciembre de 2026: consultar [hallazgos, dependencias y requisitos candidatos](04-business-analysis.md) y [decisiones pendientes del Product Owner](02-decisions.md). Los IDs, criterios y prioridades de la tabla conservan su estado de propuesta.

## Negocio
Problema: registros dispersos en cuadernos y Excel, decisiones tardías y poca trazabilidad. Cliente inicial: fincas lecheras colombianas de 5 a 300+ animales. Comprador: propietario; usuarios: administrador, trabajador y veterinario. Valor: registrar una vez, incluso sin señal, y obtener información confiable. Hipótesis: ahorrar tiempo y evitar errores genera disposición a pagar. Validar mediante entrevistas, observación de ordeños, comparación con cuaderno y prueba de precios. Competencia y costos aún no investigados.

## Alcance incremental

- MVP 0, alcance aprobado en PO-02: prototipo del flujo de ordeño con datos ficticios, incluida la simulación de pérdida de señal y del estado pendiente de sincronización.
- MVP 1, alcance aprobado en PO-02: piloto en una finca con padrón básico, registro y cierre offline, resumen, permisos, auditoría de correcciones, conflictos visibles y retiro sanitario básico. Las reglas de operación siguen pendientes.
- MVP 2: completar piloto operativo con reproducción, salud, inventario y tareas.
- MVP 3: operación avanzada, finanzas, alimentación, Excel, directorio y citas veterinarias.
- MVP 4: comercialización, suscripciones, mensajería y asistente IA. Preparar arquitectura de permisos y cuotas desde el inicio; no construir todo anticipadamente.

## Historias de usuario
Todas están propuestas, no comprometidas. P0 imprescindible en su MVP; P1 importante; P2 mejora. Formato: ID | MVP | prioridad | origen (D: documento, N: nueva propuesta) | historia | criterio verificable. Los criterios son iniciales; refinar antes de cada sprint.

| ID | MVP | Prioridad | Origen | Como... quiero... para... | Criterio de aceptación |
|---|---|---|---|---|---|
| UX-01 | 0 | P0 | D p.22 | trabajador, navegar un prototipo para registrar un ordeño | Completa flujo simulado sin ayuda; se registran tiempos y dificultades. |
| ACC-01 | 1 | P0 | D p.6 | usuario, registrarme con correo o teléfono para acceder | Identidad verificada; PIN de cuatro cifras desbloquea sesión local con límite de intentos. |
| ACC-02 | 1 | P0 | D p.5-6 | propietario, crear fincas e invitar usuarios para delegar | Cada finca tiene miembros y datos separados; invitación aceptada activa rol. |
| ACC-03 | 1 | P0 | D p.5 | propietario, restringir permisos para proteger información | Trabajador no puede consultar costos ni mediante API; acceso entre fincas denegado. |
| ACC-04 | 1 | P0 | D p.5 | administrador, solicitar cambios sensibles para obtener aprobación | Dato no cambia hasta aprobación; rechazo y ausencia de respuesta conservan original. |
| SYNC-01 | 1 | P0 | D p.6,19 | trabajador, registrar sin señal para continuar trabajando | Registro persiste tras reinicio; estado pendiente visible; reconexión sincroniza sin duplicados. |
| SYNC-02 | 1 | P0 | D p.19 | administrador, resolver conflictos para evitar pérdida | Ediciones concurrentes conservan ambas versiones y no sobrescriben silenciosamente. |
| AUD-01 | 1 | P0 | D p.5,19 | propietario, revisar cambios para conocer responsables | Historial conserva autor, fecha, valores anteriores y decisión; trabajador corrige solo el mismo día. |
| ANI-01 | 1 | P0 | D p.8 | administrador, registrar y buscar animales para identificarlos | Arete único por finca; búsqueda por nombre o arete; ficha con estado, raza, peso y foto. |
| ANI-02 | 2 | P1 | D p.8-9 | administrador, gestionar etapas y genealogía para seguir el crecimiento | Reglas configurables; cría calcula composición racial incluyendo padre desconocido y donantes genéticos. |
| ANI-03 | 3 | P1 | D p.9 | propietario, transferir animales para conservar historial | Receptor acepta; salida confirmada bloquea edición original; historial animal transferido sin datos privados ajenos. |
| ORD-01 | 1 | P0 | D p.10 | trabajador, iniciar turno y registrar litros en orden de llegada para ahorrar tiempo | Hora automática; decimales y botones +/-1; una vaca por turno; edición en vez de duplicado. |
| ORD-02 | 1 | P0 | D p.10 | trabajador, cerrar ordeño para entregar un resultado completo | Faltantes requieren motivo; resumen confirmado; recordatorio según tiempo configurado. |
| ORD-03 | 1 | P0 | D p.11,14 | propietario, separar leche no vendible para proteger la venta | Total menos terneros, calostro y descarte sin doble descuento; retiro activo impide venta. |
| ORD-04 | 1 | P0 | D p.11 | trabajador, corregir litros para solucionar errores | Advertencia, historial, límite diario y recálculo de resumen. |
| ORD-05 | 1 | P0 | D p.6,11 | propietario, consultar producción para detectar cambios | Totales por día y animal coinciden con registros; periodos adicionales refinables. |
| SAL-01 | 1 | P0 | D p.13-14 | responsable autorizado, registrar retiro para proteger el ordeño | Inicio y fin validados; retiro desconocido o conflicto bloquea clasificación vendible hasta revisión. |
| SAL-02 | 2 | P0 | D p.13 | trabajador, reportar síntomas para solicitar revisión | Caso con observaciones, autor y alerta; diagnóstico reservado a rol autorizado según reglas clínicas. |
| SAL-03 | 2 | P0 | D p.13-14 | veterinario autorizado, registrar tratamiento para seguir dosis | Medicamento, dosis, vía, frecuencia, retiro y responsable; historial y tareas vinculados. |
| SAL-04 | 2 | P1 | D p.13-14 | administrador, registrar mastitis, vacunas, adjuntos y fallecimientos para mantener historial | Vacunación por grupo admite exclusiones; pruebas y documentos asociados; cierre conserva episodio. |
| SAL-05 | 2 | P1 | D p.14 | administrador, recibir alertas de caída de leche para revisar animales | Umbral configurable; alerta no equivale a diagnóstico. |
| REP-01 | 2 | P0 | D p.12 | trabajador, registrar celo para programar seguimiento | Fecha, hora, intensidad y síntomas; ventana según configuración validada. |
| REP-02 | 2 | P0 | D p.12 | responsable, registrar servicio y preñez para controlar reproducción | Método, semen si aplica, palpación y fechas; consumo de pajilla y alertas sin duplicados. |
| REP-03 | 2 | P0 | D p.11-12 | responsable, registrar parto o aborto para actualizar historial | Cría vinculada al parto; alertas por aborto y placenta; fechas y estados actualizados. |
| INV-01 | 2 | P0 | D p.15 | administrador, registrar insumos y movimientos para controlar existencias | Unidades, cantidades, costo restringido y vencimiento; ajustes auditados. |
| INV-02 | 2 | P0 | D p.14-15 | trabajador, registrar consumo para descontar existencias | Movimiento único por evento; sin acceso a costos; conflicto de saldo visible. |
| INV-03 | 2 | P1 | D p.15 | administrador, recibir alertas y trasladar insumos para evitar faltantes | Mínimo configurable; aviso 15 días antes de vencimiento; traslado requiere aceptación. |
| TAR-01 | 2 | P0 | D p.16 | administrador, asignar tareas para coordinar personal | Responsable, fecha, prioridad, repetición y confirmación; calendario reúne eventos. |
| TAR-02 | 2 | P0 | D p.16 | usuario, recibir alertas pertinentes para actuar a tiempo | Notificación interna según rol; dosis atrasadas y aprobaciones visibles. |
| ALI-01 | 3 | P1 | D p.15 | administrador, definir raciones y consumos para comparar alimentación y producción | Fórmula por grupo, cantidad prevista y real; costos restringidos. |
| FIN-01 | 3 | P1 | D p.18 | propietario, registrar ventas y gastos para calcular margen | Cantidad, precio, comprador, comprobante y pago; informes reproducibles por periodo y finca. |
| DAT-01 | 3 | P1 | D p.19 | administrador, importar Excel para migrar datos | Vista previa de errores y duplicados; confirmar antes de escribir. |
| VET-01 | 3 | P1 | N | veterinario, publicar perfil para ofrecer servicios | Nombre, especialidad, zona y teléfono opcional con consentimiento; sin datos de fincas. |
| VET-02 | 3 | P1 | N | ganadero, buscar profesionales para contactarlos | Filtros por zona y servicio; perfil visible solo si publicado; verificación diferenciada. |
| VET-03 | 3 | P1 | D p.17 | propietario, autorizar acceso clínico por cita para colaborar | Aceptación y permiso limitado desde un día antes hasta un día después; revocable; sin finanzas ni producción total. |
| VET-04 | 4 | P1 | N | usuario, enviar mensajes para coordinar atención | Solo participantes acceden; bloqueo, reporte, límites antispam; no concede acceso a finca. |
| IA-01 | 4 | P1 | N | usuario, preguntar al asistente sobre Ganovu y ganadería para resolver dudas | Respuestas con fuentes cuando proceda; incertidumbre explícita; no prescribe ni diagnostica; deriva al profesional. |
| IA-02 | 4 | P1 | N | usuario, continuar conversaciones para evitar repetir contexto | Historial por cuenta y conversación; resumen de contexto; opción borrar; sin fuga entre cuentas. |
| IA-03 | 4 | P2 | N | propietario, consultar mis registros mediante IA para entender tendencias | Consulta de solo lectura, permisos de finca aplicados en servidor; fecha de datos visible; sin cambios autónomos. |
| SUB-01 | 4 | P0 | N | propietario, elegir plan para acceder a funciones según necesidad | Cuotas y permisos aplicados en servidor; cambio de plan no elimina datos; estado de pago verificable. |
| SUB-02 | 4 | P1 | N | veterinario, mantener perfil gratuito para conseguir contactos | Publicación básica sin suscripción de finca; opciones profesionales futuras separadas. |
| NOT-01 | 4 | P2 | D p.16,20 | usuario, recibir avisos por WhatsApp para mejorar seguimiento | Consentimiento, preferencias y entrega registrada; canal interno sigue disponible. |
| SOC-01 | 4+ | P2 | N | ganadero, compartir publicaciones para aprender de otros | Solo tras validar demanda; moderación, privacidad y reporte antes de publicar. |

## Reglas y requisitos transversales
- Android/iOS, español, accesibilidad y modo trabajador; funcionamiento offline de operaciones críticas, no de chat IA ni mensajería remota.
- Identificadores internos estables, separación por finca, permisos por membresía, auditoría inmutable para usuarios ordinarios, cifrado, copias de seguridad y pruebas de restauración.
- Sincronización idempotente; conflictos clínicos conservadores; hora local de evento y hora de recepción; validar zona horaria y cierre diario.
- Privacidad: consentimiento de perfil público, minimización, retención y eliminación según obligaciones aplicables; revisar Ley 1581 de Colombia y términos con asesoría.
- Objetivos propuestos para piloto: cero pérdidas/duplicados en pruebas offline, cero accesos indebidos, 100% de retiros activos excluidos en casos de prueba; medir tiempo frente a cuaderno y adopción semanal. No son resultados obtenidos.

## Modelo comercial (hipótesis, no aprobado)
Gratis: una finca, hasta 15 animales activos, propietario y un colaborador, ordeño, fichas, historial, alertas sanitarias esenciales, offline, exportación básica y 10 consultas IA/mes cuando exista. Pro: hasta 100 animales, cinco colaboradores, reproducción e inventario avanzados, finanzas, reportes y 100 consultas IA/mes. Empresarial: 300+ animales, multifinca, permisos y cuotas negociadas. Tramo 101–300 por definir. Veterinario: perfil y contacto básicos gratuitos; agenda y herramientas profesionales premium a validar. No cobrar por recuperar datos propios ni bloquear alertas críticas. Al bajar de plan, conservar lectura/exportación y definir transición segura para registros esenciales. Precios pendientes de entrevistas y costos reales.

## IA: diseño preliminar
Memoria de conversación persistida en servidor, últimos mensajes + resumen de conversaciones largas; memoria duradera opcional y editable. Recuperación de documentos aprobados y consultas estructuradas de solo lectura, autorizadas por usuario/finca. Separar instrucciones de contenido recuperado, limitar tokens y solicitudes, evaluar alucinaciones, registrar costos sin almacenar datos innecesarios. No entrenar un modelo propio inicialmente. Integración mediante adaptador de proveedor; secretos en servidor. Sin diagnósticos, dosis ni cambios autónomos; emergencias derivadas a veterinario. Complejidad media para chat con historial, alta para datos privados y seguridad clínica.

## Decisiones abiertas
1. Arete obligatorio (p.8) frente a cría con solo nombre durante un mes (p.9): proponer ID interno temporal y plazo para completar arete.
2. Veterinario público sin acceso a finca vs. colaborador clínico temporal: separar perfil de permisos; confirmar si se mantiene acceso clínico original.
3. Definir quién puede confirmar diagnósticos y retiros, reglas de medicamentos, parámetros de reproducción y tratamiento de retiros concurrentes con veterinario.
4. Definir cambios sensibles, alcance de notificaciones, resolución de conflictos offline y cierre diario.
5. Validar límites y precios, finca piloto, presupuesto, propiedad del código, responsables, soporte y protección de datos.
6. Seleccionar tecnología después de prueba técnica offline; no se ha elegido stack.

## Scrum
Product Owner: socio designado; Scrum Master: facilitador designado; desarrolladores: equipo humano apoyado por Codex. Sprints propuestos de dos semanas; planificación, coordinación diaria, review con usuarios y retrospectiva. Backlog refinado continuamente. Estado inicial de todas las historias: propuesta; estimación pendiente. Definition of Ready: criterios verificables, reglas aprobadas, dependencias y tamaño claros. Definition of Done: revisión humana, pruebas unitarias/integración y permisos/offline según aplique, documentación actualizada, sin fallos críticos, incremento demostrable. No declarar pruebas ejecutadas si no lo fueron.

Fuente base: Ganovu_documento_para_socios.pdf, 22 páginas. N identifica ampliaciones de esta conversación; la priorización y criterios son propuestas, no acuerdos existentes.

Inventario actualizado: [evidencia del prototipo y brechas](05-prototipo-y-brechas.md).
