# Reasoning Plan — v0.24

Cuarto paso del corte G1. El plan consume un KnowledgePacket confirmado, reconstruido de manera canónica a partir de la atomización anterior. No cambia los documentos, las citas, las unidades ni las obligaciones originales.

## Contrato y reglas
- `ReasoningTarget`: un registro por fragmento seleccionado de la intención, con lectura, obligación (si existe), coincidencias de átomos, incógnitas relacionadas y estado de recuperación original. La asociación usa términos normalizados del texto de intención y de la cita literal del átomo seleccionado. Los átomos de tipo `unknown` se separan de las premisas candidatas. Una ausencia de coincidencias no implica que el problema requiera información externa ni que sea irresoluble.
- `ReasoningStep`: identidad, operador, entradas tipadas existentes, dependencias, objetivos, salida esperada y límite. Todos tienen capacidad `proposed-only`.
- `ReasoningDraft`: KnowledgePacket, objetivos, pasos y niveles topológicos.
- `ReasoningPlan`: borrador canónico confirmado, snapshot que añade una rama y una Operation por paso, sin Execution, Inference, salida materializada ni modificación de obligaciones.

## Plan inicial
1. Trace sobre las unidades de intención y átomos relacionados.
2. Una rama por objetivo/obligación/fragmento seleccionado: Challenge para ausencia de candidatos, incógnita, restricción, lectura inferida o fragmento sin clasificar; Compare para una petición explícita de comparación con al menos dos candidatos; Derive en los otros casos. Son heurísticas, no comprensión semántica. Compare no garantiza comparabilidad.
3. Verify depende de todas las ramas. La salida esperada es una revisión de cobertura y límites; no usa el handler de normalización de v0.14.
4. Compose depende de Verify y prepara la etapa futura Semantic Message.

Las operaciones representan dependencias de trabajo, no dependencias lógicas demostradas. Los cuatro niveles se calculan con Kahn, rechazando identificadores duplicados, dependencias inexistentes y ciclos. Las referencias de entrada son entidades existentes; las salidas todavía no existen, por lo que `outputRefs` es vacío. No se despachan estos operadores al scheduler diagnóstico ni al proveedor. La confirmación humana acepta la estructura del plan, no prueba que sus futuras conclusiones sean verdaderas.

## Prueba de usuario
Con una intención confirmada, añade fuentes, confirma recuperación y atomización. Abre Reasoning Plan y construye el plan. Inspecciona los niveles, selecciona una operación, abre sus entradas y revisa sus referencias. Confirma y abre el JSON; debe conservar obligaciones abiertas y no crear ejecuciones. Retira el KnowledgePacket o cambia la selección de átomos: el panel posterior se desmonta. Prueba con cero fuentes. El estado es temporal.

## Límites
No hay inferencias semánticas, planificación mediante modelos, ejecución cognitiva de este DAG, persistencia del paquete, grafo central actualizado ni comparación experimental de calidad todavía. No se introduce ninguna API ni dependencia. La ruta local es una referencia determinista y provisional para G1. Semantic Message deberá generar contenido fundamentado, explícitamente condicionado por las limitaciones; no puede presentar este plan como prueba de las conclusiones.
