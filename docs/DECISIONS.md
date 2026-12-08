# Decisiones

- Aprobado: SILVANA es el producto final; SILVANA LAYERS es el entorno experimental previo.
- Aprobado: React + TypeScript + Vite; tres superficies de una investigación, Flowfeel y No-Form Feel; roadmap de 122 builds con G1/G2/G3.
- Provisional: disposición de escritorio con respuesta central, investigación a la izquierda y razonamiento a la derecha, siguiendo la maqueta de referencia; tokens y pictogramas son neutrales, no branding aprobado.
- No alterar un diseño aprobado sin presentar previamente una propuesta.
- No presentar simulaciones, operaciones inexistentes o estados no respaldados como ejecución real.
- v0.2: contenido experimental opt-in, estilo aditivo sobre los tokens existentes; sin rediseño de distribución, branding ni simulación de ejecución en vivo. Caso de ejemplo ficticio con estados inspeccionables por separado.

- v0.3: SILVANA LAYERS incorpora v0.89.1 External Intelligence Benchmark a petición del usuario; total 123 builds. Se amplía v0.20 para recoger respuestas externas.
- v0.3: investigaciones en memoria de sesión, biblioteca desplegable con tarjetas, sin cambiar distribución ni tokens. La selección local de cada inspector se reinicia al cambiar de investigación; sincronización v0.5, persistencia durable v0.19.

- v0.4: usuario confirma SILVANA LAYERS y aprueba identidad gris plateado, grises oscuros, acentos naranja/morado/azul. Valores hexadecimales y uso de gradientes son primera interpretación visual, sujetos a refinamiento. No se cambia la organización de las tres superficies.
- v0.4: redimensionamiento, contracción, enfoque y restablecimiento son estado de presentación en memoria, no acciones del runtime.
- v0.5: se conserva SILVANA LAYERS mientras se decide entre este nombre y Pairtial Layers. No se cambia el branding de v0.4. Selección de lectura no implica prioridad, bloqueo, inferencia ni verificación. Se limita a referencias directas y un salto de vecindad en el grafo.

- v0.8: colección de referencias local por investigación; se conserva el origen completo de cada pieza, no se fusionan automáticamente selecciones distintas. Se usa una tarjeta de arrastre en el laboratorio existente; no se redefine la distribución ni el branding.

- v0.9: se conserva el nombre provisional y branding existente. El comparador estructural local no sustituye el análisis semántico futuro. Ranuras A/B independientes de la selección primaria y temporales por sesión activa; no se modifica el grafo.

- v0.10: se mantienen nombre provisional y branding. Los umbrales, bandas y pasos son parámetros experimentales de interfaz, no políticas del runtime. No se calculan costos ni tiempos inventados. Registrar no modifica prioridades ni conocimiento. Historial local de un nivel; Retomar completo queda para v0.12.

- v0.11: 900 ms y confirmación al soltar son parámetros experimentales. La alternativa en dos pasos evita exigir destreza motora. Fijación humana es un estado de interacción, no certeza ni bloqueo efectivo del motor. Se preservan branding y disposición. Colección por investigación en memoria.

- v0.12: Retomar no es undo ni replay de runtime. Los puntos recuperan contexto visual y usan una ruta de profundidad validada; límite provisional de 100 entradas por caso activo, sin persistencia. Los perfiles de 120/240/420/0 ms son muestras experimentales, no nuevos valores globales.

- v0.13: contratos puros sin dependencias. Scope de una investigación/revisión, IDs por tipo, origen explícito, eventos contiguos desde 1 y estado cancelled adicional. Estos detalles técnicos son provisionales; no se impone aún una estrategia de persistencia. Retry es un nuevo intento; verified de ejecución no equivale a verdad. No se modifica la interfaz ni la interacción; el adaptador sintético es un puente probado fuera de UI.
- v0.14: plan determinista fijo, ejecución manual síncrona en el navegador, run aislado e in-memory. Tres operadores provisionales no semánticos; diagnóstico en panel live, no respuesta de IA. Cancelación solo pending, retry solo failed. Reloj local; eventos de traza sin replay completo. No cambia branding/layout; controles aditivos de ejecución. No se introduce servidor ni proveedor hasta las siguientes builds.

## v0.15
- Adaptadores REST sin SDK y servidor local Node 22+, con modelos configurados por cuenta, sin valores de modelo pagado por defecto. Se conserva la identidad visual.
- Se separa el ensayo directo del runtime determinista: todavía no se crea una ejecución cognitiva a partir de una respuesta externa. Los límites y el puerto son experimentales. Costo no informado se conserva como null.

## v0.16
- Contratos v1; catálogo cerrado de IDs de Core Contracts con registro extensible por handler compatible. Challenge como primer ensayo textual, separado del runtime síncrono, y petición directa conservada. No convertir texto generado en evidencia ni unidades verificadas. Las categorías de salida planificadas son provisionales. Reutilizar paneles existentes; no modificar distribución ni branding.

## v0.17
- Concurrencia experimental de 1–4 tareas, por defecto 2; ejecución asíncrona en proceso, no hilos de CPU. Se conserva la plaza de una tarea cancelada hasta que su handler termine; no se aceptan sus resultados tardíos.
- Pausar impide nuevos despachos, no interrumpe tareas activas. Retry es manual y solo para fallos. El grafo de diagnóstico es fijo; la clase admite otros planes locales válidos, sujetos a las restricciones de los handlers. No se admite todavía ejecutar operadores con proveedores desde el scheduler, ni se introduce presupuesto de pago implícito.
- Los estados ready/bloqueado son derivados, no nuevos estados del contrato Execution. Los eventos conservan la secuencia por ejecución local, sin afirmar causalidad semántica entre tareas paralelas.

- v0.18: nombre definitivo aprobado por el usuario: Pairtial Layers es el motor y entorno experimental; SILVANA es el producto posterior. Branding y distribución conservados. Variables SILVANA_UI_ORIGINS y cabecera X-Silvana-Bridge se mantienen como compatibilidad técnica, no como marca. Relay local opt-in sobre puerto existente. Límites provisionales 16 ejecuciones, 512 eventos por ejecución, 32 conexiones SSE, heartbeat de 15 s, timeout publicación de 5 s.

## v0.19
- Backend provisional localStorage, separado por origen y con formato v1. Guardado automático de biblioteca; checkpoint explícito y reemplazable por modo e investigación. No se reanuda ejecución ni se almacena información de proveedores. Límites y riesgos en PERSISTENCE_FOUNDATION.md.

- v0.20: banco v1 de 6 áreas, 8+2 tareas por área, reserva no secreta. A/B/C según roadmap maestro, external separado. Rúbrica humana de cuatro dimensiones 0–4, media simple provisional, sin ranking global. Registro global local, captura manual con 200 entradas y límite serializado de 1M caracteres. Campos desconocidos null. Mantener UI existente.

## v0.21
- Primer extractor usa reglas léxicas conservadoras y una ruta generativa optativa. JSON estricto, citas únicas exactas y offsets UTF-16. La categoría propuesta no es un hecho verificado.
- Aceptación humana de fragmentos; solo obligaciones/restricciones literales seleccionadas se materializan como obligaciones abiertas. Inferencias son hipótesis y no se seleccionan por defecto.
- Límite provisional 12 000 unidades UTF-16 de entrada, 80 fragmentos locales, 40 externos y 2048 tokens de salida solicitados desde UI. Snapshot independiente de revisión 0; temporal, sin fusión automática con el runtime.

## v0.22 — Recuperación mínima
Provisional: corpus textual en memoria, puntuación por ganancia léxica marginal por carácter, hasta ocho documentos de 24 000 unidades UTF-16, extractos de 600, presets 2/1200, 4/2400 y 8/4800. No equivale a relevancia semántica, suficiencia de evidencia ni presupuesto de tokens. El ContextPacket conserva el corpus completo para auditar posiciones, pero materializa solo extractos seleccionados. No se altera diseño global ni se conecta recuperación a APIs pagadas.

## v0.23 — Atomización inicial
- Segmentación local léxica (máximo 240 unidades), propuesta externa JSON (máximo 60, 2048 tokens solicitados desde UI). Solo transmite extractos seleccionados previa confirmación. Citas exactas y offsets, paráfrasis excluidas por defecto, categorías propuestas. No inferir verdad ni equivalencia a partir de procedencia. Se mantiene el corpus anterior y todos los requisitos; se permite selección vacía. No modificar UI global.

## v0.24 — Plan inicial
Provisional: coincidencias léxicas sobre citas seleccionadas, Trace, una rama por fragmento (Challenge/Compare/Derive), Verify y Compose. Cuatro niveles topológicos, sin ejecución, sin salidas ficticias ni alteración del diseño global. La ausencia de coincidencia es un límite del corpus, no una prueba de insuficiencia lógica.

## v0.25 — Mensaje semántico inicial
Provisional: seis roles, requisitos y límites obligatorios, cita literal local y propuesta externa opcional, excluida inicialmente; máximo 60 propuestas, 1600 unidades por texto, 2048 tokens solicitados en UI. Referencia válida no implica apoyo semántico. Una llamada generativa no equivale a ejecutar el DAG. No se modifican obligaciones ni diseño global.

## v0.26 — Ensamblaje inicial
- Dos órdenes de roles, sin reescritura. Cada bloque genera un componente materializado de borrador; etiquetas conservadas incluso en TXT.
- Canal de sesión y retirada por propietario de instancia, sin persistencia ni publicación. Mantener layout y branding, añadir únicamente la funcionalidad de ensamblaje en paneles existentes.


## v0.27 — Verification & Intervention
- Auditoría determinista: éxito estructural no implica verdad ni satisfacción; seis códigos de hallazgo. La intervención solo retira propuestas opcionales, conserva citas y obligaciones, requiere preview y confirmación. No se añaden nuevas llamadas ni se altera layout global. Sin persistencia del historial de intervención.

## v0.28 — Decisiones provisionales G1
Piloto con las 12 reservadas existentes; una pareja por tarea, 1×2048 frente a 2×1024 tokens de salida solicitados, orden alternado, selección fija, sin intervención humana post hoc, B con recuperación textual compartida. Umbrales descriptivos Δ≥0.25/4, costo≤1.5×, tiempo parcial≤2×. Se exige modelo reportado equivalente, datos completos y rúbrica. No son criterios científicos acordados ni certificación de G1. Se conserva layout y branding.
