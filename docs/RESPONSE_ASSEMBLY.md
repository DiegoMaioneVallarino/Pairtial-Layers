# v0.26 — Response Assembly

Sexta etapa del circuito G1. El ensamblador consume un SemanticMessage confirmado y lo reconstruye con el validador anterior antes de operar. No ejecuta el DAG ni realiza llamadas a proveedores.

## Contrato y conservación
- `AssemblyDraft`: mensaje de origen, orden, partes y texto exportable. `AssemblyPart`: identidad materializada, identificador semántico, rol, texto exacto, estado, obligatoriedad, objetivos y referencias.
- Dos órdenes estables: respuesta primero (tesis, afirmaciones, argumentos, evidencias, límites, requisitos) y evidencia primero (evidencias antes de tesis/afirmaciones/argumentos). Se preserva el orden interno de cada rol. No hay edición ni eliminación en esta etapa.
- Cada parte conserva texto y estado, incluido `unassessed-proposal`. Las etiquetas de estado y rol acompañan el texto en pantalla y en TXT. Las referencias incluyen el componente semántico padre y sus referencias originales. Una cita no certifica una afirmación.
- `confirmAssembly` reconstruye el borrador, rechaza alteraciones y añade componentes `materialized` con `publication: draft` al snapshot; conserva todas las entidades previas, requisitos abiertos y límites. No genera inferencias ni intentos ficticios. La selección humana no significa verificación factual.

## Integración de interfaz
El panel Response Assembly se monta bajo SemanticMessage confirmado. El usuario elige orden, inspecciona y confirma; el canal AssemblyProvider conecta el borrador con Respuesta. El canal usa propiedad de instancia y retirada en desmontaje; la superficie comprueba investigación, intención exacta y modo no simulado. Retirar el paquete anterior, cambiar investigación/intención, entrar al caso simulado o retirar el ensamblaje elimina la vista del borrador. Contraer una superficie solo oculta su contenido. El orden nuevo retira el borrador anterior hasta confirmarse.

En Respuesta se presentan todos los bloques con su estado, referencias e inspección del conocimiento y sus evidencias, además de snapshot JSON y exportación TXT con etiquetas y referencias internas. Renderizado como texto React, no como HTML ni Markdown ejecutable. Se conservan layout, branding y escenario de prueba. No existe publicación final, persistencia del ensamblaje, selección automática de gráficas, ni verificación semántica. El resultado local es un dossier extractivo, no una solución a preguntas generales. El resultado generativo depende de propuestas previamente seleccionadas en v0.25. Los cambios visuales se limitan al contenido requerido de las superficies existentes.

## Pruebas
`tests/assembly.test.cjs`: 128 combinaciones de selección de átomos, selección de bloques y orden, fixture externo, igualdad del texto, obligatoriedad, referencias, snapshot, ámbito y rechazo de modificaciones. Sin consumo de APIs. Validación visual y compilación Vite completa pendientes.

Siguiente: v0.27 Verification & Intervention, comprobar cobertura estructural y registrar intervenciones sin atribuir certeza semántica automática.
