# SILVANA LAYERS v0.9 — Confront

Actualización acumulativa React + TypeScript + Vite. Extraer en la raíz junto a package.json; conserva package.json y tsconfig. Sin nuevas dependencias, sin APIs. Estética plateada y distribución anterior sin cambios.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Carga el caso simulado, selecciona P1 y abre **Enfrentar · comparador**. Arrastra la representación de la selección a A o usa Acoplar A. El objeto original permanece intacto.
2. Selecciona P2 en el grafo. La primera ranura se conserva al cambiar la selección. Acopla P2 a B. También puedes usar piezas desprendidas de la investigación activa. No es necesario desprenderlas primero.
3. Previsualiza y confirma. Comprueba referencias compartidas y exclusivas, detalles alineados, relaciones explícitas y la diferencia de 2 llamadas bajo los supuestos del caso. Costo, latencia y calidad siguen desconocidos.
4. Compara C1 y U1: aparece un límite, no una premisa. Compara C1 del grafo y el fragmento final relacionado: compartir C1 no demuestra equivalencia. No hay clasificación automática de contradicciones o equivalencias.
5. Intercambia A/B, retira una ranura, cancela preview, limpia la pareja. Soltar fuera o antes de 12 px y Escape cancelan el arrastre. La misma identidad no puede ocupar las dos ranuras. Cerrar y reabrir conserva la comparación durante la investigación activa; cambiar de investigación o salir del ejemplo la reinicia.
6. Localizar vuelve a seleccionar el original; Penetrar abre la profundidad de la pieza. Retirar una pieza del espacio de extracción no altera las referencias que ya fueron acopladas.
7. Alternativas de teclado: usa Acoplar A/B y los botones de preview y confirmación. No hay cambios en el grafo, ni llamadas de API, ni puntuaciones de calidad. El comparador de productos externos se mantiene en v0.89.1.
8. Repite las pruebas de v0.8 (extracción, aislamiento, retorno al original) y v0.7 (profundidad) para comprobar la composición de verbos.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/flowfeel/confront.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .confront-test && node tests/confront.test.cjs && rmdir /s /q .confront-test
npx tsc src/interaction/flowfeel/detach.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .detach-test && node tests/detach.test.cjs && rmdir /s /q .detach-test
npx tsc src/interaction/flowfeel/penetration.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .penetration-test && node tests/penetration.test.cjs && rmdir /s /q .penetration-test
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.10 Stretch.
