# SILVANA LAYERS v0.4 — Adaptive Workspace

Entorno experimental de razonamiento. Actualización acumulativa para React + TypeScript + Vite. Extraer en la raíz junto a package.json, preservando package.json y tsconfig. No añade dependencias ni llama a APIs.

```cmd
npm install && npm run build && npm run dev
```

## Probar
1. Cargar el caso de prueba y elegir una etapa de la respuesta.
2. En escritorio amplio, arrastrar los separadores. Con foco de teclado, usar flechas (Shift para pasos mayores), Home/End para límites y Escape para cancelar un arrastre.
3. Contraer una superficie mediante su botón; expandirla de nuevo. Su contenido y etapa se conservan.
4. Enfocar una superficie; salir del enfoque para recuperar la distribución anterior. Restablecer vista recupera las dimensiones originales.
5. Crear investigaciones y alternarlas: la distribución es común al workspace, los inspectores se reinician al cambiar de investigación como en v0.3.
6. Reducir la ventana: los separadores se ocultan y los paneles se reorganizan. Comprobar la paleta plateada y los acentos policromáticos.

No se puede contraer el último panel visible. La distribución vive en memoria de sesión; recargar reinicia la vista. No hay selección cruzada hasta v0.5 ni persistencia durable hasta v0.19.

## Pruebas del modelo (CMD)
```cmd
npx tsc src/layouts/adaptive.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .adaptive-test && node tests/adaptive.test.cjs && rmdir /s /q .adaptive-test
npx tsc src/features/investigations/investigation.model.ts --target ES2022 --module commonjs --strict --skipLibCheck --outDir .workspace-test && node tests/workspace.test.cjs && rmdir /s /q .workspace-test
```

Roadmap: 123 builds, incluida v0.89.1 External Intelligence Benchmark. Siguiente v0.5 Shared Selection.
