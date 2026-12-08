# Arquitectura cognitiva
Separar conocimiento, razonamiento y comunicación. Cinco grafos: intenciones, conocimiento, razonamiento, ejecución y respuesta. El runtime futuro administra operadores tipados, contexto, eventos y comandos. La interfaz no guarda claves ni invoca proveedores directamente. Esta build no implementa runtime. El corte vertical G1 será la primera comprobación experimental frente a la configuración B (modelo nativo con herramientas equivalentes).

## v0.13 — Core Contracts
La capa `src/core/contracts` define nueve tipos de entidades y contratos de presupuesto, comandos y eventos. Separa operación de intento, hiperinferencia de unidad de conocimiento y estados de ejecución, epistemología, fijación, validez y publicación. El puente del escenario sintético no genera ejecuciones ni cambia la interfaz. Consultar `CORE_CONTRACTS.md` para invariantes, límites y decisiones provisionales.

## v0.14 — Local Runtime
Primer plan determinista de tres operadores locales, basado en Core Contracts; actualiza snapshots y registra eventos de ejecución. Separación entre ejecución real local y razonamiento semántico futuro. Ver docs/LOCAL_RUNTIME.md.

## Corte G1 · v0.24
IntentPacket → ContextPacket → KnowledgePacket → ReasoningPlan. Los pasos son operaciones propuestas con entradas existentes y dependencias explícitas; no equivalen a inferencias ni ejecuciones. Semantic Message consumirá el plan confirmado en el siguiente corte.

## v0.25
ReasoningPlan → SemanticMessage: bloques tipados con roles, estado, objetivos y referencias; materialización semántica de borrador. La propuesta externa no equivale a ejecución de operadores. Response Assembly debe consumir el paquete completo para preservar sus etiquetas epistemológicas y los límites.
