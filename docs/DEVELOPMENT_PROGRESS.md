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
