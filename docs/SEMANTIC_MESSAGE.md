# v0.25 — Semantic Message

Quinta transformación G1: ReasoningPlan → SemanticMessage. Representa significado antes de ensamblar la respuesta; no es ejecución del DAG ni demostración lógica.

## Contratos y rutas
- `SemanticBlock`: rol (thesis, claim, argument, evidence, uncertainty, requirement), texto, referencias a objetivos y átomos, procedencia, estado y obligatoriedad de conservación. `source-report` es cita documental no verificada; `open` significa requisito o límite pendiente; `unassessed-proposal` es una propuesta generativa no evaluada.
- `composeLocal`: copia las citas exactas de los átomos seleccionados, conserva un bloque por objetivo y un límite por objetivo más un límite global. No genera tesis o inferencias nuevas. Las asociaciones léxicas no son evidencia de implicación.
- `prepareSemantic` / `callSemantic` / `decodeSemantic`: una petición externa opcional, con previsualización y confirmación, mediante el bridge existente. Envía objetivos seleccionados, átomos seleccionados (texto y cita) y pasos propuestos, no todo el corpus. El modelo puede proponer tesis, afirmaciones, argumentos e incertidumbres. Si no cita átomos, queda explícitamente sin apoyo documental referenciado. No se certifica que las citas impliquen la afirmación. Conserva resultado normalizado y métricas. No realiza llamadas automáticas ni ejecuta las ramas del plan.
- Decodificación estricta: JSON con 1–60 bloques, cuatro campos exactos, roles permitidos, textos no vacíos de hasta 1600 unidades UTF-16, referencias existentes y únicas, duplicados rechazados, truncado rechazado. Límite del prompt 16000 unidades; UI solicita 2048 tokens. Si no cabe, reducir selección. La confirmación vuelve a derivar el plan y el borrador canónico.
- `confirmSemantic`: no permite quitar requisitos ni límites locales; las citas pueden excluirse y las propuestas externas requieren inclusión explícita. El snapshot conserva entidades anteriores y agrega ResponseComponent de stage semantic y publication draft; referencia al Compose propuesto, objetivos, obligaciones y átomos. No altera obligaciones, conocimiento ni ejecuciones. Los roles y estados permanecen en SemanticMessage, por lo que la siguiente etapa debe consumir el paquete completo, no solo ResponseComponent.

## Interfaz
Panel subordinado a ReasoningPlan confirmado, en la superficie de investigación existente. Selección de tarjetas, grupos por rol, inspección de citas/átomos, revisión y confirmación. Si se retira el plan se desmonta el mensaje. Cancelación aborta solicitud local y descarta resultado tardío, no garantiza ausencia de cargos. Conserva branding y distribución; no alimenta todavía la superficie central ni el scheduler. Estado temporal.

## Pruebas
`npx tsc src/core/pipeline/semanticMessage.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .semantic-test && node tests/semantic.test.cjs && rmdir /s /q .semantic-test`

32 subconjuntos de cinco átomos; 12 combinaciones de proveedores/límites con transporte inyectado, contexto sin átomos, referencias no seleccionadas, cancelación, manipulación, conservación de requisitos y límites. No constituye una evaluación semántica ni una prueba de APIs reales. Siguiente v0.26: Response Assembly.
