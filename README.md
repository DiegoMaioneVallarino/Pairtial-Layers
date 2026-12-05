# SILVANA LAYERS v0.1 — Application Shell

SILVANA LAYERS es el entorno experimental para estudiar los alcances del motor de respuestas postcompuestas. SILVANA es el producto resultante.

## Instalación sobre una base Vite React + TypeScript

Extraer el ZIP en la raíz del proyecto existente (junto a package.json). Se reemplazan index.html y src/main.tsx; se añaden los demás archivos. Conservar package.json y tsconfig de Vite. Hacer copia de seguridad si existen cambios propios.

```cmd
npm install && npm run build && npm run dev
```

No requiere dependencias adicionales. No hay API, claves, llamadas remotas, persistencia ni simulación de razonamiento. El compositor permite visualizar una intención local, eliminarla y volver a introducir otra. Al recargar se pierde la intención. El diseño es provisional; los símbolos son wireframes, no branding aprobado.

## Prueba manual
- La ventana muestra En vivo, Respuesta y Razonamiento.
- Escribir texto, pulsar Mostrar intención o Ctrl+Enter; comprobar que aparece en la superficie central y el aviso indica que no se ha enviado a IA.
- Quitar la intención; comprobar que se recupera el estado inicial.
- Verificar que no hay solicitudes a proveedores, y que el botón se desactiva para texto vacío.
- Reducir el ancho de ventana; comprobar que la respuesta ocupa el primer lugar en pantallas estrechas.
- Revisar navegación por teclado.

Siguiente: v0.2 Three Surfaces. No se adelantan selección compartida, gestos ni runtime.
"# Pairtial-Layers" 
