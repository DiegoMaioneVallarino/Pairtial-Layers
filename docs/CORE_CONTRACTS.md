# Core Contracts v1 — v0.13

La fase III empieza con una capa TypeScript pura, separada de React y de proveedores. No se cambia la UI excepto el número de build. No se reemplaza el estado local de Flowfeel todavía.

## Identidad y alcance
`Scope = { investigationId, revision, origin }`. `Ref<K>` contiene tipo e ID. Una referencia se resuelve únicamente en el snapshot que comparte ese alcance; no es un identificador global. El ID es único por tipo dentro del snapshot. Revisión 0 en el ejemplo estático, no un sistema de revisiones efectivo. No hay fusión automática entre investigaciones. `origin` distingue `synthetic-lab` de `runtime`; la segunda opción es un contrato reservado.

## Entidades
| Entidad | Función |
|---|---|
| Intent | Petición y obligaciones |
| Obligation | Condición requerida y estado de satisfacción |
| KnowledgeUnit | Texto, clase, estado epistemológico, validez, fijación humana, evidencias |
| Evidence | Procedencia explícita y fragmento |
| Inference | Hiperenlace de múltiples premisas a múltiples conclusiones |
| Operation | Operador, entradas/salidas, dependencias y rama |
| Execution | Intento independiente, estado, tiempos, error y consumo observado |
| ResponseComponent | Etapa, texto, referencias y estado de publicación |
| Branch | Identidad y rama padre |

Las cinco perspectivas (intención, conocimiento, razonamiento, ejecución y respuesta) comparten entidades y referencias; todavía no hay motores de grafos. Budget, Usage, RuntimeCommand, RuntimeEvent y Snapshot son contratos auxiliares. No hay presupuestos estimados artificialmente: costo desconocido es null. Los parámetros se expresan como JsonValue; TypeScript no garantiza por sí solo serialización válida en tiempo de ejecución.

## Estado y eventos
`pending -> running -> verified | failed | cancelled | invalidated`. Desde pending también se admite skipped, cancelled o invalidated. Los intentos terminados pueden invalidarse (salvo invalidated, terminal). Retry crea otro Execution; no cambia uno fallido a running. Verified de ejecución significa aceptación del resultado del operador; nunca certifica automáticamente la verdad de una unidad de conocimiento. La función de transición valida el cambio y los tiempos, no realiza la operación. Las marcas humanPinned, validity, epistemic y publication son independientes.

RuntimeEvent tiene schemaVersion, eventId, scope, sequence, occurredAt, correlationId y causationId. En esta versión se valida secuencia contigua desde 1 dentro de un único snapshot/revisión, causalidad hacia un evento anterior, IDs únicos, metadatos y pares de transición permitidos. No reproduce la historia ni comprueba continuidad del estado de cada ejecución, ni resuelve referencias del evento. RuntimeCommand incluye expectedRevision, commandId, scope, targets y payload. La aplicación efectiva, idempotencia, resolución de conflictos y rechazo de revisiones obsoletas quedan para el runtime.

## Validación de contratos
`validateSnapshot` recibe datos tipados de confianza, valida identidad, alcance, referencias, ciclos de dependencias de operaciones y parentesco de ramas, premisas y conclusiones no vacías ni autorreferentes, intentos únicos por operación, tiempos, error, consumo y presupuesto. Una unidad marcada verified necesita al menos una referencia de evidencia no sintética: es una condición necesaria del contrato provisional, no suficiente para demostrar una afirmación. No es un decodificador de JSON arbitrario ni un verificador lógico. La validación estructural de entrada externa, replay, políticas de revisión y grafos inferenciales completos quedan pendientes. No se implementa scheduler.

## Puente sintético
`syntheticSnapshot(investigationId)` representa las 37 entidades del ejemplo existente. P1/P2 son hipótesis con procedencia sintética; C1 es inferida condicionalmente; U1 es desconocida. I1 tiene dos premisas conjuntas. Los fragmentos de las seis etapas conservan sus IDs y referencias de selección, todos como borradores. Las operaciones son descripciones del ejemplo, no intentos reales; por eso no se crean Execution, RuntimeEvent, tiempos ni métricas ficticias. El puente se prueba por separado, no alimenta aún la interfaz.

## Próximo paso
v0.14 Local Runtime: primeros comandos y ejecución local controlada usando estos contratos. Las APIs se conectarán en v0.15. La validación de datos no confiables será necesaria antes de aceptar mensajes externos.
