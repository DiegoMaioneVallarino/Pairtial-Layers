# Development progress

## v0.1 — Application Shell
- Implementado en el paquete: AppShell, layout de tres superficies, componentes independientes, entrada común local, CSS responsive, etiquetas honestas de estado.
- Sin runtime, persistencia, selección compartida ni llamadas API.
- Pruebas en el proyecto del usuario: pendientes hasta instalar y ejecutar.
- Estética de wireframe provisional, sin branding definitivo.
- Próxima versión: v0.2 Three Surfaces.

Entrega 1 de 122; no equivale a validación experimental ni a 1/122 del esfuerzo total.

Comprobación de sintaxis TypeScript/TSX mediante transpileModule: completada en el entorno de preparación. La compilación completa con React y Vite no se ha ejecutado por ausencia de dependencias/proyecto base.

## v0.2 — Three Surfaces
- Conserva el shell y la entrada local de v0.1. Caso de prueba estático opcional, etiquetado como simulado.
- Respuesta: exploración de los seis estados; operaciones: cinco tarjetas y detalle; razonamiento: cinco nodos y cuatro relaciones, selección local.
- El ejemplo comparte referencias estáticas; selección sincronizada, workspace persistente, adaptación de paneles, gestos y runtime siguen pendientes según roadmap.
- Entrega 2 de 122. Validación local de Vite pendiente.

- Comprobación de sintaxis TS/TSX (12 archivos) y referencias del caso sintético: superada. No equivale a una compilación completa de Vite.

## v0.3 — Investigation Workspace
- Entidad con ID, título, intención, borrador y modo de ejemplo; creación y apertura en memoria, sin datos durables.
- Las tres superficies reciben la misma entidad activa. Los casos ficticios siguen etiquetados y no simulan ejecución.
- Biblioteca desplegable con tarjetas; conserva estilos, distribución y comportamiento previo.
- Roadmap ampliado a 123 builds mediante v0.89.1; captura de respuestas externas prevista en v0.20.
- Entrega 3 de 123; siguiente v0.4 Adaptive Workspace.
- TypeScript: compilación estricta del modelo y pruebas del reducer superadas; sintaxis de 14 archivos TS/TSX e imports relativos comprobados. Compilación Vite completa y navegador pendientes (base y dependencias no disponibles).

## v0.4 — Adaptive Workspace
- Cambio de branding aprobado: gris plateado, fondos gris carbón y acentos espectrales naranja, morado y azul. Se conservan las tres superficies y sus funcionalidades.
- Separadores con límites mínimos y control por puntero/teclado, contracción reversible, enfoque y restauración de distribución; contenido montado al ocultar un panel. No se altera el estado cognitivo.
- En ventanas estrechas se reorganizan los paneles y se ocultan separadores. La distribución es común y temporal; no persiste al recargar.
- Pruebas de los modelos adaptativo y de investigaciones superadas mediante TypeScript estricto; 16 archivos TS/TSX sin errores de sintaxis. Build Vite completa y prueba visual en navegador pendientes por ausencia de React y del proyecto base en el entorno.
- Entrega 4 de 123; siguiente v0.5 Shared Selection.

## v0.5 — Shared Selection
- Coordinador de selección compartida, separado del estado cognitivo. Selección por identificadores explícitos desde frases del mensaje final, tarjetas de las seis etapas, nodos y operaciones.
- Selección primaria con acento policromático; referencias relacionadas con contorno discontinuo. El grafo revela una vecindad de un salto; respuesta y operaciones usan coincidencias directas, sin inventar relaciones.
- Indicadores en etapas del mensaje y encabezados de paneles, incluso contraídos. Cambiar etapa, redimensionar, contraer o enfocar no elimina la selección. Limpiar o volver a pulsar el mismo objeto la borra. Cambiar investigación o salir del caso reinicia la selección (no modifica conocimiento ni distribución).
- Se conserva branding de v0.4; posible cambio de nombre a Pairtial Layers pendiente de decisión. No hay APIs ni verificación real.
- Entrega 5 de 123; siguiente v0.6 Interaction Foundation.

- Validación de esta entrega: compilación estricta y pruebas de los tres modelos superadas; 19 archivos TS/TSX sin errores de sintaxis ni imports relativos faltantes. Compilación Vite y comprobación visual en navegador pendientes.

## v0.6 — Interaction Foundation
- Registro tipado de seis verbos, resolución de objetos y referencias desde la selección compartida, elegibilidad provisional y contrato CognitiveInteraction v1 para el laboratorio.
- Laboratorio desplegable dentro del caso simulado. Arrastre con puntero (ratón, táctil, lápiz), umbral experimental de 12 px, feedback espectral de desplazamiento, cancelación por Escape/pointercancel/pérdida de captura, alternativa accesible por botón y teclado.
- Previsualizar y registrar son acciones separadas: el registro local solo genera el objeto de comando en modo commit, no ejecuta la mecánica, ni cambia prioridades, conocimiento o decisiones. Enfrentar y Retomar quedan registrados pero bloqueados hasta contar con selección múltiple y estados recuperables. Los ensayos se descartan al cambiar de selección o cerrar el laboratorio.
- Conserva distribución, identidad visual y nombre provisional de v0.5. Sin dependencias nuevas ni llamadas API. Entrega 6 de 123; siguiente v0.7 Penetrate.

- Validación: pruebas de los cuatro modelos y compilación estricta de los modelos superadas; 21 TS/TSX revisados por sintaxis e imports. Build Vite y navegador pendientes porque no se dispone de las dependencias React del proyecto base.

## v0.7 — Penetrate
- Primera mecánica funcional local: inspector de profundidad para frases, nodos y operaciones del caso simulado. Entrada directa de solo lectura o mediante el contrato de gesto de v0.6.
- Rutas explícitas entre objetos, inferencias, premisas, obligaciones y fragmentos de origen. Se diferencia una referencia, una premisa y un límite; U1 termina en evidencia ausente. Las premisas son sintéticas y no están verificadas por el runtime.
- Navegación reversible con migas, botón de regreso y Escape. La selección original, la distribución y el conocimiento se mantienen; cambiar selección o investigación descarta la ruta. Estilos aditivos en el laboratorio existente; no se modifica el branding.
- Entrega 7 de 123. Sin APIs ni dependencias nuevas. Siguiente v0.8 Detach.

- Validación: cinco modelos compilados en modo estricto y pruebas superadas; 30 objetivos y sus rutas de profundidad comprobados; 23 archivos TS/TSX sin errores de sintaxis ni imports relativos faltantes. Build Vite y prueba visual en navegador pendientes por ausencia de React y del proyecto base.

## v0.8 — Detach
- Espacio de extracción plegable y colección por investigación en memoria de sesión. Arrastre desde la tarjeta de selección con fantasma, umbral de 12 px, zona de destino, preview y confirmación. Soltar fuera, cancelar o Escape no crea piezas. Alternativa de teclado y botón.
- Las piezas son referencias con ID, origen, etiqueta y alcance simulado. Deduplicación por origen; referencias múltiples se mantienen juntas. Localizar original reactiva selección compartida; Penetrar consulta la ruta existente; Retirar no altera conocimiento. Conservación al alternar investigaciones y al salir/reabrir ejemplo; no persiste al recargar.
- Integra el ensayo gestual de v0.6. No habilita composición, bifurcación o verificación real. Conserva estética y distribución. Entrega 8 de 123; siguiente v0.9 Confront.
- Validación: seis modelos compilados en TypeScript estricto y pruebas superadas; extracción de 25 objetos elegibles, 25 archivos TS/TSX revisados por sintaxis e imports. Compilación Vite y prueba visual en navegador pendientes (no se dispone del proyecto base ni sus dependencias React).

## v0.9 — Confront
- Comparador plegable de dos objetos distintos, desde selección o colección local. Acoplamiento por puntero con umbral y zonas A/B; alternativa de botón/teclado. Las ranuras permanecen al cambiar selección; la pareja se reinicia al cambiar investigación o abandonar el ejemplo.
- Preview y commit de CognitiveInteraction con dos referencias validadas, sin costo. Comparación estructural determinista: referencias compartidas/exclusivas, detalles alineados, relaciones directas explícitas entre referencias exclusivas, diferencia numérica del caso P1/P2, límites. No infiere equivalencia, contradicción ni calidad. Localizar y Penetrar operan sobre la identidad original; retirar o intercambiar ranuras no modifica el conocimiento.
- Sin dependencias nuevas, se conserva branding y distribución. Entrega 9 de 123; siguiente v0.10 Stretch.
- Validación: siete modelos compilados en TypeScript estricto y pruebas superadas; 870 parejas ordenadas de 30 objetivos. Sintaxis e imports relativos revisados. Build Vite y prueba visual pendientes por ausencia de React y del proyecto base.

## v0.10 — Stretch
- Control de intensidad radial 0–100, umbral 12 px y saturación 120 px, anillos y pasos propuestos. Alternativa con deslizador y teclado. Tres bandas locales de esfuerzo; no equivalen a certeza, progreso, costo ni prioridad real. Solo referencias explícitas a U1.
- Preview y confirmación del comando tipado StretchCommand; plantilla determinista de 2/4/6 pasos. Revalidación de identidad, investigación, intensidad y plan. Solicitud local y restauración de un nivel anterior. Cancelar preview no altera el registro; cambiar investigación o salir del ejemplo reinicia el estado.
- Sin APIs, scheduler ni nuevas dependencias. Estética y superficies conservadas. Entrega 10 de 123; siguiente v0.11 Pin.
- Validación: ocho modelos compilados en modo estricto y pruebas superadas; 505 combinaciones intensidad/entrada, 10 de 30 objetivos elegibles. 29 TS/TSX sin errores de sintaxis o imports relativos detectados. Build Vite y prueba visual pendientes por ausencia del proyecto base y dependencias React.

## v0.11 — Pin
- Fijar referencias de trabajo mediante pulsación sostenida (900 ms provisionales) y liberación dentro del control. El anillo refleja el tiempo transcurrido, no la certeza. Escape, pulsación corta, salida del control, pérdida de foco o cancelación de puntero interrumpen el gesto. Alternativas: mantener Espacio/Enter o confirmación explícita de dos pasos.
- Contrato PinCommand con método de confirmación; revalida el origen, referencias y la investigación. Colección por investigación, deduplicada por origen y reversible mediante liberación confirmada. Localizar y Penetrar conservan la identidad original. No se fijan operaciones de ejecución.
- La marca human-pinned no es verified, ni bloqueo efectivo de cambios del runtime. Colecciones en memoria durante la sesión, conservadas al alternar investigaciones y al cerrar/reabrir el ejemplo. Sin APIs ni nuevas dependencias. Entrega 11 de 123; siguiente v0.12 Resume & Motion Lab.
- Validación: nueve modelos compilados en TypeScript estricto y pruebas superadas; 25 de 30 objetos elegibles, 700 combinaciones de duración y origen de entrada; sintaxis e imports relativos revisados. Compilación completa Vite y prueba visual pendientes por ausencia del proyecto base y dependencias React.

## v0.12 — Resume & Motion Lab
- Cierra el laboratorio Flowfeel inicial. El coordinador de selección contiene un reducer puro de contexto y rastro: selección, etapa de respuesta, navegación por profundidad, comandos locales confirmados de extracción/comparación/tensión/fijación, puntos de retorno explícitos y recuperaciones. Cada entrada tiene ID monotónico y ámbito de investigación; conserva hasta 100 entradas.
- Retomar previsualiza y recupera selección, etapa y ruta validada del inspector; no repite ni revierte comandos, no restaura las ranuras A/B, distribución ni colecciones. Los contextos de comandos se anclan al primer objetivo. No es un historial íntegro de operaciones: liberaciones, retiradas, cancelaciones y ajustes de interfaz no se registran. Cambiar investigación o abandonar el ejemplo reinicia el rastro, sin modificar las colecciones previamente conservadas.
- Motion Lab: seis muestras cinéticas aisladas y cuatro perfiles provisionales (120/240/420/0 ms), sin cambios en las animaciones existentes. Respeta movimiento reducido. Se conserva el branding y layout aprobados. No hay runtime ni APIs. Entrega 12 de 123; siguiente v0.13 Core Contracts.
- Validación: diez modelos compilados con TypeScript estricto y noUnusedLocals y pruebas superadas; se verificaron recuperación, límites, rutas inválidas, aislamiento y registros de comandos. Sintaxis TS/TSX e imports relativos revisados. Compilación completa Vite y prueba visual pendientes por ausencia de la base y dependencias React.

## v0.13 — Core Contracts
- Primera build de Cognitive Runtime: nueve tipos de entidades, referencias por tipo, ámbito investigación/revisión/origen, presupuesto y uso, contratos de evento y comando. Se separan operación de ejecución, inferencia conjunta de conocimiento, estado epistemológico, validez, fijación humana y publicación.
- Máquina de estados pura con siete estados, control de transiciones y tiempos; retry debe crear nuevo intento. Validación de snapshots tipados: identidades, referencias, ámbito, ciclos de dependencias de operaciones y ramas, premisas/conclusiones, evidencias, tiempos, errores, uso y presupuesto. Validador de metadatos de eventos con secuencia y causalidad local. No es un decodificador de entradas externas, replay ni ejecución real.
- Adaptador de 37 entidades del caso simulado, sin inventar intentos, eventos, costos, fuentes externas ni métricas. No conectado aún a UI. Layout, branding y Flowfeel conservados; solo cambia la etiqueta de versión. Sin dependencias adicionales. Entrega 13 de 123; siguiente v0.14 Local Runtime.
- Validación: 11 suites de modelos compiladas en TypeScript estricto y superadas; 49 pares de estados y 37 entidades comprobadas. 38 TS/TSX revisados por sintaxis e imports relativos. Compilación completa de Vite y pruebas de navegador pendientes por falta del proyecto base y sus dependencias React.

## v0.14 — Local Runtime
- Primer plan local ejecutable: Understand (normalización), Verify (integridad de entrada), Compose (borrador de diagnóstico). Tres operaciones y tres intentos iniciales; 17 eventos al completarse. Scope runtime separado de synthetic-lab. Salidas tipadas, referencias, validación transaccional, estados, tiempos, costo de API cero y errores reales. Sin inferencia semántica, proveedores ni verificación factual.
- Reintento de fallo crea un nuevo intento; cancelación de pendientes bloquea dependientes. El panel de Investigación en vivo ejecuta manualmente cada paso; mantiene intactos la respuesta central, grafo de ejemplo, branding y distribución. Estado en memoria del panel, se descarta al cambiar de investigación/intención o cargar ejemplo. Sin persistencia, scheduler general ni SSE; la traza no es replay completo.
- Validación: 12 suites de modelos compiladas en TypeScript estricto y superadas; pruebas de camino feliz, dependencias, cancelación, fallo, rollback de salidas inválidas, retry y aislamiento. TS/TSX comprobados por sintaxis e imports relativos; compilación Vite y pruebas visuales pendientes por ausencia de proyecto base y dependencias React. Entrega 14 de 123; siguiente v0.15 Provider Bridge.

## v0.15 — Provider Bridge
- Servidor Node 22+ en loopback; catálogo y generación REST para OpenAI, Anthropic y Gemini, y mock determinista sin consumo. Claves y modelos en archivo de entorno ignorado, nunca en cliente. Origen explícito y cabecera de bridge, límite de entrada, una petición concurrente, timeout, sin reintentos automáticos.
- Panel desplegable separado del diagnóstico local, tarjetas de proveedor, límites de salida, previsualización y confirmación antes de llamadas externas. Resultado sin verificar, modelo informado, motivo de finalización, duración, contadores reportados y costo desconocido salvo mock. Últimos 20 éxitos durante el montaje; errores transitorios.
- No conectado aún al scheduler, eventos cognitivos, respuesta central ni grafo. Sin persistencia ni evaluación de calidad. Abort best effort. Valores provisionales: puerto 4315, 60 segundos, 16000 caracteres UTF-16, 100000 bytes, cuatro límites de salida.
- Entrega 15 de 123; siguiente v0.16 Operator Registry. Pruebas de 12 modelos anteriores y bridge HTTP/fixtures superadas. No se realizaron llamadas pagadas; Vite y navegador pendientes.

## v0.16 — Operator Registry
- 13 contratos versionados: tres handlers locales, un ensayo de proveedor Challenge, nueve planificados. El runtime usa el registro para sus tres operaciones sin modificar su plan ni sus 17 eventos. Rechazo de registro duplicado, referencias de entrada incompatibles, salidas fuera de ámbito o de tipo incorrecto, identidades duplicadas, fijación y publicación indebidas.
- Catálogo inspeccionable en Investigación en vivo; modo directo y Challenge en Provider Bridge, con previsualización exacta, confirmación, validación de respuesta, métricas y cancelación local. No se incorpora texto externo al snapshot. Mock es eco, no razonamiento. Sin scheduler general ni persistencia. Branding y distribución conservados.
- Validación: 14 suites superadas (13 anteriores más operadores), 32 combinaciones modo/proveedor/límite con transporte inyectado; sin llamadas pagadas. Vite y navegador pendientes. Entrega 16 de 123; siguiente v0.17 Task Scheduler.

## v0.17 — Task Scheduler
- Coordinador asíncrono local sobre contratos y registro existentes: grafo de dependencias, concurrencia 1–4 (2 por defecto), pausa de nuevos despachos, continuación, cancelación pendiente/activa, reintento de fallos con nueva identidad, registro y commit serializado de resultados. Los trabajos cancelados conservan su plaza hasta terminar; sus resultados tardíos se ignoran. Los dependientes esperan confirmación de todas sus entradas; las ramas independientes pueden continuar ante un fallo.
- Plan diagnóstico de cuatro operaciones: normalizar y medir independientemente; comprobar normalización; componer tras reunir los tres resultados. Sin IA ni APIs. El diagnóstico secuencial de v0.14 conserva sus 17 eventos. El plan nuevo produce 22 eventos en camino feliz. Panel desplegable en Investigación en vivo; no se cambian distribución, branding ni mecánicas Flowfeel.
- Validación: 15 suites superadas, incluida prueba con ejecutores asíncronos controlados, cuatro límites de concurrencia, pausa, fallo, retry, cancelación, resultados tardíos, rollback de duplicados, ciclo y rechazo de operadores no locales. Vite y navegador pendientes por falta de base y dependencias React. Entrega 17 de 123; siguiente v0.18 Live Event Engine.

## v0.18 — Live Event Engine
- Renombrado del entorno a Pairtial Layers, SILVANA reservado para producto posterior. Sin cambios de distribución ni branding cromático. Corrige contador de footer a 18/123.
- Panel del scheduler con filtros, inspección JSON y cursor SSE independiente del registro local. Relay opt-in en servidor Node existente, publicación de prefijo completo idempotente, SSE live y replay por Last-Event-ID o cursor. Validación de secuencia, ámbito, identidad, prefijo y coincidencia con eventos locales. No se envía texto de intención ni snapshot en el plan actual.
- Scheduler sigue en navegador; el servidor solo retransmite metadatos, no es autoridad cognitiva ni almacenamiento durable. Límite 16 runs, 512 eventos/run, 32 clientes; expulsión de run sin clientes al alcanzar capacidad. Reconexión manual republica prefijo si el servidor perdió memoria. Cierre del ensayo pierde el cursor local. Sin reconstrucción de snapshots ni conexión a respuesta central/grafo.
- Entrega 18 de 123; siguiente v0.19 Persistence Foundation.
- Validación: 16 suites superadas; prueba HTTP SSE 10 eventos iniciales y 12 nuevos, replay desde secuencia 19, deduplicación, conflicto, cursor, CORS y aislamiento. TypeScript estricto de modelos y cliente; revisión de sintaxis/imports TS/TSX. Vite y navegador pendientes.

## v0.19 — Persistence Foundation
- Biblioteca guardada automáticamente en localStorage; repositorio versionado y validación de datos. Checkpoints explícitos manual/DAG por investigación, snapshot y journal en un valor JSON, recuperación de solo lectura, confirmación de reemplazo, detección de registro obsoleto y aviso de errores. Sin persistencia de claves, respuestas de proveedores o colecciones Flowfeel. Sin replay ni reanudación. Conserva branding y distribución.
- Validación: 17 suites superadas, 53 TS/TSX revisados por sintaxis/imports. Vite y navegador pendientes. Entrega 19 de 123; siguiente v0.20 Experimental Foundation.

## v0.20 — Experimental Foundation
- Banco de 60 tareas (48 desarrollo / 12 reservadas), seis áreas y criterios específicos. Registro A/B/C conforme al roadmap maestro y categoría externa independiente. Captura manual/archivo TXT, metadatos opcionales, rúbrica 0–4, etiquetas ocultables, contraste y exportación JSON; persistencia global local. No realiza llamadas ni demuestra calidad.
- Entrega 20 de 123; Fase III entregada como infraestructura inicial, aún sin validar APIs reales ni alcanzar SQLite/runtime de servidor del alcance objetivo. Siguiente v0.21 Intent Extraction.
- Validación v0.20: 18 suites superadas (incluidas las 17 anteriores), 56 archivos TS/TSX revisados por sintaxis/imports. Compilación completa Vite y prueba visual pendientes. Sin llamadas externas durante la validación.

## v0.21 — Intent Extraction
- Primer paso G1: extracción léxica local y propuesta estructurada vía bridge externo, citas exactas y únicas para la salida externa, posiciones UTF-16, clasificación revisable, selección y confirmación humana, inferencias no obligatorias, snapshot tipado independiente.
- 19 suites superadas; 60 tareas del banco procesadas localmente con cobertura textual y snapshots válidos; 12 combinaciones proveedor/límite con transporte inyectado. 58 archivos TS/TSX revisados por sintaxis/imports. Sin llamadas reales ni validación de Vite/navegador.
- Entrega 21/123; siguiente v0.22 Minimal Retrieval. El paquete es temporal; no se integra aún con el scheduler ni las superficies centrales.

## v0.22 — Minimal Retrieval
- Segundo paso G1: corpus textual aportado, recuperación léxica por ganancia marginal y presupuesto, trazabilidad de extractos UTF-16, selección y revisión humana, estados de cobertura léxica y ContextPacket con evidencias documentales no verificadas. El paquete de intención y sus obligaciones no se modifican. No ejecuta APIs. Corpus y paquetes temporales.
- Validación: 20 suites superadas (19 anteriores), 144 combinaciones de presupuesto/selección, Unicode, corpus vacío, referencias y rechazo de manipulaciones. Compilación completa Vite y navegador pendientes.
- Entrega 22/123; siguiente v0.23 Knowledge Atomizer.

## v0.23 — Knowledge Atomizer
- Tercer paso G1: ContextPacket confirmado, segmentación local y propuesta mediante proveedores, citas absolutas UTF-16, selección revisable, cobertura por extracto y KnowledgePacket con unidades no verificadas y evidencia de origen. Conserva las obligaciones abiertas. Sin persistencia ni integración con scheduler/grafo.
- Validación: 21 suites superadas, 32 subconjuntos locales y 12 combinaciones proveedor/límite mediante transporte de ensayo. 62 archivos TS/TSX revisados por sintaxis/imports. Sin llamadas externas reales; Vite y navegador pendientes.
- Entrega 23/123; siguiente v0.24 Reasoning Plan.

## v0.24 — Reasoning Plan
- Plan determinista derivado del KnowledgePacket, una rama por fragmento de intención, niveles topológicos y referencias a candidatos e incógnitas; materialización de operaciones propuestas sin ejecución.
- 22 suites de modelo/transporte superadas (32 subconjuntos nuevos), verificación de ciclos, referencias, obligaciones abiertas y contexto vacío. Vite/navegador pendientes.
- Entrega 24/123; siguiente v0.25 Semantic Message.

## v0.25 — Semantic Message
- Quinta transformación G1: significado local extractivo y propuesta generativa por bridge, seis roles, referencias a objetivos y átomos, conservación obligatoria de requisitos y límites; ResponseComponent semánticos de borrador. No ejecuta DAG ni verifica afirmaciones. Paquete temporal y propuestas externas excluidas inicialmente.
- Validación: 23 suites superadas, 32 subconjuntos locales y 12 combinaciones externas de ensayo; 66 TS/TSX revisados por sintaxis/imports. Vite, navegador y APIs reales pendientes.
- Entrega 25/123; siguiente v0.26 Response Assembly.

## v0.26 — Response Assembly
- Ensamblaje determinista del SemanticMessage, conservación de textos, estados, requisitos y referencias; dos órdenes y confirmación explícita.
- Borrador materializado en la superficie Respuesta, inspección y exportación TXT; retiro vinculado al ciclo de vida del paquete.
- Pruebas: 128 combinaciones y fixture externo, 24 suites totales; compilación Vite y navegador pendientes.
- Entrega 26/123; siguiente v0.27 Verification & Intervention.


## v0.27 — Verification & Intervention
- Séptima transformación G1: auditoría canónica del ensamblaje, hallazgos tipados, asociación objetivo/propuesta, referencias documentales y obligaciones abiertas. Retirada selectiva con previsualización, confirmación, rechazo de versiones obsoletas y actualización del borrador central.
- Entrega 27/123; siguiente v0.28 Experimental Gate G1. No se ejecuta el DAG ni se verifica verdad o consistencia semántica. No implica haber superado G1.
- Validación: 25 suites superadas, 64 auditorías locales y tres intervenciones de prueba; 72 TS/TSX revisados por sintaxis/imports. Vite, navegador y APIs reales pendientes.

## v0.28 — Experimental Gate G1
- Entrega 28 de 123: instrumento G1-pilot-v1. Preparación de los 60 diseños, 12 reservadas para agregado. B controlada (1×2048) frente a Layers (2×1024), dos propuestas independientes, unión exacta con procedencia, ensamblaje y auditoría. Registro durable por llamada, errores e interrupciones, métricas nulas, evaluación humana y exportación.
- No confundir entrega de la build con superar G1. El roadmap maestro exige tareas largas y resultados competitivos reales. Este piloto acotado y sus umbrales son provisionales. Sin APIs de pago durante validación ni resultados precargados. DAG semántico no ejecutado; latencia parcial, sin preparación inicial ni espera humana.
- Siguiente v0.29 Multidimensional Intent; analizar resultados G1 antes de ampliar estrategia.
- Validación realizada: 26 suites superadas (25 previas y G1), 60 diseños canónicos, 12 pares reservados con transporte de fixture, tres ramas de veredicto más pendiente, fallos e interrupciones, 74 TS/TSX sin errores de sintaxis/imports relativos. Compilación completa Vite, pruebas visuales y evaluación real pendientes.
