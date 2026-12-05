# Arquitectura de archivos v0.1

Los siguientes archivos se añaden o reemplazan dentro del proyecto Vite existente. No se modifica package.json.

```text
index.html
src/app/App.tsx
src/features/live-research/LiveResearchSurface.tsx
src/features/reasoning/ReasoningSurface.tsx
src/features/response/ResponseSurface.tsx
src/layouts/AppShell.tsx
src/layouts/InvestigationLayout.tsx
src/main.tsx
src/shared/components/Surface.tsx
src/styles/global.css
src/styles/layout.css
src/styles/tokens.css
docs/
README.md
```

## v0.2 — nuevos archivos
- `src/shared/fixtures/threeSurfaces.ts`: caso sintético con referencias comunes.
- `src/features/response/ResponseExample.tsx`: seis estados del mensaje.
- `src/features/reasoning/ReasoningExample.tsx`: grafo e inspector local.
- `src/features/live-research/OperationExample.tsx`: operaciones e inspector local.
- `src/styles/three-surfaces.css`: estilos aditivos.

## v0.3 — nuevos archivos
- `src/features/investigations/investigation.model.ts`: entidad, acciones y reducer puro.
- `src/features/investigations/InvestigationLibrary.tsx`: creación y apertura mediante tarjetas.
- `src/styles/investigations.css`: estilos aditivos de biblioteca.
- `tests/workspace.test.cjs`: pruebas del reducer compilado con TypeScript.

## v0.4 — nuevos archivos
- `src/layouts/adaptive.model.ts`: estado puro, restricciones de tamaño y cálculo de columnas.
- `src/layouts/AdaptiveWorkspace.tsx`: distribución, separadores de puntero y teclado, contexto de paneles.
- `src/styles/adaptive-workspace.css`: comportamiento responsive y acentos policromáticos.
- `tests/adaptive.test.cjs`: pruebas de contracción, enfoque, restauración y tamaño.

## v0.5 — nuevos archivos
- `src/interaction/selection.model.ts`: referencias explícitas, proyección por superficie y vecindad acotada.
- `src/interaction/SelectionCoordinator.tsx`: contexto React, selección y limpieza.
- `src/interaction/SelectionStatus.tsx`: resumen accesible y referencias vinculadas.
- `src/styles/shared-selection.css`: estados primario y relacionado, indicadores espectrales.
- `tests/selection.test.cjs`: contratos de referencias y selección.
