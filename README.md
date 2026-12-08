# SILVANA LAYERS v0.10 — Stretch

Actualización acumulativa React + TypeScript + Vite. Extraer en la raíz junto a package.json; conserva package.json y tsconfig. Sin dependencias adicionales ni APIs. Se mantienen nombre provisional, branding plateado y distribución previa.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Carga el caso simulado. Selecciona U1, OP4 o un fragmento de respuesta con referencia explícita a U1. Abre Tensar. C1 por sí sola no permite tensar. La incógnita objetivo es U1 incluso si el objeto seleccionado contiene varias referencias.
2. Arrastra el control: umbral de 12 px; a 120 px alcanza 100. La distancia radial determina intensidad, no el ángulo. Los anillos y pasos reaccionan al desplazamiento. Soltar por debajo del umbral, cancelar o Escape restaura la intensidad anterior al gesto. Soltar después del umbral prepara preview.
3. Alternativa: deslizador (teclado incluido) y botón Previsualizar esfuerzo. 0–29 ligera (2 pasos), 30–64 contraste (4), 65–100 profunda (6). Cero es el nivel mínimo de exploración, no la ausencia de una solicitud. Los pasos son una plantilla experimental, no operaciones activas.
4. Cancela la preview: la solicitud registrada no cambia. Confirma: se registra un comando local con intensidad, banda, referencia U1 y pasos. Ninguna prioridad o conclusión cambia; costo y latencia futuros son desconocidos; 0 llamadas ejecutadas.
5. Registra otra intensidad y restaura la solicitud anterior. Limpiar retira el registro y su predecesor. La solicitud se conserva al cambiar selección o cerrar/reabrir Tensar; cambiar investigación o salir del ejemplo reinicia el estado. No hay almacenamiento durable.
6. En el laboratorio general el verbo Tensar abre este control; el ensayo genérico no registra intensidad. Repite v0.7–v0.9 para comprobar las demás mecánicas.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/flowfeel/stretch.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .stretch-test && node tests/stretch.test.cjs && rmdir /s /q .stretch-test
npx tsc src/interaction/flowfeel/confront.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .confront-test && node tests/confront.test.cjs && rmdir /s /q .confront-test
npx tsc src/interaction/flowfeel/detach.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .detach-test && node tests/detach.test.cjs && rmdir /s /q .detach-test
npx tsc src/interaction/flowfeel/penetration.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .penetration-test && node tests/penetration.test.cjs && rmdir /s /q .penetration-test
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.11 Pin.
