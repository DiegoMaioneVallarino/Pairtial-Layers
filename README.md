# SILVANA LAYERS v0.7 — Penetrate

Entorno experimental de razonamiento. Actualización acumulativa para React + TypeScript + Vite. Extraer en la raíz junto a package.json, preservando package.json y tsconfig. Sin dependencias adicionales ni llamadas a APIs. Nombre provisional sin cambios.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Cargar el caso de prueba y seleccionar C1, una frase o una operación. Pulsar **Penetrar selección** en la cabecera del laboratorio; no requiere abrir el ensayo de gestos.
2. Desde C1, entrar en I1 y después P1 o P2. El origen final es un fragmento del caso simulado, no una fuente independiente. Volver mediante la ruta superior, Subir un nivel o Escape.
3. Entrar en U1 desde C1: la relación es un límite, no una premisa. El recorrido termina en evidencia ausente, porque no hay mediciones reales.
4. Seleccionar OP1 y explorar obligaciones. La selección original y la distribución de paneles no cambian al navegar. Cambiar de selección o investigación descarta la ruta.
5. Abrir el laboratorio y elegir Penetrar. Arrastrar al menos 12 px y soltar; confirmar Abrir profundidad. También funciona con el botón/teclado. Cancelar no abre el inspector. Otros verbos siguen siendo ensayos de contrato o están bloqueados hasta su build.
6. Probar foco visible, teclado, Escape y movimiento reducido. No existe runtime, costo ni verificación real.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/flowfeel/penetration.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .penetration-test && node tests/penetration.test.cjs && rmdir /s /q .penetration-test
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.8 Detach.
