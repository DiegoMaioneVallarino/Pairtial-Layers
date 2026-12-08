# v0.22 — Minimal Retrieval

## Objetivo G1 (2/7)
Consume el `IntentPacket` confirmado de v0.21, conserva la intención original y los identificadores de fragmentos seleccionados, y prepara un `ContextPacket` humano-revisado. No pretende resolver la intención ni probar hechos. El motor es local y determinista; no realiza llamadas API, búsquedas web ni recuperación de documentos externos.

## Flujo
1. Confirmar el paquete de intención en Intent Extraction.
2. En Minimal Retrieval añadir fuentes textuales locales (título y texto). Se conservan título, ID y texto exacto. Retirar una fuente invalida la propuesta de recuperación y la confirmación anterior, no modifica el IntentPacket.
3. Elegir presupuesto ligero (2 extractos/1200 unidades UTF-16), equilibrado (4/2400), amplio (8/4800). Estos son presets experimentales. El modelo acepta 1–12 extractos y 100–7200 unidades de texto; no es un límite de tokens ni del JSON completo.
4. Crear plan. Los fragmentos confirmados aportan términos de consulta, incluyendo las interpretaciones inferidas que el usuario haya incluido. Normalización léxica de mayúsculas y diacríticos, separación de letras/números y exclusión de palabras frecuentes. Cada documento se divide en fragmentos contiguos no solapados de hasta 600 unidades UTF-16, prefiriendo límites de espacio/línea cuando es posible y conservando posiciones exactas.
5. Selección voraz determinista: en cada iteración se elige un candidato que cabe en el presupuesto, maximizando las nuevas coincidencias (pares necesidad/término) por carácter. Empate por mayor ganancia y luego orden de origen. Termina al agotar ganancia positiva, presupuesto o candidatos. No es optimización global ni detección semántica de redundancia; puede omitir evidencia contradictoria con vocabulario repetido.
6. Inspeccionar y excluir extractos mediante tarjetas, revisar coincidencias y términos ausentes. Confirmar explícitamente; se permite un contexto vacío. Las necesidades con coincidencia léxica siguen sin resolverse. Los estados distinguen coincidencia, presupuesto/selección, ausencia de coincidencias y ausencia de términos.
7. Confirmación: reconstruye canónicamente el plan y rechaza alteraciones, duplicados y referencias inválidas. Incorpora exclusivamente evidencias documentales con ID y localizador `local-document:Dn#utf16=start:end`. Se preserva el snapshot de intención sin alterar obligaciones, estados epistemológicos ni referencias originales. Las relaciones de coincidencia residen en `coverage`, no en inferencias.

## Contratos
`ContextSource`, `InformationNeed`, `RetrievalBudget`, `ContextExcerpt`, `NeedCoverage`, `RetrievalPlan`, `ContextPacket` en `src/core/pipeline/minimalRetrieval.ts`. El paquete conserva el corpus y el IntentPacket completos para inspección y trazabilidad; el límite de caracteres solo aplica a los extractos seleccionados. Los datos suministrados no son fuentes verificadas.

## Límites y decisiones provisionales
Hasta 8 fuentes de 24 000 unidades UTF-16 y título de 160; corpus temporal, no guardado en localStorage ni transmitido a proveedores. El panel se monta cuando existe un IntentPacket y se descarta al retirarlo, cambiar intención o investigación. Sin importación de archivo, búsqueda web, embeddings, reranking, scheduler, ni proyección a respuesta/grafo. No se generaliza aún Retrieve a un handler del Operator Registry. Los términos de búsqueda no son una especificación exhaustiva de necesidades. La v0.23 consumirá el ContextPacket para atomizar los extractos en unidades de conocimiento con procedencia explícita.

## Validación
`npx tsc src/core/pipeline/minimalRetrieval.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .retrieval-test && node tests/retrieval.test.cjs && rmdir /s /q .retrieval-test`

144 combinaciones de presupuesto/selección, citas y Unicode, corpus vacío, no coincidencia, desduplicación de ganancia, rechazo de manipulaciones y preservación del snapshot. Las 19 suites anteriores también pasaron. No se consumieron APIs; compilación Vite y prueba visual pendientes.
