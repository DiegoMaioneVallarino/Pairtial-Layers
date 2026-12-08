# SILVANA LAYERS v0.13 — Core Contracts

Actualización acumulativa React + TypeScript + Vite. Extraer en la raíz junto a package.json; conserva package.json y tsconfig. Sin dependencias adicionales ni APIs. Nombre provisional y branding plateado conservados.

```cmd
npm install && npm run build && npm run dev
```

## Probar v0.13
La interfaz no cambia salvo la identificación de build. Ejecuta la prueba de contratos para validar el escenario tipado, las referencias y las transiciones. No hay ejecución cognitiva real. Consulta docs/CORE_CONTRACTS.md.

## Regresión v0.12
1. Carga el caso simulado. Selecciona C1, abre Penetrar y entra en I1, P1 y el origen. Abre Retomar y marca un punto.
2. Cambia a U1 y a otra etapa del mensaje. En el historial elige el punto anterior, previsualiza y cancela: no debe cambiar nada. Vuelve a elegirlo y confirma: deben recuperarse la selección, la etapa y la ruta registrada.
3. Desprende una referencia, confirma una comparación, registra una solicitud Tensar y fija una referencia. Verifica que los comandos locales aparecen en el rastro. Retomar un punto anterior no debe retirar piezas, liberar fijaciones, restaurar las ranuras ni ejecutar nuevamente comandos.
4. En Motion Lab elige uno de los seis verbos y un perfil de duración; repite la muestra. Comprueba que la opción sin movimiento y la preferencia de movimiento reducido del sistema suprimen la animación. Son muestras aisladas, no cambios en la cinética real.
5. Cambia de investigación o abandona el ejemplo: el historial se reinicia, igual que la selección compartida; las colecciones anteriores de piezas y fijaciones se conservan según v0.8/v0.11. El historial conserva como máximo 100 entradas por caso activo y no persiste al recargar.
6. Repite las pruebas anteriores descritas en docs/DEVELOPMENT_PROGRESS.md.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/core/contracts/index.ts src/core/contracts/syntheticSnapshot.ts --target ES2022 --module commonjs --strict --noUnusedLocals --skipLibCheck --outDir .contracts-test && node tests/contracts.test.cjs && rmdir /s /q .contracts-test
npx tsc src/interaction/flowfeel/resume.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .resume-test && node tests/resume.test.cjs && rmdir /s /q .resume-test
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

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.14 Local Runtime.
