# v0.27 — Verification & Intervention

Entrada: ResponseAssembly confirmado. `auditAssembly` reconstruye canónicamente los paquetes y valida el snapshot; rechaza modificaciones. La integridad superada no demuestra verdad, consistencia lógica ni satisfacción. Los campos semantic/factual siempre son not-evaluated.

## Hallazgos
- unassessed-proposal: bloque generativo sin evaluar.
- no-document-reference: propuesta sin referencia a átomos documentales; no implica falsedad.
- source-unverified: cita de fuente, no autenticada ni validada semánticamente.
- target-without-proposal: objetivo sin tesis, afirmación o argumento asociado (asociación no es cobertura semántica).
- obligation-open: requisito abierto.
- plan-not-executed: operaciones propuestas, sin ejecución semántica.

## Intervención
`previewIntervention` reconstruye el mensaje con las propuestas opcionales seleccionadas para retirada, luego materializa el ensamblaje conservando el orden y audita el resultado. No cambia las unidades, evidencias u obligaciones; no llama proveedores ni publica. `confirmIntervention` reconstruye la preview desde el borrador actual y rechaza versiones obsoletas y manipulación. El panel de ensamblaje sustituye el borrador por propietario y referencia de instancia. Cambiar el orden conserva la selección intervenida. Retirar el mensaje superior desmonta el panel y el borrador. Para recuperar propuestas, volver a confirmar el mensaje superior. La intervención no es una mejora demostrada y no es versionado durable.

## Alcance G1
Las siete transformaciones están conectadas manualmente; las operaciones semánticas del plan siguen sin ejecutarse. La ruta local es extractiva. La ruta externa propone bloques mediante una llamada semántica, no ejecuta el DAG. La evaluación competitiva necesita respuestas reales, presupuestos comparables, protocolo de evaluación y datos; G1 no se declara superado por pruebas estructurales. La verificación de hechos, contradicciones, reparación generativa y evaluación de satisfacción quedan pendientes.
