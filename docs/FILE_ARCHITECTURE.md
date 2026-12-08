# Arquitectura de archivos v0.1

Los siguientes archivos se añaden o reemplazan dentro del proyecto Vite existente. No se modifica package.json.

```text
index.html
src/app/App.tsx
src/features/live-research/LiveResearchSurface.tsx
src/features/reasoning/ReasoningSurface.tsx
src/features/response/ResponseSurface.tsx
src/layouts/AppShell.tsx
src/layouts/InvestigationLayout.tsx
src/main.tsx
src/shared/components/Surface.tsx
src/styles/global.css
src/styles/layout.css
src/styles/tokens.css
docs/
README.md
```

## v0.2 — nuevos archivos
- `src/shared/fixtures/threeSurfaces.ts`: caso sintético con referencias comunes.
- `src/features/response/ResponseExample.tsx`: seis estados del mensaje.
- `src/features/reasoning/ReasoningExample.tsx`: grafo e inspector local.
- `src/features/live-research/OperationExample.tsx`: operaciones e inspector local.
- `src/styles/three-surfaces.css`: estilos aditivos.

## v0.3 — nuevos archivos
- `src/features/investigations/investigation.model.ts`: entidad, acciones y reducer puro.
- `src/features/investigations/InvestigationLibrary.tsx`: creación y apertura mediante tarjetas.
- `src/styles/investigations.css`: estilos aditivos de biblioteca.
- `tests/workspace.test.cjs`: pruebas del reducer compilado con TypeScript.

## v0.4 — nuevos archivos
- `src/layouts/adaptive.model.ts`: estado puro, restricciones de tamaño y cálculo de columnas.
- `src/layouts/AdaptiveWorkspace.tsx`: distribución, separadores de puntero y teclado, contexto de paneles.
- `src/styles/adaptive-workspace.css`: comportamiento responsive y acentos policromáticos.
- `tests/adaptive.test.cjs`: pruebas de contracción, enfoque, restauración y tamaño.

## v0.5 — nuevos archivos
- `src/interaction/selection.model.ts`: referencias explícitas, proyección por superficie y vecindad acotada.
- `src/interaction/SelectionCoordinator.tsx`: contexto React, selección y limpieza.
- `src/interaction/SelectionStatus.tsx`: resumen accesible y referencias vinculadas.
- `src/styles/shared-selection.css`: estados primario y relacionado, indicadores espectrales.
- `tests/selection.test.cjs`: contratos de referencias y selección.

## v0.6 — nuevos archivos
- `src/interaction/flowfeel/interaction.model.ts`: registro de verbos, objetivos, contrato local, validación y máquina de gesto pura.
- `src/interaction/flowfeel/InteractionLab.tsx`: adaptador Pointer Events, alternativa por teclado/botón, ensayo preview/commit y feedback.
- `src/styles/flowfeel-lab.css`: estilos aditivos, reutilizando tokens existentes.
- `tests/interaction.test.cjs`: pruebas de elegibilidad, aislamiento, contratos y umbral.

## v0.7 — nuevos archivos
- `src/interaction/flowfeel/penetration.model.ts`: rutas explícitas de profundidad, referencias, límites y navegación pura reversible.
- `src/interaction/flowfeel/PenetrationInspector.tsx`: inspector, niveles, migas de navegación y acceso por teclado.
- `src/styles/penetration.css`: capas de profundidad con tokens espectrales y movimiento reducido.
- `tests/penetration.test.cjs`: cobertura de todos los objetos, ramas, límites y retorno.

## v0.8 — nuevos archivos
- `src/interaction/flowfeel/detach.model.ts`: contrato de pieza, validación, deduplicación y colección inmutable.
- `src/interaction/flowfeel/DetachWorkspace.tsx`: tarjeta de origen, drop zone, previsualización y colección.
- `src/styles/detach.css`: feedback espectral y fantasma de arrastre.
- `tests/detach.test.cjs`: referencias, aislamiento, reversibilidad y geometría de destino.

## v0.9 — nuevos archivos
- `src/interaction/flowfeel/confront.model.ts`: pareja, validación de comandos de dos objetos y comparación estructural pura.
- `src/interaction/flowfeel/ConfrontWorkspace.tsx`: acoplamiento A/B, arrastre, preview/commit, comparación alineada y navegación al origen.
- `src/styles/confront.css`: estilos aditivos de ranuras, candidatos y comparación.
- `tests/confront.test.cjs`: 870 parejas, contratos, límites e aislamiento.

## v0.10 — nuevos archivos
- `src/interaction/flowfeel/stretch.model.ts`: intensidad, plan determinista, contrato y registro reversible.
- `src/interaction/flowfeel/StretchWorkspace.tsx`: control radial, entrada alternativa, preview y registro.
- `src/styles/stretch.css`: estilos aditivos con tokens existentes.
- `tests/stretch.test.cjs`: intensidad, elegibilidad, validación, aislamiento y restauración.

## v0.11 — nuevos archivos
- `src/interaction/flowfeel/pin.model.ts`: contrato, umbral, validación, colección por investigación y liberación.
- `src/interaction/flowfeel/PinWorkspace.tsx`: pulsación sostenida, confirmación alternativa, colección y navegación al origen.
- `src/styles/pin.css`: anillo de progreso y estilos aditivos.
- `tests/pin.test.cjs`: elegibilidad, duración, contratos, duplicados y aislamiento.

## v0.12 — nuevos archivos
- `src/interaction/flowfeel/resume.model.ts`: contexto de exploración, reducer, historial acotado y validación de ruta, perfiles de movimiento.
- `src/interaction/flowfeel/ResumeWorkspace.tsx`: tarjetas cronológicas, preview/confirmación, puntos de retorno y Motion Lab.
- `src/styles/resume.css`: estilos aditivos y muestras de movimiento accesibles.
- `tests/resume.test.cjs`: pruebas del modelo puro.
- Integración: SelectionCoordinator, ResponseExample, InteractionLab, PenetrationInspector, ConfrontWorkspace, StretchWorkspace, AdaptiveWorkspace y main.

## v0.13 — nuevos archivos
- `src/core/contracts/domain.ts`: entidades, alcance, referencias y presupuesto.
- `src/core/contracts/protocol.ts`: máquina de estados de ejecución, eventos y comandos.
- `src/core/contracts/validation.ts`: invariantes de snapshots tipados.
- `src/core/contracts/syntheticSnapshot.ts`: adaptación de datos ficticios sin ejecución.
- `src/core/contracts/index.ts`: API pública de contratos.
- `tests/contracts.test.cjs`: pruebas de invariantes y transiciones.
- `docs/CORE_CONTRACTS.md`: especificación y límites.

## v0.14 — nuevos archivos
- `src/core/runtime/localRuntime.ts`: creación, ejecución, validación, trazas, cancelación, retry y diagnóstico.
- `src/features/live-research/LocalRuntimePanel.tsx`: panel de ejecución paso a paso.
- `src/styles/local-runtime.css`: estilos aditivos.
- `tests/runtime.test.cjs`: pruebas del runtime.
- `docs/LOCAL_RUNTIME.md`: especificación y límites.

### v0.16
`src/core/operators/registry.ts` (catálogo, registro y despacho local), `diagnosticOperators.ts` (handlers existentes extraídos), `providerTrial.ts` (preparación y ejecución confirmada de ensayos); `src/features/live-research/OperatorRegistryPanel.tsx` (inspector). `tests/operators.test.cjs`, `docs/OPERATOR_REGISTRY.md`.

### v0.17
- `src/core/runtime/taskScheduler.ts`: coordinador asíncrono independiente de React, plan DAG local y vistas de ejecución.
- `src/features/live-research/TaskSchedulerPanel.tsx`: inspector desplegable del plan, controles y registro.
- `src/styles/task-scheduler.css`: estilos del panel, con tokens existentes.
- `tests/scheduler.test.cjs`: pruebas deterministas con promesas controladas.
- `docs/TASK_SCHEDULER.md`: contrato y límites.

## v0.19
- `src/core/persistence/persistence.ts`: StoragePort, codec restringido de biblioteca y checkpoints, repositorio y adaptador navegador.
- `src/features/live-research/CheckpointPanel.tsx`: guardado explícito, confirmación, recuperación histórica e inspección JSON.
- `tests/persistence.test.cjs`: pruebas de roundtrip, validación, aislamiento y errores.

## v0.20
`src/core/experiments/taskBank.ts`, `experiment.model.ts`: banco, contratos, validación, rúbrica, comparación y almacenamiento. `src/features/live-research/ExperimentalPanel.tsx` y `src/styles/experiments.css`: panel desplegable. `tests/experiments.test.cjs`, `docs/EXPERIMENTAL_FOUNDATION.md`.

## v0.21
- `src/core/pipeline/intentExtraction.ts`: contrato de propuesta, extracción local, petición externa, decodificación, revisión y conversión a snapshot.
- `src/features/live-research/IntentExtractionPanel.tsx`: inspección, previsualización de llamada, selección de fragmentos y confirmación.
- `src/styles/intent-extraction.css`: estilos acotados al nuevo panel.
- `tests/intent.test.cjs`, `docs/INTENT_EXTRACTION.md`.

## v0.22
- `src/core/pipeline/minimalRetrieval.ts`: contratos y recuperación local, selección voraz, cobertura y confirmación de ContextPacket.
- `src/features/live-research/MinimalRetrievalPanel.tsx`: panel subordinado al IntentPacket confirmado.
- `src/styles/minimal-retrieval.css`: estilos acotados al panel, reutiliza tokens existentes.
- `tests/retrieval.test.cjs`, `docs/MINIMAL_RETRIEVAL.md`: pruebas y especificación.

## v0.23
- `src/core/pipeline/knowledgeAtomizer.ts`: contratos, atomización local, protocolo de propuesta externa, validación y confirmación, cobertura textual.
- `src/features/live-research/KnowledgeAtomizerPanel.tsx`: panel subordinado al ContextPacket.
- `src/styles/knowledge-atomizer.css`: estilos acotados.
- `tests/atomizer.test.cjs`, `docs/KNOWLEDGE_ATOMIZER.md`: pruebas y especificación.

## v0.24
- `src/core/pipeline/reasoningPlan.ts`: objetivos, pasos, capas de dependencias, validación canónica y confirmación.
- `src/features/live-research/ReasoningPlanPanel.tsx`: inspector subordinado al KnowledgePacket.
- `src/styles/reasoning-plan.css`: estilos acotados al panel.
- `tests/reasoning.test.cjs`, `docs/REASONING_PLAN.md`: pruebas y especificación.

## v0.25
- `src/core/pipeline/semanticMessage.ts`: contrato, composición local, petición/decodificación externa y confirmación.
- `src/features/live-research/SemanticMessagePanel.tsx`: revisión subordinada al ReasoningPlan.
- `src/styles/semantic-message.css`: estilos acotados.
- `tests/semantic.test.cjs`, `docs/SEMANTIC_MESSAGE.md`: pruebas y especificación.

## v0.26
- `src/core/pipeline/responseAssembly.ts`: ensamblaje, validación y materialización.
- `src/features/response/AssemblyContext.tsx`, `AssembledResponse.tsx`: canal y vista central.
- `src/features/live-research/ResponseAssemblyPanel.tsx`, `src/styles/response-assembly.css`: preparación y estilos acotados.
- `tests/assembly.test.cjs`, `docs/RESPONSE_ASSEMBLY.md`.


## v0.27 — Verification & Intervention
- `src/core/pipeline/verification.ts`: auditoría canónica, hallazgos, cobertura de propuestas y retirada selectiva.
- `src/features/live-research/VerificationPanel.tsx`: inspector y previsualización subordinados al ensamblaje confirmado.
- `tests/verification.test.cjs`, `docs/VERIFICATION_INTERVENTION.md`.

## v0.28 — Experimental Gate G1
`src/core/experiments/gateG1.ts`: protocolo pareado, registro durable, comparabilidad y resumen; `src/features/live-research/GateG1Panel.tsx`: panel aditivo; `src/core/pipeline/semanticMessage.ts`: dos focos independientes y unión exacta trazable; `tests/g1.test.cjs`; `docs/EXPERIMENTAL_GATE_G1.md`.
