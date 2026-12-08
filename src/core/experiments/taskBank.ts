export const categories=['Lógica y cálculo','Código y arquitectura','Síntesis documental','Investigación y evidencia','Decisiones y restricciones','Explicación y comunicación'] as const
export type Category=typeof categories[number]
export interface BenchmarkTask {readonly id:string;readonly category:Category;readonly split:'development'|'holdout';readonly prompt:string;readonly criteria:readonly string[]}
// Each row is an independent task; the last two per category are reserved for evaluation.
const rows:readonly (readonly (readonly [string,string,string,string])[])[]=[
[
['Compara dos algoritmos: A realiza n² operaciones y B realiza 20n. ¿Para qué enteros positivos B realiza menos operaciones? Explica los límites de esta comparación.','Umbral n>20','Igualdad n=20','No inferir latencia real'],
['Una API falla de forma independiente con probabilidad 0.1 por intento. Calcula la probabilidad de éxito en hasta tres intentos y el número esperado de intentos si se detiene al tener éxito.','Éxito 0.999','Esperanza 1.11','Explicitar independencia'],
['Si todos los objetos P son Q y algunos Q son R, ¿se deduce que algún P es R? Construye un contraejemplo finito.','No se deduce','Contraejemplo válido','Distinguir cuantificadores'],
['Dado A→B, A→C, B→D, C→D y duraciones A=2, B=5, C=3, D=1, calcula el tiempo mínimo sin límite de recursos y la ruta crítica.','Tiempo 8','Ruta A-B-D','Explicar concurrencia'],
['Una prueba tiene sensibilidad 90%, especificidad 95% y prevalencia 1%. Calcula la probabilidad de condición dado positivo. Explica la tasa base.','Aproximadamente 15.38%','Bayes correcto','No confundir sensibilidad con valor predictivo'],
['Encuentra todas las soluciones enteras de 3x+5y=1 y demuestra que tu parametrización es exhaustiva.','Una solución particular','Parametrización completa','Prueba de exhaustividad'],
['Demuestra o refuta: la composición de dos funciones inyectivas es inyectiva. Explica si vale el recíproco.','Demostración directa','Recíproco falso en general','Contraejemplo válido'],
['Un sistema registra 40 casos correctos de 50 y otro 80 de 100. Compara proporciones y explica por qué no se puede afirmar que tienen igual rendimiento poblacional.','Ambos 80%','Incertidumbre muestral','No confundir igualdad observada con equivalencia'],
['Reservado: un grafo tiene aristas A→B, B→C, A→D, D→C, C→E. Si se invalida B, distingue dependencias necesarias y alternativas, según si C requiere ambas entradas o solo una.','Caso AND','Caso OR','No invalidar D sin causa'],
['Reservado: una moneda tiene probabilidad p de cara. Observas 3 caras en 4 ensayos independientes. Calcula el estimador de máxima verosimilitud y explica por qué no prueba p=0.75.','MLE 0.75','Verosimilitud','Incertidumbre'],
], [
['Diseña una cola de tareas TypeScript con concurrencia máxima 2, cancelación cooperativa y resultados tardíos descartados. Incluye invariantes y pruebas.','Límite efectivo','Abort y guardia de commit','Pruebas de carreras'],
['Una interfaz React usa setState(count+1) dos veces en un handler. Explica el problema y propón una corrección robusta con ejemplo.','Actualizador funcional','Agrupación de actualizaciones','Ejemplo correcto'],
['Diseña un formato JSON versionado para guardar documentos con referencias internas. Incluye validación de ciclos y migraciones sin pérdida silenciosa.','Versionado','Validación de referencias','Migración y fallo seguro'],
['Propón una arquitectura para un bridge de tres proveedores LLM con secretos de servidor, normalización de errores y costo desconocido.','Secretos fuera del cliente','Contrato común','Null distinto de cero'],
['Un consumidor SSE pierde la conexión tras el evento 17. Diseña un protocolo de recuperación, deduplicación y detección de huecos.','Cursor','Deduplicación','Detección de discontinuidades'],
['Explica cómo evitar que dos tareas asíncronas sobrescriban un snapshot compartido. Incluye un ejemplo de actualización serializada.','Caso de carrera','Commit sobre estado vigente','Validación previa'],
['Diseña un DSL mínimo para grids rectangulares con áreas nombradas y componentes reutilizables. Define sintaxis, errores y renderización.','Gramática concreta','Reglas de conflicto','Ejemplo renderizable'],
['Diseña un motor de comparación estructural de expresiones matemáticas que distinga igualdad sintáctica y equivalencia demostrada.','Representación canónica','Límite de equivalencia','Pruebas y procedencia'],
['Reservado: especifica un sistema de migraciones de checkpoints que conserva el original si la validación de la versión nueva falla.','Atomicidad o estrategia explícita','Versión desconocida','Prueba de recuperación'],
['Reservado: una app recibe dos respuestas de API fuera de orden tras cambiar de proyecto. Diseña la prevención de contaminación entre proyectos.','Identidad de solicitud','Ámbito de proyecto','Pruebas de resultados tardíos'],
], [
['Documento A: el prototipo completó 18 de 20 tareas. B: solo 5 tareas fueron evaluadas independientemente y 4 pasaron. Sintetiza sin confundir los denominadores.','18/20 y 4/5 separados','Límites de evaluación','No generalizar'],
['Notas: coste de entrada $2 por millón de tokens; salida $8; uso 30k entrada y 10k salida. Redacta un informe de coste con cálculo y supuestos.','Costo entrada 0.06','Salida 0.08 y total 0.14','No incluir cargos no informados'],
['Acta A: lanzamiento previsto el 15 de enero si pasan pruebas. Acta B: dos pruebas críticas siguen pendientes y no hay nueva fecha. Resume estado y acciones.','Fecha condicional','Pruebas pendientes','No afirmar retraso confirmado'],
['Texto 1: el motor devuelve texto. Texto 2: el motor guarda entidades tipadas solo en modo local. Explica qué capacidades existen y qué falta integrar.','Separar modos','No atribuir entidades a salida externa','Brecha explícita'],
['Informe A: 10 de 12 tareas correctas, coste $0.40. Informe B: 10 de 12 correctas, coste no informado. Redacta comparación y limitaciones.','Igual precisión observada','Costo B desconocido','No declarar ganador económico'],
['Dos fuentes afirman: una mide tiempo desde petición hasta primer token, otra hasta respuesta completa. Integra ambas mediciones sin equipararlas.','Distinguir métricas','No promediar sin equivalencia','Proponer medición común'],
['Notas de diseño: mantener paneles; añadir control de inspección; no cambiar branding. Produce requisitos y criterios de aceptación.','Respetar paneles','Control nuevo delimitado','Branding intacto'],
['Datos: un estudio usa 100 tareas de código; otro 20 de matemáticas. El primero reporta 82%, el segundo 90%. Explica por qué el ranking no es comparable directamente.','Dominios distintos','Tamaños distintos','Protocolo común'],
['Reservado: A dice 6 eventos generados y 5 recibidos; B dice el observador está desconectado. Resume la situación, sin asumir pérdida definitiva ni estado del motor.','Diferencia de uno','Desconexión no equivale a pérdida','Límite de evidencia'],
['Reservado: un manual exige revisión humana; una nota posterior propone automatizarla pero no está aprobada. Separa requisitos vigentes y propuestas.','Revisión vigente','Propuesta no aprobada','No convertirla en cambio efectivo'],
], [
['Evalúa la afirmación “más llamadas a LLM siempre mejoran la calidad”. Formula hipótesis contrastables, controles y posibles refutaciones.','No aceptar universal','Controles de presupuesto','Criterios de refutación'],
['Diseña un estudio para medir si la recuperación documental mejora respuestas sobre un corpus cerrado. Especifica referencia y evaluación ciega.','Corpus común','Baseline equivalente','Rúbrica ciega'],
['Explica cómo verificar una cifra económica que aparece en un artículo sin fuente. Describe un procedimiento sin inventar enlaces ni cifras.','Fuente primaria','Fecha y unidad','Incertidumbre explícita'],
['Propón un protocolo para comprobar si dos modelos repiten el mismo error por haber usado una fuente común.','Dependencia de fuentes','Verificación independiente','No inferir certeza del consenso'],
['Una herramienta reporta 0 resultados de búsqueda. Distingue ausencia de evidencia y evidencia de ausencia, y propone próximos pasos.','Diferencia epistemológica','Alcance de búsqueda','Próximos pasos'],
['Diseña una comparación de calidad entre respuestas de dos productos de IA que no revelan su costo interno.','Misma petición','Evaluación observable','Costo desconocido'],
['Un modelo cita una fuente que no puedes consultar. ¿Cómo documentarías y verificarías la afirmación?','No inventar verificación','Marcar no accesible','Buscar evidencia independiente'],
['Diseña un experimento de ablación para distinguir el efecto de un operador Challenge del efecto de aumentar tokens.','Control de presupuesto','Variante sin Challenge','Repeticiones'],
['Reservado: plantea cómo evaluar un sistema que genera 20 hipótesis y selecciona la mejor sin usar el conjunto reservado para ajustar reglas.','Separar desarrollo y reserva','Criterios predefinidos','Reportar selección'],
['Reservado: dos resultados se contradicen y sus fechas son distintas. Describe cómo verificar si cambió el mundo o si una fuente es incorrecta.','Fecha de evento','Definiciones comparables','Evidencia independiente'],
], [
['Dispones de 12 horas y tres tareas de 4, 5 y 6 horas. La de 6 depende de la de 4. Propón un plan que maximice tareas completas y declara tu criterio de desempate.','Restricción 12 h','Dependencia válida','Criterio explícito'],
['Compara almacenamiento local y servidor para investigaciones confidenciales. Incluye riesgo, respaldo y límites; no presupongas cifrado.','Riesgos locales','Riesgos servidor','Recomendación condicional'],
['Debes elegir entre modelo barato con 60% de éxito y modelo caro con 90%; faltan precios y costo de fallos. Formula la decisión sin inventar costos.','Datos faltantes','Modelo de costo esperado','No elegir arbitrariamente'],
['Diseña una política de reintentos con máximo tres intentos, errores transitorios y permanentes, y control de gasto.','Clasificación de errores','Tope y presupuesto','No reintentar automáticamente cobros inciertos'],
['Organiza una entrega incremental de una app con requisito de no alterar interfaz sin aprobación. Define tres hitos y pruebas de regresión.','Separar propuesta y ejecución','Hitos verificables','Regresión visual'],
['Un equipo quiere publicar un benchmark, pero tiene solo cinco ensayos piloto. Explica qué conclusiones puede defender y qué debe posponer.','Piloto limitado','No generalizar','Plan de evaluación'],
['Una API limita a 10 peticiones/minuto. Hay 20 operaciones independientes y otras 4 dependientes. Diseña planificación conservadora.','Respetar límite','Dependencias','Manejo de 429'],
['Diseña una decisión reversible para fijar hipótesis sin impedir que nuevas evidencias las refuten.','Estado humano separado','Revisión epistemológica','Liberación reversible'],
['Reservado: hay 100 unidades de presupuesto, dos estrategias con coste desconocido y una con coste máximo 40. Diseña reglas de autorización sin prometer gasto exacto.','No ejecutar costo desconocido sin autorización','Reserva de presupuesto','Medición real'],
['Reservado: una investigación requiere fuentes equivalentes y un proveedor no tiene acceso a ellas. Diseña una comparación que no atribuya al razonamiento la diferencia de acceso.','Control de fuentes','Comparación separada','Límites explícitos'],
], [
['Explica un DAG a un principiante usando una receta con tareas paralelas y dependencias. Incluye un ejemplo y un límite de la analogía.','Analogía coherente','Dependencias claras','Límite'],
['Explica la diferencia entre hipótesis, inferencia y evidencia mediante un caso sencillo sin presentar hipótesis como hechos.','Tres conceptos','Ejemplo consistente','Grado de certeza'],
['Explica por qué conservar referencias no garantiza verdad usando dos afirmaciones que citan la misma fuente.','Referencia no es equivalencia','Verificación','Ejemplo'],
['Describe a un diseñador el concepto de interacción reversible y compromiso deliberado, con dos acciones contrastadas.','Reversibilidad','Compromiso deliberado','Accesibilidad'],
['Explica a un usuario no técnico cómo se recuperan eventos SSE después de una desconexión, sin afirmar que el motor está en servidor.','Cursor','Separación observador/motor','Límite'],
['Representa la probabilidad condicional con un ejemplo de 1000 personas, 1% prevalencia y prueba con 90% sensibilidad y 95% especificidad. Usa frecuencias esperadas.','Frecuencias esperadas','Valor predictivo correcto','Interpretación clara'],
['Redacta una guía de diagnóstico de un error de importación TypeScript entre un export de tipo y uno de valor. Incluye un caso y corrección.','import type','Diferencia runtime','Ejemplo correcto'],
['Explica la diferencia entre costo conocido cero, costo estimado y costo desconocido en una tabla de resultados.','Tres estados distintos','No sumar desconocido como cero','Ejemplo'],
['Reservado: explica por qué una operación completada no implica que una afirmación esté verificada. Usa un operador de normalización como ejemplo.','Contrato de operación','Verdad independiente','Ejemplo local'],
['Reservado: explica a una persona cómo leer un resultado de benchmark ciego, distinguiendo puntuación humana y mediciones objetivas.','Rúbrica subjetiva','Métricas observadas','No generalizar'],
]
]
export const taskBank:readonly BenchmarkTask[]=Object.freeze(rows.flatMap((group,g)=>group.map(([prompt,...criteria],i)=>Object.freeze({id:`T${String(g*10+i+1).padStart(2,'0')}`,category:categories[g],split:i<8?'development' as const:'holdout' as const,prompt:prompt.replace(/^Reservado: /,''),criteria:Object.freeze(criteria)}))))
export const bankVersion='v1'
export const findTask=(id:string)=>taskBank.find(t=>t.id===id)
export const configurations={A:'Modelo nativo, sin herramientas añadidas',B:'Modelo nativo con herramientas y recuperación',C:'Varias llamadas y consolidación',external:'Producto externo · arquitectura no comprobada'} as const
export type Configuration=keyof typeof configurations
export const rubric={accuracy:'Exactitud y soporte de las afirmaciones',coverage:'Cobertura de los requisitos de la tarea',depth:'Profundidad, justificación y límites',coherence:'Coherencia y claridad de la respuesta'} as const
export type Dimension=keyof typeof rubric
export const dimensions=Object.keys(rubric) as Dimension[]
export const scoreAnchors=['Ausente o gravemente incorrecto','Deficiente','Parcial','Sólido con omisiones menores','Completo y bien sustentado'] as const
