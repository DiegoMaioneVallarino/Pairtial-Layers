# v0.17 — Task Scheduler

## Objetivo
Separar la planificación de dependencias del despacho y del commit de resultados. El scheduler consume LocalRun y usa el registro local de v0.16. No representa razonamiento semántico, no llama a APIs y no modifica las tres superficies principales.

## Plan experimental
- Understand / understand: normalización; sin dependencias.
- Verify / measure: medición de puntos de código Unicode de la intención normalizada; sin dependencias. Parámetro local `input-length`.
- Verify / verify: integridad de la normalización; depende de understand.
- Compose / compose: depende de understand, measure y verify. Revalida la medición y guarda sus referencias en el borrador.

## Contrato
`createPlannedLocalRun` valida referencias y ciclos antes de iniciar. `createScheduledRun` crea el plan experimental. `TaskScheduler` acepta un run local, límite 1–4, ejecutor asíncrono y reloj inyectables. `start`, `pause`, `retry`, `cancel`, `cancelAll`, `dispose`, `view`, `subscribe` son la interfaz del coordinador. Los handlers por defecto usan `defaultRegistry`; no acceden a la red.

El despacho resuelve referencias de salida de las dependencias verificadas y reserva una ejecución running antes de invocar el handler. Cada finalización valida y confirma su salida sobre el último snapshot; si falla, descarta todos los cambios propuestos y registra el intento fallido. La identidad del intento y AbortSignal impiden commits tardíos. Las operaciones canceladas activas conservan su plaza hasta que su promesa se resuelva/rechace. Un fallo bloquea dependientes pero no las ramas independientes. Retry crea un nuevo intento; no se reinicia el antiguo. Pausa impide despachos nuevos, permite finalizar los activos.

## Validación y límites
22 eventos en el camino feliz (10 registros iniciales y 12 de ejecución). Las pruebas inyectan promesas controladas y comprueban que la composición espera ambas ramas. No se añaden retardos artificiales: el diagnóstico real es rápido y los estados intermedios pueden no apreciarse visualmente. La concurrencia no implica paralelismo CPU; no hay workers, timeouts de scheduler, prioridades adaptativas, planificación generada por IA, presupuesto monetario ni ejecución externa. Un handler que ignore cancelación y nunca termine puede retener su plaza. La UI muestra el registro local mediante suscripción; SSE, replay y persistencia son etapas posteriores. Cada ensayo tiene un único snapshot y traza en memoria y se descarta al cambiar investigación/intención. No se incorpora el diagnóstico al grafo o respuesta central. La causalidad del protocolo sigue siendo la cadena cronológica de v0.13, no un grafo causal de tareas.

## Pruebas CMD
```cmd
npx tsc src/core/runtime/taskScheduler.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .scheduler-test && node tests/scheduler.test.cjs && rmdir /s /q .scheduler-test
```
