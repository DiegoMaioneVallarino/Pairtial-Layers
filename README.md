# SILVANA LAYERS v0.3 — Investigation Workspace

Entorno experimental de SILVANA. Actualización acumulativa para React + TypeScript + Vite. Extraer en la raíz junto a package.json, preservando package.json y tsconfig. No añade dependencias ni llama a APIs.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Introducir una intención en INV-1. Escribir un segundo texto sin enviarlo.
2. Abrir Investigaciones y crear INV-2. Cargar su caso simulado.
3. Volver a INV-1: se recuperan su intención y su borrador, no el ejemplo de INV-2.
4. Volver a INV-2 y enviar una intención: se cierra el caso simulado sin afectar INV-1.
5. Quitar la intención activa y volver a INV-1. Comprobar que sigue intacta.
6. Revisar teclado y responsive. Recargar: la sesión se reinicia deliberadamente.

Los inspectores locales se reinician al cambiar de investigación; selección cruzada v0.5, persistencia durable v0.19, APIs v0.15. La biblioteca es desplegable y no modifica la distribución de las superficies.

## Prueba del dominio (opcional, desde CMD)
```cmd
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds; se añade v0.89.1 External Intelligence Benchmark antes de G2. v0.20 recopilará respuestas externas. Siguiente v0.4 Adaptive Workspace.
