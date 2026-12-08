# Local Runtime — v0.14

Primer runtime determinista, puro en sus transiciones y sin dependencias React. Cada ensayo recibe una intención, una identidad de investigación y un identificador único de run. Las identidades de entidades se interpretan dentro de ese ensayo. Scope runtime/revisión 0: no se comparte con el caso synthetic-lab.

- `createLocalRun`: registra rama, intención original, tres operaciones y tres intentos pendientes (8 eventos).
- `stepLocalRun`: elige una operación pendiente cuyas dependencias estén verified, registra running, ejecuta una función local, comprueba el snapshot resultante y registra verified o failed. Las referencias a los outputs previos se incorporan a los inputs antes de ejecutar. Una salida inválida no se publica; conserva el intento fallido sin sus outputs parciales.
- `retryLocalOperation`: solo para failed; crea otro intento, preservando identidad y error del anterior.
- `cancelLocalOperation`: solo pending; no cancela trabajo en curso (síncrono). Dependientes quedan bloqueadas, no se saltan.
- El plan fijo Understand → Verify → Compose normaliza espacios de una intención real, verifica esa normalización y construye un borrador de diagnóstico con longitud en puntos de código. No entiende el significado, no verifica hechos, no produce razonamiento de un modelo. Las observaciones quedan unassessed y la respuesta draft. Verified de ejecución indica aceptación estructural, no verdad.
- Cero tokens de proveedor y costo de API cero; duración local mediante reloj Date.now, resolución de milisegundos, limitada a no retroceder. Reloj inyectable para pruebas. Sin presupuesto aplicado, scheduler general, transporte, streaming, cancelación en curso, decodificación externa ni registro persistente. El stream es una traza de registros y transiciones, no un event store suficiente para replay.
- Interfaz: panel aditivo en Investigación en vivo, sin modificar branding, paneles ni Flowfeel. El usuario prepara y ejecuta manualmente un paso a la vez. El caso simulado conserva sus componentes originales. El diagnóstico se presenta en el panel local, no como respuesta central. Cambiar investigación/intención o abandonar el panel descarta el ensayo; no se guardan runs anteriores. Los fallos se ensayan por inyección en tests, no se inventan errores en la interfaz.

Siguiente: v0.15 Provider Bridge. El puente de proveedor deberá estar fuera del cliente para no exponer secretos; esta build no define todavía el mecanismo de servidor ni las API keys.
