# SILVANA LAYERS v0.8 — Detach

Actualización acumulativa de React + TypeScript + Vite. Extraer en la raíz junto a package.json; conserva package.json y tsconfig. Sin nuevas dependencias, sin APIs. Estética plateada y distribución anterior sin cambios.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Cargar el caso simulado y seleccionar una afirmación de la respuesta o un nodo del grafo. Abrir **Desprender · espacio de extracción**.
2. Arrastrar la tarjeta de origen (representación de la selección) hacia la zona de extracción. Soltar dentro tras superar 12 px. Confirmar Desprender pieza. También se puede previsualizar por botón o teclado. Soltar fuera o Escape cancela.
3. Seleccionar otro objeto y repetir. El espacio permanece abierto y acumula referencias. Una pieza conserva su etiqueta, superficie, ID de origen, referencias directas y alcance simulado; no se inventan evidencias ni se descompone una frase con varias referencias.
4. Localizar original vuelve a seleccionarlo en las tres superficies; Penetrar abre su inspector; Retirar elimina únicamente la referencia de la colección. Repetir la extracción del mismo origen no crea duplicados.
5. Abrir otra investigación y cargar el caso: su colección es independiente. Volver a la anterior recupera su colección. Salir del ejemplo oculta la colección, volver a cargarlo la recupera. Recargar la aplicación borra el estado de sesión.
6. También se puede seleccionar Desprender en el ensayo gestual v0.6 y confirmar tras la previsualización. El registro local se conecta al mismo espacio.
7. Penetrar y la selección sincronizada anterior siguen funcionando. Enfrentar, Tensar, Fijar y Retomar no se ejecutan cognitivamente aún.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/flowfeel/detach.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .detach-test && node tests/detach.test.cjs && rmdir /s /q .detach-test
npx tsc src/interaction/flowfeel/penetration.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .penetration-test && node tests/penetration.test.cjs && rmdir /s /q .penetration-test
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.9 Confront.
