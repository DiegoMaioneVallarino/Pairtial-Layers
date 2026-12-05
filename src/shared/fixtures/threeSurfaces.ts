/** Static, synthetic example. Never derived from a user message or a provider. */
export const stages = [
  { id: 'intent', label: 'Intención', title: '¿Qué queremos resolver?', text: 'Comparar dos diseños de ejecución y recomendar uno para el primer experimento.', items: ['O1 · Comparar las alternativas', 'O2 · Conservar el límite de presupuesto', 'O3 · Explicar la recomendación'] },
  { id: 'blueprint', label: 'Maqueta', title: 'Estructura propuesta', text: 'Tres secciones con un objetivo comunicativo propio.', items: ['S1 · Alternativas', 'S2 · Costo y dependencias', 'S3 · Recomendación condicionada'] },
  { id: 'semantic', label: 'Semántica', title: 'Ideas antes de redactar', text: 'Unidades ficticias de conocimiento, aún sin prosa integrada.', items: ['P1 · A utiliza una sola llamada', 'P2 · B utiliza tres llamadas dependientes', 'C1 · A requiere menos llamadas en este supuesto'] },
  { id: 'argument', label: 'Argumento', title: 'Hilo argumental', text: 'Las premisas P1 y P2 respaldan C1; C1 no demuestra menor costo ni mayor calidad.', items: ['Definir A y B', 'Contrastar el número de llamadas', 'Matizar la conclusión con las incógnitas'] },
  { id: 'materialized', label: 'Redacción', title: 'Componentes redactados', text: 'Ejemplo de tres componentes todavía independientes.', items: ['S1 · A usa una llamada; B usa tres.', 'S2 · Falta medir el costo y la latencia.', 'S3 · A es candidata para la línea base.'] },
  { id: 'final', label: 'Final', title: 'Recomendación de ejemplo', text: 'En el supuesto de este caso, A requiere una llamada y B tres. A es una candidata sencilla para establecer la línea base. No podemos determinar qué opción cuesta menos o razona mejor sin medir tokens, herramientas, calidad y latencia.', items: ['C1 · Menos llamadas, no necesariamente menor costo', 'U1 · Costo y calidad pendientes de medición'] },
] as const

export const operations = [
  { id: 'OP1', name: 'Interpretar petición', operator: 'Understand', status: 'Completada', description: 'Ejemplo de extracción de O1, O2 y O3.', refs: ['O1','O2','O3'] },
  { id: 'OP2', name: 'Atomizar supuestos', operator: 'Atomize', status: 'Completada', description: 'Representa los supuestos P1 y P2 como unidades independientes.', refs: ['P1','P2'] },
  { id: 'OP3', name: 'Comparar diseños', operator: 'Compare', status: 'Completada', description: 'Contrasta el número de llamadas bajo los supuestos ficticios.', refs: ['P1','P2','I1','C1'] },
  { id: 'OP4', name: 'Comprobar costo y calidad', operator: 'Verify', status: 'Pendiente', description: 'Necesitaría mediciones reales; el ejemplo no las proporciona.', refs: ['U1'] },
  { id: 'OP5', name: 'Componer borrador', operator: 'Compose', status: 'Pendiente', description: 'El borrador ilustrativo no equivale a una publicación verificada.', refs: ['C1','U1'] },
] as const

export const nodes = [
  { id: 'P1', kind: 'Premisa', label: 'Diseño A', detail: 'Supuesto ficticio: A usa una llamada.', x: 20, y: 14 },
  { id: 'P2', kind: 'Premisa', label: 'Diseño B', detail: 'Supuesto ficticio: B usa tres llamadas dependientes.', x: 80, y: 14 },
  { id: 'I1', kind: 'Inferencia', label: 'Comparar', detail: 'Comparar 1 con 3 permite concluir que A usa menos llamadas, no que es mejor.', x: 50, y: 41 },
  { id: 'C1', kind: 'Conclusión', label: 'Menos llamadas', detail: 'Conclusión condicional a P1 y P2. No validada por el runtime.', x: 50, y: 67 },
  { id: 'U1', kind: 'Incógnita', label: 'Costo y calidad', detail: 'No hay mediciones reales. No se puede inferir costo o calidad solo con el número de llamadas.', x: 50, y: 91 },
] as const
export const edges = [['P1','I1'],['P2','I1'],['I1','C1'],['C1','U1']] as const
