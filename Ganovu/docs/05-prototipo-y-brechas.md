# Prototipo Expo y brechas para el piloto

31 de diciembre de 2026 · Inventario técnico y propuestas para revisión de socios

El prototipo permite mostrar la captura en campo con datos ficticios. La prueba de negocio sigue siendo comparar el tiempo y las correcciones frente al cuaderno con trabajadores de una finca piloto.

| Historias | Evidencia en el código | Brecha |
|---|---|---|
| UX-01, ORD-01/02/04/05 | Apertura de turno, registro por vaca, edición, estados rápidos, pendientes, resumen y cierre local. Panel con datos de producción. | Ejecutar el escenario con trabajadores. Validar decimales, faltantes, reglas de corrección, recordatorios y reconciliación antes del piloto. |
| ANI-01/02 | Padrón, búsqueda, ficha, alta, peso, foto y composición racial local. | Aprobar la excepción de arete de cría y la unicidad entre equipos. Refinar genealogía y etapas. |
| ACC-01 a ACC-04 | Pantalla de PIN de demostración y finca precargada. | Identidad verificada, intentos limitados, invitaciones, permisos en servidor, aislamiento y aprobación de cambios. |
| SYNC-01/02, AUD-01 | SQLite, cola e historial locales. La interfaz permite simular conectividad. | Sincronización entre dispositivos, deduplicación, resolución de conflictos, autores autenticados y auditoría protegida. |
| ORD-03, SAL-01 | Registro de calostro, estado de la placenta y leche para terneros. | Retiro sanitario autorizado, vigencia, categorías excluyentes y bloqueo conservador de leche vendible. Resolver PO-06 y PO-07. |
| SAL-02 a SAL-05, REP-01 a REP-03, INV-01 a INV-03, TAR-01/02 | Navegación de finca, vistas y calendario de muestra. Parte del parto se refleja en el registro de ordeño. | Persistencia y flujos completos de casos, reproducción, inventario, tareas y alertas por rol. |
| ANI-03 y mercado | Alta y cierre de avisos locales. | Validar demanda y privacidad. Publicación entre fincas, consentimiento, moderación y transferencia trazable siguen pendientes. |
| ALI-01, FIN-01, DAT-01, VET-01 a VET-04, SUB-01/02, NOT-01, SOC-01 | Vistas de demostración donde corresponde. | Implementación conforme a la prioridad y dependencias del backlog. |
| IA-01 a IA-03 | Chat en la vista web local, con guía incorporada y conexión opcional al proveedor. Contexto reciente de la conversación. | Evaluar evidencia y seguridad de respuestas, autenticación, cuotas, fuentes aprobadas e historial por cuenta. El acceso a datos de finca requiere permisos de servidor y consultas de solo lectura. |

## Candidatos de producto

| Candidato | Valor a validar | Condición verificable |
|---|---|---|
| Mercado de ganado | Reducir tiempo para encontrar compradores de la zona. | Un usuario autorizado publica y retira su aviso. Los contactos se muestran con consentimiento y se pueden reportar publicaciones. |
| Catálogo y composición racial | Ahorrar captura y facilitar la identificación. | El catálogo admite las razas usadas en el piloto y valida los porcentajes de una ficha con ascendencia conocida o incompleta. Refinar dentro de ANI-01/02. |
| Asistente de uso y orientación general | Resolver dudas repetidas durante el registro y disminuir solicitudes de soporte. | Probar preguntas reales anonimizadas, verificar orientación correcta y derivación clínica y medir resoluciones y costo por conversación. Refinar dentro de IA-01. |

## Siguiente incremento propuesto

Validar UX-01 en condiciones representativas y resolver PO-03 a PO-07. Con esas decisiones se pueden estimar identidad y permisos, sincronización verificable y retiro sanitario como dependencias del piloto. Revisar la política y las cuotas de IA en PO-08 y PO-11 antes de exponer el chat a clientes.


El [inventario de pendientes por pantalla y flujo](06-pendientes-del-codigo.md) detalla los controles de muestra y el trabajo concreto que falta desarrollar.
