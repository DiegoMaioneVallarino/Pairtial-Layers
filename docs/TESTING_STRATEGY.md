# Pruebas
v0.1: ejecutar npm run build y comprobar manualmente las pruebas del README en la base Vite. Pruebas unitarias y E2E se introducirán cuando corresponda. G1/G2/G3 compararán calidad, costo y latencia con herramientas equivalentes y tareas reservadas. No confundir entrega de una build con una hipótesis experimental demostrada.

v0.2: cargar el caso de prueba, recorrer los seis estados, seleccionar cada nodo y operación, comprobar referencias y etiquetas de simulación; salir del ejemplo y recuperar la intención local anterior. Enviar una intención nueva mientras el ejemplo está visible debe cerrar el ejemplo. Comprobar navegación por teclado y tamaños de ventana. No se requieren llamadas API.

v0.3: probar creación y cambio entre investigaciones, aislamiento de intención, borrador y modo de ejemplo, envío de intención mientras el ejemplo está abierto, quitar intención, reabrir biblioteca, teclado y responsive. Al recargar se reinicia el workspace (comportamiento previsto). Ver README para pruebas del reducer.

v0.4: ejecutar las pruebas del modelo adaptativo y del workspace previo; cargar el ejemplo, cambiar etapa del mensaje, contraer y expandir sin perderla; enfocar cada panel y restaurar la distribución; arrastrar hasta límites; usar flechas, Shift+flechas, Home, End, Escape; cancelar arrastre; comprobar tableta/móvil, contraste y movimiento reducido.

v0.5: ejecutar los tres tests del README. Seleccionar C1 en Final: OP3 y OP5, C1 y sus vecinos I1/U1 se destacan; OP4 no es una asociación directa. Seleccionar OP1: se enlazan las obligaciones de Intención, sin fingir nodos epistemológicos. Elegir OP4: U1 y sus referencias. Cambiar etapas y tamaños, contraer y restaurar; limpiar, volver a pulsar el mismo objeto, cambiar investigación y salir del caso. Verificar navegación por teclado, foco visible y que todos los estados son simulados.

v0.6: verificar en el laboratorio gesto inferior y superior al umbral, retorno por debajo del umbral, Escape, pérdida de captura, puntero ajeno, teclado, previsualización, cancelación y registro local. Cambiar objetivo o investigación debe descartar el ensayo. Comprobar que el registro no altera las tres superficies ni el conocimiento. Los valores cinéticos son experimentales. Pruebas puras en tests/interaction.test.cjs.

v0.7: recorrer C1 → I1 → P1/P2 → origen; C1 → U1 → evidencia ausente; OP1 → obligaciones; probar todas las selecciones de la respuesta, abrir por gesto o acceso directo, volver con breadcrumb, botón y Escape, comprobar que selección y paneles se conservan, y que cambio de investigación o selección descarta la navegación. Comprobar movimiento reducido y teclado. Pruebas puras: tests/penetration.test.cjs.

### v0.8
Pruebas de extracción: todos los objetivos elegibles, referencias múltiples, origen rastreable, duplicados, rechazo de comandos inválidos, aislamiento entre investigaciones, retirada no destructiva, límites de zona. Pruebas manuales: arrastre, cancelación, teclado, selección cruzada, cambios de investigación y recarga.

### v0.9
Probar todos los pares ordenados, mismo origen rechazado, coincidencias/exclusivas, vínculos directos C1/U1, P1/P2, invalidación del preview por cambio de pareja, validación de investigación, selección y colección. Prueba manual: arrastre dentro/fuera, Escape, teclado, cambio de selección entre acoplamientos, comparación, retorno a originales, intercambio y reinicio de investigación. No confundir coincidencia con equivalencia ni diferencia de referencias con contradicción.

### v0.10
Compilar `stretch.model.ts` en modo estricto y ejecutar `tests/stretch.test.cjs`. Verificar 101 intensidades por cinco fuentes de entrada, bandas monotónicas, referencias canónicas, 30 objetivos, rechazo de planes alterados, aislamiento y restauración. En navegador: arrastre, cancelación, Escape, slider/teclado, confirmación, cambio de selección y reinicio por investigación. Regresión de siete modelos anteriores.

v0.11: probar pulsación breve, completa, Escape, salida del área, pérdida de foco y cambio de selección durante la pulsación; probar teclado, confirmación alternativa, duplicados, liberar y volver al origen; alternar investigaciones, salir/reabrir ejemplo. Confirmar que no se modifica el grafo ni se etiqueta como verificado. Ver `tests/pin.test.cjs` para el modelo puro; eventos de navegador requieren prueba local.

 v0.12: `tests/resume.test.cjs` prueba ámbito, rutas, estado inmutable, retomar, acciones inválidas, límite y perfiles. En navegador: prueba selección, etapa, profundidad, puntos manuales, comandos confirmados, cancelar, restaurar, aislamiento y Motion Lab con movimiento reducido. Comprueba que no se repiten operaciones ni se cambian las colecciones al retomar.

## v0.13
Compilar contratos con strict y noUnusedLocals; ejecutar tests/contracts.test.cjs. Verificar el snapshot sintético y round-trip JSON de datos válidos, referencias inexistentes, identidad y ámbito, ciclos, inferencias, presupuesto, estados, intentos, 49 pares de transición, tiempos y metadatos de eventos. No es una prueba de ingestión JSON no confiable ni de ejecución real. Repetir los diez tests de regresión de v0.12.

## v0.14
Compilar y ejecutar tests/runtime.test.cjs según README. Verificar 17 eventos en camino feliz, dependencias, inmutabilidad de estado previo, rollback de salida inválida, retry con identidad nueva, cancelación y scope. Prueba manual de panel paso a paso y regresión del caso simulado. No se evalúa calidad cognitiva ni latencia de proveedores.

## v0.19
- Probar repositorio con StoragePort simulado: biblioteca, roundtrip 17/22 eventos, checkpoint parcial, intentos fallidos, referencias y estados, corrupción, versión, conflicto y cuota. En navegador comprobar recarga, cambio de investigación y modo, reemplazo, bloqueo de escritura y ausencia de despacho al leer.

v0.20: banco completo, IDs únicos, 48/12, clasificación A/B/C, validación de capturas, métricas nulas, rúbrica, comparación por tarea, persistencia/corrupción/cuota/escritura obsoleta. Validar UI, importación TXT, exportación JSON y ocultación de etiquetas en navegador. Sin consumo de APIs.

v0.21: comprobar segmentación literal y referencias exactas, las cinco categorías, cobertura textual, los 60 problemas, confirmación explícita, transporte inyectado para 12 combinaciones, cancelación, respuesta truncada, JSON inválido, cita inexistente o repetida, inferencias no obligatorias. Navegador: comprobar aislamiento por intención y selección, previa confirmación de llamadas externas, error y retirada de confirmación. No confundir cobertura textual con cobertura semántica.

## v0.22
`tests/retrieval.test.cjs`: 144 combinaciones de presupuesto y selección, invariantes de procedencia, Unicode, corpus vacío, coincidencias y ausencias, deduplicación de ganancia, manipulación y confirmación, conservación de requisitos abiertos. Validar en navegador el encadenamiento IntentPacket → ContextPacket, retirada de fuente, cambio de presupuesto, exclusión, contexto vacío y reinicio al cambiar intención. No tratar esta prueba como evaluación semántica.

## v0.23
`tests/atomizer.test.cjs`: 32 subconjuntos de cinco átomos locales, 12 combinaciones externas con transporte inyectado, identidad por posición, cita exacta, cobertura, referencias, obligaciones abiertas, inmutabilidad, contexto vacío, manipulación, cancelación y truncado. Verificar manualmente encadenamiento y selección, procedencia, exclusión por defecto de paráfrasis, retirada del paquete y desmontaje al cambiar contexto. No equivale a calidad semántica.

## v0.24
`tests/reasoning.test.cjs`: 32 subconjuntos de cinco átomos, dependencias y capas, confirmación, snapshots canónicos, ciclos, referencias inexistentes, contexto vacío y obligaciones intactas. Comprobar visualmente la inspección de entradas, retirada de confirmación y desmontaje al cambiar selección. No confundir con una evaluación de razonamiento.

## v0.25
`tests/semantic.test.cjs`: 32 subconjuntos, 12 combinaciones de proveedor/límite de ensayo, selección de citas, requisitos obligatorios, propuestas sin verificar, rechazo de JSON/referencias inválidas, cancelación y snapshots canónicos. Verificar en navegador el encadenamiento y desmontaje del panel; probar APIs reales solo con autorización.

## v0.26
Compilar `responseAssembly.ts` en TypeScript estricto y ejecutar `tests/assembly.test.cjs`; 128 casos y fixture externo. Probar manualmente confirmación, cambio de orden, retiro, cambio de intención/investigación, escenario simulado y exportación. No se ha probado UI en navegador.


## v0.27 — Verification & Intervention
64 auditorías locales y tres subconjuntos no vacíos de dos propuestas externas de ensayo; verificar integridad, conservación de obligaciones/citas, rechazo de cambios y previews obsoletas. En navegador: confirmar borrador, auditar, retirar propuesta, comprobar actualización central, cambiar orden y comprobar que no reaparece; retirar mensaje y comprobar desmontaje. No son pruebas factuales.

## v0.28 — Piloto G1
Validar los 60 diseños del banco, equivalencia del presupuesto solicitado, dos solicitudes independientes, deduplicación trazable, registro por llamada, fallos/cancelaciones, persistencia, métricas desconocidas y cuatro estados del agregado mediante transporte de ensayo. Pruebas de fixture no son resultados de benchmark. Evaluación real, tareas largas y Vite/navegador pendientes.
