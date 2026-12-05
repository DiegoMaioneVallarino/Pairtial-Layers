# SILVANA LAYERS v0.6 — Interaction Foundation

Entorno experimental de razonamiento. Actualización acumulativa para React + TypeScript + Vite. Extraer en la raíz junto a package.json, preservando package.json y tsconfig. Sin dependencias adicionales ni llamadas a APIs. Nombre provisional sin cambios.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Cargar el caso de prueba y seleccionar C1, una frase o una operación. Abrir laboratorio Flowfeel debajo del resumen de selección.
2. Elegir Penetrar. Arrastrar el tirador al menos 12 px y soltar. El anillo muestra desplazamiento; si se vuelve debajo del umbral antes de soltar no se crea una previsualización.
3. Cancelar con Escape o botón. Repetir con teclado (Tab, Enter/Espacio) o Previsualizar sin arrastrar. Registrar ensayo muestra el comando JSON local en modo commit; no cambia el objeto.
4. Seleccionar U1 y probar Tensar. Enfrentar y Retomar explican por qué aún están bloqueados. Los otros verbos son ensayos de contrato, no mecánicas completas.
5. Cambiar de objeto/investigación o cerrar laboratorio: se descarta el ensayo. Comprobar que la selección cruzada, el redimensionamiento y la biblioteca anteriores siguen funcionando.
6. El caso es ficticio. No existe runtime, costo ni verificación real. El laboratorio no ejecuta comandos fuera del escenario.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/interaction/flowfeel/interaction.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .interaction-test && node tests/interaction.test.cjs && rmdir /s /q .interaction-test
npx tsc src/interaction/selection.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .selection-test && node tests/selection.test.cjs && rmdir /s /q .selection-test
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.7 Penetrate.
