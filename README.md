# Pairtial Layers v0.28 — Experimental Gate G1

Actualización acumulativa React + TypeScript + Vite. Extraer en la raíz junto a package.json; conserva package.json y tsconfig. Sin dependencias npm adicionales; Node.js 22+ para el bridge. Nombre definitivo: Pairtial Layers, motor y entorno experimental; SILVANA será el producto posterior. Branding plateado conservado.

```cmd
npm install && npm run build && npm run dev
```

## Probar v0.28 — Experimental Gate G1

Abre Experimental Gate G1 dentro de Investigación en vivo, incluso sin intención activa. El banco de 60 tareas se conserva. Empieza por T01 de desarrollo: selecciona proveedor real, aporta un corpus textual opcional y prepara el protocolo. Inspecciona los tres prompts exactos y confirma el diseño; todavía no se envían llamadas. Para ejecución real inicia en otra terminal `node --env-file=server/provider.env server/provider-server.mjs` (Node 22+, credenciales previamente configuradas en servidor; no compartir claves). En el frontend usa `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Confirma cada llamada explícitamente: B = 1 × 2048 tokens solicitados; Layers = 2 × 1024, independientes en información y despachadas en serie. Pueden generar cargos; no hay retries automáticos. Revisa los textos, califica con rúbrica y justificación, revela metadatos y registra costos observados solo si son conocidos. Exporta el registro. Sin servidor se puede preparar e inspeccionar el diseño, no completar el ensayo competitivo. No ejecutar reservadas hasta fijar el protocolo y comprobar los ensayos de desarrollo. Ver docs/EXPERIMENTAL_GATE_G1.md.

**G1-pilot-v1**: 12 parejas reservadas, mismo proveedor/modelo reportado, referencia B acotada a recuperación textual y presupuesto total de salida igual. Dos propuestas independientes, unión exacta y auditoría estructural, sin ejecución del DAG. Umbrales provisionales, no certificación estadística ni evaluación completa de tareas largas. Pendiente de datos reales. Todas las pruebas nuevas emplean respuestas de fixture; no hay costos API ni resultados competitivos precargados.

```cmd
npx tsc src/core/experiments/gateG1.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .g1-test && node tests/g1.test.cjs && rmdir /s /q .g1-test
```

## Probar v0.27 (referencia histórica)
Confirma los seis paquetes anteriores. En Response Assembly confirma el borrador y abre Verification & Intervention. Pulsa Auditar respuesta. Comprueba integridad estructural, propuestas sin evaluar, objetivos sin propuesta asociada, fuentes sin verificar y obligaciones abiertas. Si has incluido propuestas generativas en v0.25, selecciona una o varias para retirar, previsualiza y confirma; el borrador central se actualiza sin modificar citas ni obligaciones. Vuelve a auditar. No se realiza verificación factual, evaluación semántica, ni ejecución del DAG. La intervención es temporal; para restaurar una propuesta, vuelve a confirmar el mensaje semántico original. No hay llamadas adicionales. Consulta docs/VERIFICATION_INTERVENTION.md.

```cmd
npx tsc src/core/pipeline/verification.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .verification-test && node tests/verification.test.cjs && rmdir /s /q .verification-test
```

## Probar v0.26 (referencia histórica)
Confirma los cinco paquetes previos hasta SemanticMessage. En Response Assembly elige Respuesta primero o Evidencia primero, revisa todos los bloques y confirma. En Respuesta central aparece el borrador materializado, con etiquetas de incertidumbre, procedencia, snapshot JSON y exportación TXT. Retira el borrador o el mensaje semántico; la superficie central vuelve a mostrar solo la intención. Cambia de investigación y comprueba aislamiento. No hay nuevas llamadas API, reescritura generativa ni publicación verificada. Consulta docs/RESPONSE_ASSEMBLY.md.

```cmd
npx tsc src/core/pipeline/responseAssembly.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .assembly-test && node tests/assembly.test.cjs && rmdir /s /q .assembly-test
```

## Probar v0.25 (referencia histórica)
Confirma IntentPacket, ContextPacket, KnowledgePacket y ReasoningPlan. Abre Semantic Message y elige Organizar significado local. Inspecciona citas, objetivos y límites; las citas se pueden excluir, los límites y objetivos no. Revisa y confirma el paquete. Comprueba el JSON: los componentes semánticos son borradores y las obligaciones siguen abiertas. Opcionalmente conecta el servidor de proveedores, previsualiza y confirma una petición generativa; incluye explícitamente las propuestas deseadas. No hay verificación factual ni ejecución del DAG, y una llamada real puede generar cargos. Consulta docs/SEMANTIC_MESSAGE.md.

```cmd
npx tsc src/core/pipeline/semanticMessage.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .semantic-test && node tests/semantic.test.cjs && rmdir /s /q .semantic-test
```

## Probar v0.24 (referencia histórica)
Completa las tres etapas previas y confirma KnowledgePacket. Abre Reasoning Plan, construye el plan, inspecciona las operaciones por nivel y sus referencias, revisa los objetivos sin átomos coincidentes y confirma. Comprueba en JSON que se añaden operaciones propuestas, pero no intentos ni inferencias. Prueba retirar la confirmación del KnowledgePacket y volver a preparar con otros átomos. No se necesitan API ni servidor. Consulta docs/REASONING_PLAN.md.

```cmd
npx tsc src/core/pipeline/reasoningPlan.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .reasoning-test && node tests/reasoning.test.cjs && rmdir /s /q .reasoning-test
```

## Probar v0.23 (referencia histórica)
Completa Intent Extraction y Minimal Retrieval como en v0.22. Una vez confirmado el ContextPacket, abre Knowledge Atomizer y pulsa Atomizar localmente. Usa como fuente «Latencia: 200.5 ms. Costo: desconocido. Hipótesis: la calidad puede variar. Restricción: sin llamadas externas. Definición: métricas de ensayo 😀.» y una intención relacionada. Inspecciona las cinco unidades, sus citas y sus posiciones. Excluye una tarjeta y comprueba la cobertura. Revisa y confirma el KnowledgePacket; abre el JSON para verificar que las unidades nuevas tienen referencias a cita y extracto y que las obligaciones siguen abiertas. Repite con contexto vacío. Para probar una propuesta externa, inicia el bridge configurado, consulta proveedores y confirma explícitamente el envío de extractos seleccionados; puede generar cargos. Las paráfrasis no se seleccionan automáticamente ni se certifican como verdaderas. Consulta docs/KNOWLEDGE_ATOMIZER.md.

```cmd
npx tsc src/core/pipeline/knowledgeAtomizer.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .atomizer-test && node tests/atomizer.test.cjs && rmdir /s /q .atomizer-test
```

## Probar v0.22 (referencia histórica)
Envía una intención como «Compara latencia y costo. Incluye métricas. No sé la calidad.»; extrae localmente, revisa y confirma el IntentPacket. Aparecerá Minimal Retrieval. Añade una fuente con título Medición y texto «Latencia: 200 ms. Costo: desconocido. Métricas de ensayo.» (datos ilustrativos). Añade otra fuente de tema distinto. Elige presupuesto, recupera contexto, inspecciona coincidencias y citas, excluye algún extracto, revisa y confirma ContextPacket. La incógnita de calidad no queda resuelta. Repite sin fuentes y comprueba que se permite confirmar contexto vacío. El presupuesto limita texto seleccionado, no tokens ni tamaño del JSON. Sin API, web, persistencia de corpus ni verificación factual. Consulta docs/MINIMAL_RETRIEVAL.md.

```cmd
npx tsc src/core/pipeline/minimalRetrieval.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .retrieval-test && node tests/retrieval.test.cjs && rmdir /s /q .retrieval-test
```

## Probar v0.21 (referencia histórica)
Envía una intención sin cargar el escenario simulado. Abre Intent Extraction en Investigación en vivo. Elige Explorar localmente: inspecciona las citas, sus posiciones y categorías propuestas; incluye/excluye fragmentos mediante tarjetas. Revisa y confirma el paquete; abre el JSON del snapshot. La extracción local usa reglas léxicas, no IA. Para una extracción externa, inicia el bridge con las credenciales configuradas (ver v0.15), abre Proveedores externos, selecciona uno disponible, previsualiza y confirma explícitamente el consumo. Se requiere JSON estricto con citas exactas y únicas; una salida inválida no sustituye el borrador anterior. Mock no es un extractor. Los fragmentos inferidos no se seleccionan por defecto ni se convierten en requisitos obligatorios. El paquete vive en el panel, no se persiste ni se conecta todavía al scheduler, grafo o recuperación. Consulta docs/INTENT_EXTRACTION.md.

```cmd
npx tsc src/core/pipeline/intentExtraction.ts src/core/experiments/taskBank.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .intent-test && node tests/intent.test.cjs && rmdir /s /q .intent-test
```

## Probar v0.20 (referencia histórica)
Abre Experimental Foundation en Investigación en vivo (también sin intención). Selecciona una categoría y tarea; copia la petición exacta. Registra dos respuestas observadas de la misma tarea mediante pegado o archivo .txt, especifica A (nativo), B (nativo con herramientas/recuperación), C (varias llamadas/consolidación) o producto externo. No se realizan llamadas desde este panel. Rellena métricas únicamente si son conocidas; deja campos vacíos si no. Previsualiza y confirma. Evalúa ambas respuestas con las etiquetas ocultas y justifica la rúbrica. Revela etiquetas, selecciona izquierda/derecha, observa diferencias y exporta JSON. Recarga en el mismo origen para comprobar persistencia. Las 12 tareas reservadas se revelan explícitamente; no son secretas. No usar Mock como evidencia. Más detalles en docs/EXPERIMENTAL_FOUNDATION.md.

```cmd
npx tsc src/core/experiments/experiment.model.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .experiments-test && node tests/experiments.test.cjs && rmdir /s /q .experiments-test
```

## Probar v0.19 (referencia histórica)
Crea dos investigaciones, introduce intenciones y borradores, recarga en el mismo origen y verifica que se recuperan biblioteca, selección activa y contador. Sin cargar el caso simulado, ejecuta un ensayo manual o DAG y abre Persistencia dentro del panel: guarda un punto, cierra el ensayo, recarga e inspecciona el checkpoint. El punto puede leerse incluso sin intención activa. Los datos son locales en texto claro, no se guardan claves ni respuestas externas. No se reanudan operaciones ni se repiten llamadas. Reemplazar un punto existente exige confirmación. Si el almacenamiento falla, se muestra un aviso y no se sobrescribe un registro incompatible. Consulta docs/PERSISTENCE_FOUNDATION.md para límites y comportamiento.

```cmd
npx tsc src/core/persistence/persistence.ts src/core/runtime/taskScheduler.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .persistence-test && node tests/persistence.test.cjs && rmdir /s /q .persistence-test
```

## Probar v0.18 (referencia histórica)
Sin servidor se conserva el registro local, filtros e inspector JSON. Para probar SSE, inicia `node server/provider-server.mjs` en una terminal y `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` en otra. Introduce una intención, prepara Task Scheduler, despliega Live Event Engine y pulsa Conectar SSE; espera cursor 10/10. Ejecuta el plan y comprueba cursor 22/22. Para probar recuperación, en otro ensayo conecta antes de ejecutar, desconecta tras recibir los 10 iniciales, ejecuta y reconecta: deben recuperarse los 12 restantes sin repetir operaciones. El relay es opcional y no ejecuta operaciones; no envía el texto de la intención ni el snapshot. Reiniciar el servidor requiere reconectar para republicar el prefijo disponible localmente.

```cmd
npx tsc src/core/events/eventRelayClient.ts src/core/runtime/taskScheduler.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .events-test && node tests/events.test.mjs && rmdir /s /q .events-test
```

## Probar v0.17 (referencia histórica)
Introduce una intención sin cargar el escenario simulado. Abre Task Scheduler en Investigación en vivo, elige límite 1–4, prepara el plan y ejecútalo. Normalizar y Medir pueden despacharse independientemente; Verificar espera Normalizar, y Componer espera los tres resultados. Camino feliz: 4 operaciones, 22 eventos, borrador local, cero llamadas API. Pausar solo afecta nuevos despachos; las tareas rápidas pueden terminar antes de que puedas interactuar. El ensayo se descarta al cambiar investigación o intención. El diagnóstico manual original conserva sus 17 eventos. No requiere arrancar Provider Bridge.

```cmd
npx tsc src/core/runtime/taskScheduler.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .scheduler-test && node tests/scheduler.test.cjs && rmdir /s /q .scheduler-test
```

## Probar v0.16 (referencia histórica)
Introduce una intención sin cargar el escenario simulado. En Investigación en vivo abre Operator Registry: 13 contratos, 3 ejecutables locales, 1 ensayo con proveedor y 9 planificados. Ejecuta el diagnóstico de v0.14: conserva los tres pasos y 17 eventos, ahora despachados mediante el registro. Para Challenge, inicia el bridge como en v0.15, elige Mock, modo Challenge v1, previsualiza y confirma. Mock solo devuelve un eco, no genera objeciones reales. El modo Petición directa conserva la línea base. Los proveedores reales requieren credenciales y confirmación; pueden generar cargos. Las salidas son texto no evaluado, no unidades incorporadas al grafo. No hay scheduler asíncrono aún.

```cmd
npx tsc src/core/runtime/localRuntime.ts src/core/operators/providerTrial.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .operators-test && node tests/operators.test.cjs && rmdir /s /q .operators-test
```

## Probar v0.15 (dos terminales CMD)

Primero prueba sin claves. Desde la raíz: `node server/provider-server.mjs`. En otra terminal: `npm install && npm run build && npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Introduce una intención, abre Provider Bridge en Investigación en vivo, conecta servidor, elige Ensayo local, previsualiza y confirma. Debe devolver el eco etiquetado, cero tokens y costo cero.

Para proveedores reales: `copy server\provider.env.example server\provider.env && notepad server\provider.env` (solo si el archivo no existe; no sobrescribir claves). Configura clave y modelo, guarda y arranca `node --env-file=server/provider.env server/provider-server.mjs`. No compartas claves ni las incluyas en variables VITE_. Revisa la intención y confirma explícitamente la llamada; puede generar cargos. La cancelación no garantiza que no haya consumo. Costo desconocido, no se calcula. Lee docs/PROVIDER_BRIDGE.md.

Pruebas: `node tests/provider.test.mjs`. Se probaron respuestas de ensayo y servidor HTTP local, no se consumieron APIs.

## Probar v0.14
1. Sin cargar el caso simulado, introduce una intención y pulsa Mostrar intención.
2. En Investigación en vivo, pulsa Preparar ejecución. Se crean tres operaciones pendientes y ocho eventos de registro.
3. Pulsa Ejecutar siguiente operación tres veces. Understand normaliza espacios, Verify comprueba la normalización y Compose crea un diagnóstico local. Al finalizar deben verse 17 eventos, tres intentos verified y cero llamadas a proveedores.
4. Abre Eventos registrados e inspecciona la secuencia. Las duraciones se miden localmente con reloj de milisegundos; no son estimaciones de latencia de IA.
5. Cierra el ensayo, prepara otro y cancela una operación pendiente: las dependientes no deben ejecutarse. Para comenzar de nuevo, cierra el ensayo.
6. Carga el caso simulado: permanece intacto y no se mezcla con el runtime. Cambiar investigación, cambiar intención, salir/entrar del ejemplo o recargar descarta el ensayo visible. No hay persistencia.
7. El diagnóstico se muestra solo en Investigación en vivo; la respuesta central y el grafo simulado no consumen aún los nuevos snapshots. El runtime corre en el navegador, es síncrono y no analiza el significado de la petición. No usa APIs. Los reintentos de fallo se prueban con un ejecutor inyectado en las pruebas; el flujo normal no simula errores.

## Regresión v0.12
1. Carga el caso simulado. Selecciona C1, abre Penetrar y entra en I1, P1 y el origen. Abre Retomar y marca un punto.
2. Cambia a U1 y a otra etapa del mensaje. En el historial elige el punto anterior, previsualiza y cancela: no debe cambiar nada. Vuelve a elegirlo y confirma: deben recuperarse la selección, la etapa y la ruta registrada.
3. Desprende una referencia, confirma una comparación, registra una solicitud Tensar y fija una referencia. Verifica que los comandos locales aparecen en el rastro. Retomar un punto anterior no debe retirar piezas, liberar fijaciones, restaurar las ranuras ni ejecutar nuevamente comandos.
4. En Motion Lab elige uno de los seis verbos y un perfil de duración; repite la muestra. Comprueba que la opción sin movimiento y la preferencia de movimiento reducido del sistema suprimen la animación. Son muestras aisladas, no cambios en la cinética real.
5. Cambia de investigación o abandona el ejemplo: el historial se reinicia, igual que la selección compartida; las colecciones anteriores de piezas y fijaciones se conservan según v0.8/v0.11. El historial conserva como máximo 100 entradas por caso activo y no persiste al recargar.
6. Repite las pruebas anteriores descritas en docs/DEVELOPMENT_PROGRESS.md.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/core/runtime/localRuntime.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .runtime-test && node tests/runtime.test.cjs && rmdir /s /q .runtime-test
npx tsc src/core/contracts/index.ts src/core/contracts/syntheticSnapshot.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .contracts-test && node tests/contracts.test.cjs && rmdir /s /q .contracts-test
npx tsc src/interaction/flowfeel/resume.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .resume-test && node tests/resume.test.cjs && rmdir /s /q .resume-test
npx tsc src/interaction/flowfeel/pin.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .pin-test && node tests/pin.test.cjs && rmdir /s /q .pin-test
npx tsc src/interaction/flowfeel/stretch.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .stretch-test && node tests/stretch.test.cjs && rmdir /s /q .stretch-test
npx tsc src/interaction/flowfeel/confront.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .confront-test && node tests/confront.test.cjs && rmdir /s /q .confront-test
npx tsc src/interaction/flowfeel/detach.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .detach-test && node tests/detach.test.cjs && rmdir /s /q .detach-test
npx tsc src/interaction/flowfeel/penetration.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .penetration-test && node tests/penetration.test.cjs && rmdir /s /q .penetration-test
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.29 Multidimensional Intent, sujeto al análisis de G1.
