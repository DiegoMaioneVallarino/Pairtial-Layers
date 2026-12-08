# v0.16 — Operator Registry

Registro de contratos versionados, independiente de React. OperatorDefinition describe identidad, finalidad, clases de entrada y salida, disponibilidad y validación. Las clases de entrada/salida de los nueve operadores planificados son propuestas, no garantías de ejecución. El registro rechaza duplicados y solo permite vincular handlers locales a definiciones locales. Los tres operadores de diagnóstico usan el registro; los handlers requieren referencias explícitas y validan tipos, ámbito e identidades. El runtime conserva su transacción y su historial de 17 eventos. El registro no sustituye la validación factual ni es una frontera de seguridad para código no confiable.

## Disponibilidad
- Local: Understand, Verify, Compose (diagnóstico determinista, no análisis semántico).
- Ensayo con proveedor: Challenge v1; prepara una petición textual con instrucciones versionadas y la intención delimitada, requiere confirmación explícita, valida coincidencia de proveedor/límite y texto no vacío, conserva métricas reportadas. No ejecuta una operación del snapshot ni crea entidades de conocimiento. Mock devuelve eco; no prueba calidad. La delimitación no garantiza resistencia a inyección de instrucciones.
- Planificados: Retrieve, Atomize, Derive, Compare, Reconcile, Trace, Invalidate, Simulate, Abstract.

El modo directo conserva la petición original para una línea base. La petición Challenge se muestra completa antes de enviarla; el usuario debe confirmar. Los resultados externos siguen sin evaluar, no se incorporan al grafo. No se calcula costo externo, no se reintenta automáticamente y la cancelación es local best effort. Se conserva el límite de 16000 caracteres de v0.15, incluyendo la plantilla. La selección de modelo y credenciales permanece en servidor.

## Límites y siguientes pasos
El contrato de ensayo externo es separado del dispatcher síncrono. v0.17 deberá organizar tareas por dependencias y definir la ejecución asíncrona; v0.18 transportará eventos y v0.19 incorporará persistencia. No se añaden dependencias npm ni se cambia el layout. Se reutilizan paneles desplegables existentes. Las versiones de operadores empiezan en 1 y los operadores todavía pertenecen al conjunto cerrado de identificadores de Core Contracts. Las salidas tipadas locales no aceptan publicación ni fijación automática. Los datos de proveedor no se tratan como pruebas de verdad.
