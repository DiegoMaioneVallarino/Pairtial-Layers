# SILVANA LAYERS v0.11 — Pin

Actualización acumulativa React + TypeScript + Vite. Extraer en la raíz junto a package.json; conserva package.json y tsconfig. Sin dependencias adicionales ni APIs. Nombre provisional y branding plateado conservados.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Carga el caso simulado y selecciona C1 o un fragmento de respuesta. Abre Fijar. Las operaciones de ejecución no son elegibles.
2. Pulsa y suelta antes de 900 ms: no se fija. Mantén hasta completar el anillo y suelta dentro del control: aparece la referencia fijada. Salir del control, Escape, pérdida de foco, cancelación de puntero o cambio de selección interrumpen el gesto.
3. Prueba manteniendo Espacio/Enter o usando la alternativa de dos pasos. La confirmación no equivale a verificación. Repetir el mismo origen no duplica la pieza.
4. Fija otra referencia. Localiza o Penetra una pieza. Liberar pide confirmación y retira la referencia de trabajo sin cambiar el original.
5. Cambia de investigación y regresa: la colección se conserva durante la sesión, incluso al salir/reabrir el ejemplo. Recargar la aplicación elimina el registro. Ningún comando protege aún las revisiones del futuro runtime ni ejecuta APIs.
6. Repite las pruebas de las mecánicas anteriores descritas en docs/DEVELOPMENT_PROGRESS.md.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/flowfeel/pin.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .pin-test && node tests/pin.test.cjs && rmdir /s /q .pin-test
npx tsc src/interaction/flowfeel/stretch.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .stretch-test && node tests/stretch.test.cjs && rmdir /s /q .stretch-test
npx tsc src/interaction/flowfeel/confront.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .confront-test && node tests/confront.test.cjs && rmdir /s /q .confront-test
npx tsc src/interaction/flowfeel/detach.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .detach-test && node tests/detach.test.cjs && rmdir /s /q .detach-test
npx tsc src/interaction/flowfeel/penetration.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .penetration-test && node tests/penetration.test.cjs && rmdir /s /q .penetration-test
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.12 Resume & Motion Lab.
