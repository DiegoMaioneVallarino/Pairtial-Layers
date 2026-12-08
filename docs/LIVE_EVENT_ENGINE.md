# Live Event Engine v0.18 — Pairtial Layers

El scheduler de navegador conserva la fuente autoritativa `LocalRun.events`. El relay Node en loopback no ejecuta operadores ni recibe snapshots. El panel muestra el registro local incluso sin servidor, permite filtrar por tipo e inspeccionar cada JSON. La conexión SSE es voluntaria; el contador indica eventos recibidos y validados contra el prefijo original, no estado de ejecución. No se inventa actividad ni se retrasa artificialmente el scheduler.

## Transporte
- `POST /events/:runId` con `X-Silvana-Bridge: 1` y JSON `{events: [...]}`: valida el prefijo completo, rechaza conflictos, añade solo la cola y devuelve la secuencia almacenada. El identificador del run es UUID en UI; el servidor limita a 80 caracteres alfanuméricos, guion y guion bajo.
- `GET /events/:runId?after=N`: EventSource, CORS de origen autorizado, sin cabecera personalizada en GET. `Last-Event-ID` prevalece sobre `after`. Los frames tienen `id: secuencia`, `event: runtime`, `data: JSON`; heartbeat por comentario cada 15 s. Un cursor fuera de rango se rechaza. El cliente comprueba cursor, contenido y ámbito contra el journal local; duplicados son inocuos y los huecos se rechazan.
- La publicación se serializa; la suscripción comienza tras confirmar el prefijo. El relay reproduce la cola y después retransmite nuevos eventos. El cliente puede desconectar y reconectar conservando cursor en el mismo ensayo. El navegador intenta reconexión SSE automáticamente cuando corresponde; ante reinicio del relay, reconectar manualmente republica el prefijo. No ejecuta nuevamente las operaciones.

## Límites y seguridad
Servidor existente en 127.0.0.1:4315, orígenes permitidos; 16 runs en memoria, 512 eventos/run, 32 clientes, máximo 1 MB de cuerpo, publicación con timeout cliente 5 s. Se expulsa un run sin clientes si se alcanza el límite; se cierra el stream ante backpressure. No es autenticación de producción ni auditoría durable. Los metadatos incluyen IDs, estados y timestamps; no texto de intención ni snapshots en este plan. No exponer el puerto a Internet. Se mantienen los nombres técnicos de cabecera y variable de entorno anteriores para compatibilidad. No hay dependencias adicionales.

## Alcance
No se reconstruye un snapshot desde eventos (estos solo contienen referencias y transiciones), ni se alimenta la respuesta o grafo central, ni se retransmite aún Provider Bridge. El scheduler permanece en el navegador. El registro en memoria del relay puede desaparecer; cerrar la investigación descarta el ensayo local. Persistencia es v0.19. No se ha probado la interfaz en navegador ni la compilación completa Vite sin el proyecto base.
