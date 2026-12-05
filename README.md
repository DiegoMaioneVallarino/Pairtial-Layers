# SILVANA LAYERS v0.5 — Shared Selection

Entorno experimental de razonamiento. Actualización acumulativa para React + TypeScript + Vite. Extraer en la raíz junto a package.json, preservando package.json y tsconfig. No añade dependencias ni llama a APIs. Se mantiene el nombre actual hasta decidir el branding.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Cargar el caso de prueba. En Final, pulsar la tarjeta C1: se destacan las operaciones OP3/OP5 y C1, I1 y U1 en el grafo. Seleccionar una frase del texto final también funciona.
2. Seleccionar OP4: U1 y referencias de la respuesta aparecen vinculados. OP1 enlaza las obligaciones de Intención; no tiene nodos directos en el grafo.
3. Cambiar de etapa: los puntos indican etapas con referencias relacionadas. Cambiar el foco, arrastrar divisores, contraer y expandir: la selección continúa y los encabezados indican referencias.
4. Limpiar selección o pulsar otra vez el objeto seleccionado. Probar Tab y Enter/Espacio.
5. Cambiar de investigación o salir del caso: se limpia la selección. Los datos de investigación y la distribución no se alteran. Recargar reinicia la sesión, como antes.
6. Revisar el comportamiento estrecho de v0.4 y la distinción visual primario/relacionado.

Las relaciones proceden de un escenario sintético. Las frases del mensaje final y los ítems de cada etapa se enlazan explícitamente; no hay análisis semántico automático. El grafo muestra referencias y un salto de vecindad, no una prueba lógica. La selección es temporal y no implica que algo esté verificado.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.6 Interaction Foundation.
