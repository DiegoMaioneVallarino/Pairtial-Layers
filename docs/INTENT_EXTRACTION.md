# Intent Extraction — v0.21

Primer paso del circuito G1. La intención enviada por el usuario permanece intacta dentro del paquete (la entrada ya fue recortada por el workspace). No se responde a la tarea. Se distinguen objetivos, obligaciones, restricciones, incógnitas y fragmentos sin clasificar. La clasificación es propuesta, no verdad garantizada.

## Dos caminos
- Local: segmenta por puntuación y saltos de línea; aplica prefijos léxicos conservadores. Puede fallar en oraciones complejas, negación, abreviaturas, restricciones internas o idiomas no cubiertos. Las partes no reconocidas se conservan sin clasificar. No usa modelos ni Mock.
- Externo: prepara una petición al bridge ya existente, exige confirmación de consumo, y decodifica un objeto JSON de máximo 40 elementos con categoría, tipo de lectura, cita exacta única y texto. Literal exige igualdad entre cita y texto; inferida exige cita de apoyo, pero su pertinencia debe evaluarse humanamente. Se rechazan citas ausentes/ambiguas, duplicados, claves adicionales, límites incorrectos y truncamiento conocido. No hay garantías de comprensión ni protección completa contra inyección de prompts. No se reintenta automáticamente. Se conserva el resultado crudo más reciente en el panel, incluso si el decodificador lo rechaza.

## Contrato
`IntentDraft` conserva fuente, investigación, método, fragmentos y métricas originales del proveedor. Las posiciones son offsets UTF-16 (start inclusivo, end exclusivo). La cobertura cuenta unidades no blancas dentro de las citas seleccionadas, sin duplicar solapamientos; no mide cobertura semántica. Los fragmentos literales se preseleccionan, los inferidos no. El usuario puede incluir/excluir, revisar y confirmar. La interfaz no permite reclasificación manual todavía. Una nueva extracción válida sustituye la anterior y retira la confirmación.

`IntentPacket` conserva la propuesta y las identidades elegidas. Su snapshot independiente contiene Intent, Evidence de procedencia textual, KnowledgeUnit y Obligation. Solo obligaciones/restricciones de lectura literal seleccionadas crean obligaciones requeridas abiertas. Las inferencias son hipótesis, no obligaciones. Las evidencias prueban procedencia de texto, no hechos del mundo. Ninguna afirmación se marca verificada ni fijada. La validación de referencias no sustituye evaluación semántica. `human-reviewed` indica confirmación de selección, no certificación factual.

## Límites
12 000 unidades UTF-16 de intención, 80 segmentos locales, 40 propuestas externas, 16 000 caracteres de petición al bridge, 2048 tokens de salida solicitados desde UI, 64 000 caracteres de respuesta admitidos por decodificador. Costo externo desconocido; cancelación de espera no asegura ausencia de facturación. Paquete temporal por investigación/intención activa; se descarta al abandonar panel, cambiar intención/investigación o recargar. No se fusiona con el scheduler, no modifica checkpoints, no produce respuesta ni recuperación. Próxima etapa: Minimal Retrieval, consumir el paquete y recuperar contexto autorizado.

## Validación
19 suites (18 previas + Intent Extraction). Las 60 tareas del banco producen cobertura textual local completa y snapshots con referencias válidas; no se evalúa exactitud de clasificación ni rendimiento de modelos. Doce combinaciones de proveedor/límite con transporte inyectado, sin llamadas reales. Vite y pruebas visuales pendientes en instalación local.
