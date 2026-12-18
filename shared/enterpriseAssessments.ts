import type { ItemOption, TestDefinition } from "./psychometrics.js";

const likertOptions: ItemOption[] = [
  { label: "Totalmente en desacuerdo", value: 1 },
  { label: "En desacuerdo", value: 2 },
  { label: "Ni de acuerdo ni en desacuerdo", value: 3 },
  { label: "De acuerdo", value: 4 },
  { label: "Totalmente de acuerdo", value: 5 },
];

const performanceConfig = (construct: string, version = "pilot-0.2") => ({
  lowMax: 39,
  mediumMax: 69,
  referenceLabel: "Índice de desempeño sin baremo",
  version,
  mode: "performance" as const,
  evidenceStatus: "pilot" as const,
  construct,
  source: "Reactivos originales de Psicometria 369; requiere estudio de validación con la población objetivo.",
});

const situationalConfig = (construct: string, version = "pilot-0.2") => ({
  lowMax: 39,
  mediumMax: 69,
  referenceLabel: "Índice de juicio situacional sin baremo",
  version,
  mode: "situational" as const,
  evidenceStatus: "pilot" as const,
  construct,
  source: "Escenarios originales de Psicometria 369; las claves requieren validación con expertos y muestra ocupacional.",
});

export const ENTERPRISE_TESTS: TestDefinition[] = [
  {
    code: "RL_PILOT_01",
    name: "Razonamiento lógico y solución de problemas — Piloto",
    category: "reasoning",
    audience: "todos",
    durationMinutes: 12,
    instructions: "Analiza cada problema y selecciona la única respuesta que se deriva de la información disponible. Trabaja con precisión; no necesitas conocimientos técnicos especializados.",
    scoringConfig: performanceConfig("Razonamiento inductivo, deductivo y secuencial"),
    dimensions: [
      { id: "secuencial", name: "Razonamiento secuencial", description: "Identificación de reglas y patrones ordenados." },
      { id: "deductivo", name: "Razonamiento deductivo", description: "Obtención de conclusiones válidas a partir de premisas." },
      { id: "resolucion", name: "Solución de problemas", description: "Organización de restricciones para elegir una solución." },
    ],
    items: [
      { id: "rl_01", dimensionId: "secuencial", prompt: "¿Qué número continúa la serie 3, 6, 12, 24, ...?", type: "single_choice", options: [{ label: "30", value: 0 }, { label: "36", value: 0 }, { label: "48", value: 1 }, { label: "54", value: 0 }] },
      { id: "rl_02", dimensionId: "secuencial", prompt: "¿Qué elemento continúa la secuencia A1, C2, E3, G4, ...?", type: "single_choice", options: [{ label: "H5", value: 0 }, { label: "I5", value: 1 }, { label: "I4", value: 0 }, { label: "J5", value: 0 }] },
      { id: "rl_03", dimensionId: "secuencial", prompt: "¿Qué número falta? 2, 5, 11, 23, __, 95.", type: "single_choice", options: [{ label: "35", value: 0 }, { label: "46", value: 0 }, { label: "47", value: 1 }, { label: "48", value: 0 }] },
      { id: "rl_04", dimensionId: "secuencial", prompt: "Una señal alterna rojo, azul, azul, rojo, azul, azul. ¿Cuál es el octavo color?", type: "single_choice", options: [{ label: "Rojo", value: 0 }, { label: "Azul", value: 1 }, { label: "Verde", value: 0 }, { label: "No se puede saber", value: 0 }] },
      { id: "rl_05", dimensionId: "deductivo", prompt: "Todos los lotes liberados fueron inspeccionados. El lote 18 fue liberado. ¿Qué conclusión es válida?", type: "single_choice", options: [{ label: "El lote 18 fue inspeccionado", value: 1 }, { label: "Todos los lotes inspeccionados fueron liberados", value: 0 }, { label: "El lote 18 no tuvo defectos", value: 0 }, { label: "Ningún lote fue rechazado", value: 0 }] },
      { id: "rl_06", dimensionId: "deductivo", prompt: "Ninguna tarea crítica se ejecuta sin autorización. La tarea X se ejecutó sin autorización. ¿Qué se puede concluir?", type: "single_choice", options: [{ label: "La tarea X no era crítica", value: 1 }, { label: "La tarea X era urgente", value: 0 }, { label: "La autorización fue verbal", value: 0 }, { label: "La regla no se aplica", value: 0 }] },
      { id: "rl_07", dimensionId: "deductivo", prompt: "Algunos supervisores son instructores. Todos los instructores están certificados. ¿Qué afirmación es necesariamente verdadera?", type: "single_choice", options: [{ label: "Todos los supervisores están certificados", value: 0 }, { label: "Algunos supervisores están certificados", value: 1 }, { label: "Ningún certificado es supervisor", value: 0 }, { label: "Todos los certificados son instructores", value: 0 }] },
      { id: "rl_08", dimensionId: "deductivo", prompt: "Si una orden está incompleta, no puede cerrarse. La orden 27 fue cerrada. ¿Qué debe ser cierto?", type: "single_choice", options: [{ label: "La orden 27 estaba completa", value: 1 }, { label: "La orden 27 era prioritaria", value: 0 }, { label: "La orden 27 no fue revisada", value: 0 }, { label: "Todas las órdenes estaban completas", value: 0 }] },
      { id: "rl_09", dimensionId: "resolucion", prompt: "Ana debe trabajar antes que Bruno y Bruno antes que Carla. ¿Qué orden cumple la condición?", type: "single_choice", options: [{ label: "Carla, Ana, Bruno", value: 0 }, { label: "Bruno, Carla, Ana", value: 0 }, { label: "Ana, Bruno, Carla", value: 1 }, { label: "Bruno, Ana, Carla", value: 0 }] },
      { id: "rl_10", dimensionId: "resolucion", prompt: "Hay tres tareas: X tarda 20 min, Y 35 min y Z 15 min. X debe terminar antes de Y. ¿Cuál es el menor tiempo total si se ejecutan una tras otra?", type: "single_choice", options: [{ label: "55 min", value: 0 }, { label: "60 min", value: 0 }, { label: "70 min", value: 1 }, { label: "75 min", value: 0 }] },
      { id: "rl_11", dimensionId: "resolucion", prompt: "Un reporte requiere firma de Calidad y después aprobación de Operaciones. ¿Qué acción es válida?", type: "single_choice", options: [{ label: "Aprobar y luego solicitar la firma", value: 0 }, { label: "Solicitar la firma y luego la aprobación", value: 1 }, { label: "Omitir ambas si existe urgencia", value: 0 }, { label: "Realizar ambas en cualquier orden", value: 0 }] },
      { id: "rl_12", dimensionId: "resolucion", prompt: "Cuatro personas cubren cuatro puestos distintos. Luis no puede estar en recepción y Marta debe estar en almacén. ¿Cuál asignación respeta ambas condiciones?", type: "single_choice", options: [{ label: "Luis-recepción, Marta-almacén", value: 0 }, { label: "Luis-calidad, Marta-almacén", value: 1 }, { label: "Luis-almacén, Marta-calidad", value: 0 }, { label: "Luis-recepción, Marta-calidad", value: 0 }] },
    ],
  },
  {
    code: "AT_PILOT_01",
    name: "Atención, precisión y seguimiento de instrucciones — Piloto",
    category: "reasoning",
    audience: "operativo",
    durationMinutes: 9,
    instructions: "Compara códigos, cantidades e instrucciones. Selecciona la respuesta exacta y evita responder por aproximación.",
    scoringConfig: performanceConfig("Atención selectiva, precisión y control de errores"),
    dimensions: [
      { id: "comparacion", name: "Comparación precisa", description: "Detección de diferencias pequeñas entre códigos y registros." },
      { id: "instrucciones", name: "Seguimiento de instrucciones", description: "Aplicación exacta de reglas breves de trabajo." },
      { id: "control", name: "Control de errores", description: "Verificación de cantidades, secuencias y consistencia." },
    ],
    items: [
      { id: "at_01", dimensionId: "comparacion", prompt: "¿Cuál código es idéntico a MX7-2049-QB?", type: "single_choice", options: [{ label: "MX7-2409-QB", value: 0 }, { label: "MX7-2049-QB", value: 1 }, { label: "MX7-2049-OB", value: 0 }, { label: "MXI-2049-QB", value: 0 }] },
      { id: "at_02", dimensionId: "comparacion", prompt: "¿Qué registro es diferente de los demás?", type: "single_choice", options: [{ label: "A-55821", value: 0 }, { label: "A-55821", value: 0 }, { label: "A-58521", value: 1 }, { label: "A-55821", value: 0 }] },
      { id: "at_03", dimensionId: "comparacion", prompt: "Compara 3B8D6F y 3B8D6F. ¿Cuántas diferencias hay?", type: "single_choice", options: [{ label: "0", value: 1 }, { label: "1", value: 0 }, { label: "2", value: 0 }, { label: "3", value: 0 }] },
      { id: "at_04", dimensionId: "comparacion", prompt: "¿Cuál etiqueta coincide con LOTE-09/26-A17?", type: "single_choice", options: [{ label: "LOTE-09/26-A71", value: 0 }, { label: "LOTE-09/26-A17", value: 1 }, { label: "LOTE-09/62-A17", value: 0 }, { label: "LOTE-09-26-A17", value: 0 }] },
      { id: "at_05", dimensionId: "instrucciones", prompt: "Regla: si el indicador está en amarillo, registra el dato y avisa al supervisor. Está en amarillo. ¿Qué haces?", type: "single_choice", options: [{ label: "Sólo registrar", value: 0 }, { label: "Sólo avisar", value: 0 }, { label: "Registrar y avisar", value: 1 }, { label: "Detener definitivamente el equipo", value: 0 }] },
      { id: "at_06", dimensionId: "instrucciones", prompt: "Regla: marca R si el valor es menor que 20 y S si es 20 o mayor. ¿Cómo marcas el valor 20?", type: "single_choice", options: [{ label: "R", value: 0 }, { label: "S", value: 1 }, { label: "R y S", value: 0 }, { label: "Sin marca", value: 0 }] },
      { id: "at_07", dimensionId: "instrucciones", prompt: "Instrucción: revisa primero el sello, después el peso y al final registra. ¿Cuál es el segundo paso?", type: "single_choice", options: [{ label: "Registrar", value: 0 }, { label: "Revisar el peso", value: 1 }, { label: "Revisar el sello", value: 0 }, { label: "Liberar el producto", value: 0 }] },
      { id: "at_08", dimensionId: "instrucciones", prompt: "Sólo se acepta una pieza si A=correcto y B=correcto. A es correcto y B es incorrecto. ¿Qué corresponde?", type: "single_choice", options: [{ label: "Aceptar", value: 0 }, { label: "Revisar después", value: 0 }, { label: "No aceptar", value: 1 }, { label: "Cambiar la regla", value: 0 }] },
      { id: "at_09", dimensionId: "control", prompt: "El registro indica 12 cajas con 24 piezas cada una. ¿Cuántas piezas deben existir?", type: "single_choice", options: [{ label: "248", value: 0 }, { label: "268", value: 0 }, { label: "288", value: 1 }, { label: "298", value: 0 }] },
      { id: "at_10", dimensionId: "control", prompt: "Una lista contiene los folios 101, 102, 103, 105 y 106. ¿Cuál falta?", type: "single_choice", options: [{ label: "100", value: 0 }, { label: "104", value: 1 }, { label: "105", value: 0 }, { label: "107", value: 0 }] },
      { id: "at_11", dimensionId: "control", prompt: "Se registraron 48 unidades buenas y 3 rechazadas. El total reportado es 50. ¿Cuál es el error?", type: "single_choice", options: [{ label: "Falta una unidad en el total", value: 1 }, { label: "Sobran tres unidades", value: 0 }, { label: "No existe error", value: 0 }, { label: "Faltan dos unidades buenas", value: 0 }] },
      { id: "at_12", dimensionId: "control", prompt: "Un turno inicia a las 07:00 y termina a las 15:30 con 30 minutos de descanso. ¿Cuánto tiempo efectivo se registra?", type: "single_choice", options: [{ label: "7 h 30 min", value: 0 }, { label: "8 h", value: 1 }, { label: "8 h 30 min", value: 0 }, { label: "9 h", value: 0 }] },
    ],
  },
  {
    code: "RM_PILOT_01",
    name: "Razonamiento mecánico básico — Piloto",
    category: "reasoning",
    audience: "operativo",
    durationMinutes: 10,
    instructions: "Resuelve situaciones básicas de fuerza, movimiento, herramientas y transmisión mecánica. No se evalúan marcas ni procedimientos de una planta específica.",
    scoringConfig: performanceConfig("Comprensión mecánica aplicada a tareas operativas"),
    dimensions: [
      { id: "fuerza_movimiento", name: "Fuerza y movimiento", description: "Comprensión de relaciones simples de fuerza, equilibrio y movimiento." },
      { id: "mecanismos", name: "Mecanismos", description: "Comprensión funcional de engranes, poleas y palancas." },
      { id: "aplicacion", name: "Aplicación técnica", description: "Elección de acciones mecánicas básicas y seguras." },
    ],
    items: [
      { id: "rm_01", dimensionId: "fuerza_movimiento", prompt: "Para mover la misma carga por una rampa, ¿qué rampa requiere menos fuerza?", type: "single_choice", options: [{ label: "La más corta y empinada", value: 0 }, { label: "La más larga y de menor inclinación", value: 1 }, { label: "Ambas requieren siempre la misma fuerza", value: 0 }, { label: "La que tenga más altura", value: 0 }] },
      { id: "rm_02", dimensionId: "fuerza_movimiento", prompt: "Si aumenta la fricción entre dos superficies, para deslizar el mismo objeto se necesita:", type: "single_choice", options: [{ label: "Menos fuerza", value: 0 }, { label: "La misma fuerza", value: 0 }, { label: "Más fuerza", value: 1 }, { label: "Ninguna fuerza", value: 0 }] },
      { id: "rm_03", dimensionId: "fuerza_movimiento", prompt: "Dos cajas iguales se apilan. Comparado con una sola caja, el peso total sobre el piso es:", type: "single_choice", options: [{ label: "La mitad", value: 0 }, { label: "El doble", value: 1 }, { label: "El mismo", value: 0 }, { label: "Cero", value: 0 }] },
      { id: "rm_04", dimensionId: "fuerza_movimiento", prompt: "Un objeto está equilibrado en una balanza. Si se añade peso a un lado, ese lado:", type: "single_choice", options: [{ label: "Sube", value: 0 }, { label: "Baja", value: 1 }, { label: "Permanece igual", value: 0 }, { label: "Gira sin bajar", value: 0 }] },
      { id: "rm_05", dimensionId: "mecanismos", prompt: "Dos engranes están en contacto. Si el primero gira a la derecha, el segundo gira:", type: "single_choice", options: [{ label: "A la derecha", value: 0 }, { label: "A la izquierda", value: 1 }, { label: "En ambos sentidos", value: 0 }, { label: "No gira", value: 0 }] },
      { id: "rm_06", dimensionId: "mecanismos", prompt: "En una palanca, alejar el punto donde aplicas fuerza del apoyo normalmente permite:", type: "single_choice", options: [{ label: "Usar menos fuerza", value: 1 }, { label: "Usar más fuerza", value: 0 }, { label: "Eliminar el peso", value: 0 }, { label: "Cambiar la masa del objeto", value: 0 }] },
      { id: "rm_07", dimensionId: "mecanismos", prompt: "Una polea fija sencilla cambia principalmente:", type: "single_choice", options: [{ label: "El peso de la carga", value: 0 }, { label: "La dirección de la fuerza", value: 1 }, { label: "La masa de la cuerda", value: 0 }, { label: "La altura máxima", value: 0 }] },
      { id: "rm_08", dimensionId: "mecanismos", prompt: "Un engrane pequeño impulsa uno grande. El engrane grande normalmente gira:", type: "single_choice", options: [{ label: "Más rápido", value: 0 }, { label: "Más lento", value: 1 }, { label: "A la misma velocidad siempre", value: 0 }, { label: "Sin fuerza", value: 0 }] },
      { id: "rm_09", dimensionId: "aplicacion", prompt: "Una tuerca está muy apretada. Sin cambiar la tuerca, ¿qué herramienta facilita aplicar mayor torque?", type: "single_choice", options: [{ label: "Una llave de mango más largo", value: 1 }, { label: "Una llave de mango más corto", value: 0 }, { label: "Una regla flexible", value: 0 }, { label: "Un destornillador pequeño", value: 0 }] },
      { id: "rm_10", dimensionId: "aplicacion", prompt: "Una banda de transmisión se desliza repetidamente. Antes de ajustar, la acción correcta es:", type: "single_choice", options: [{ label: "Tocarla mientras funciona", value: 0 }, { label: "Aumentar la velocidad", value: 0 }, { label: "Detener y aislar la energía según el procedimiento", value: 1 }, { label: "Aplicar aceite con el equipo en marcha", value: 0 }] },
      { id: "rm_11", dimensionId: "aplicacion", prompt: "Si una pieza metálica se calienta, normalmente tiende a:", type: "single_choice", options: [{ label: "Contraerse", value: 0 }, { label: "Expandirse", value: 1 }, { label: "Perder toda su masa", value: 0 }, { label: "Volverse aislante", value: 0 }] },
      { id: "rm_12", dimensionId: "aplicacion", prompt: "Para comprobar una medida con precisión, lo más apropiado es:", type: "single_choice", options: [{ label: "Estimar a simple vista", value: 0 }, { label: "Usar el instrumento calibrado indicado", value: 1 }, { label: "Comparar con cualquier pieza", value: 0 }, { label: "Medir sólo si existe un defecto", value: 0 }] },
    ],
  },
  {
    code: "SO_PILOT_01",
    name: "Juicio de seguridad y confiabilidad operativa — Piloto",
    category: "competency",
    audience: "operativo",
    durationMinutes: 10,
    instructions: "Lee cada situación y elige la respuesta más efectiva y segura. Las opciones representan distintos niveles de juicio; selecciona lo que realmente harías.",
    scoringConfig: situationalConfig("Juicio ante riesgos, procedimientos y comunicación operativa"),
    dimensions: [
      { id: "riesgo", name: "Identificación y control del riesgo", description: "Reconocimiento de peligros y elección de controles inmediatos." },
      { id: "procedimiento", name: "Disciplina de proceso", description: "Respeto por estándares, bloqueo, calidad y trazabilidad." },
      { id: "comunicacion", name: "Comunicación operativa", description: "Escalamiento oportuno y coordinación ante desviaciones." },
    ],
    items: [
      { id: "so_01", dimensionId: "riesgo", prompt: "Detectas una guarda floja en una máquina que aún funciona. ¿Qué haces?", type: "single_choice", options: [{ label: "Continúo hasta terminar el lote", value: 0 }, { label: "La acomodo con la máquina en movimiento", value: 0 }, { label: "Detengo de forma segura y reporto según el procedimiento", value: 3 }, { label: "Aviso al siguiente turno para que la revise", value: 1 }] },
      { id: "so_02", dimensionId: "riesgo", prompt: "Encuentras líquido en un pasillo de tránsito. ¿Cuál es la mejor respuesta?", type: "single_choice", options: [{ label: "Rodearlo y seguir", value: 0 }, { label: "Señalizar, contener el riesgo y solicitar limpieza", value: 3 }, { label: "Esperar a que alguien más lo reporte", value: 0 }, { label: "Limpiarlo sin revisar qué sustancia es", value: 1 }] },
      { id: "so_03", dimensionId: "riesgo", prompt: "Una tarea requiere equipo de protección que no está disponible. ¿Qué haces?", type: "single_choice", options: [{ label: "Improviso una protección", value: 1 }, { label: "Realizo sólo la mitad", value: 0 }, { label: "No inicio y escalo la falta del equipo", value: 3 }, { label: "Pido a otra persona que la haga", value: 0 }] },
      { id: "so_04", dimensionId: "riesgo", prompt: "Escuchas un ruido anormal en un equipo. La producción va retrasada. ¿Qué haces?", type: "single_choice", options: [{ label: "Aumento la velocidad para recuperar tiempo", value: 0 }, { label: "Aplico el protocolo de paro/revisión y aviso", value: 3 }, { label: "Espero a que el ruido aumente", value: 0 }, { label: "Lo anoto para el final del turno", value: 1 }] },
      { id: "so_05", dimensionId: "procedimiento", prompt: "Una pieza no cumple una medida, pero la diferencia parece pequeña. ¿Qué haces?", type: "single_choice", options: [{ label: "La mezclo con las piezas buenas", value: 0 }, { label: "La identifico y sigo el proceso de no conformidad", value: 3 }, { label: "Corrijo el registro para que coincida", value: 0 }, { label: "Pregunto informalmente si puede pasar", value: 1 }] },
      { id: "so_06", dimensionId: "procedimiento", prompt: "Un compañero te pide usar su registro de capacitación para ahorrar tiempo. ¿Qué haces?", type: "single_choice", options: [{ label: "Acepto si conozco la tarea", value: 0 }, { label: "Rechazo y solicito la autorización/capacitación correspondiente", value: 3 }, { label: "Lo uso sólo una vez", value: 0 }, { label: "Pido que no quede evidencia", value: 0 }] },
      { id: "so_07", dimensionId: "procedimiento", prompt: "El formato exige dos verificaciones y sólo realizaste una. ¿Qué corresponde?", type: "single_choice", options: [{ label: "Marcar ambas para cerrar", value: 0 }, { label: "Realizar la segunda verificación antes de cerrar", value: 3 }, { label: "Cerrar y verificar después", value: 1 }, { label: "Eliminar el formato", value: 0 }] },
      { id: "so_08", dimensionId: "procedimiento", prompt: "Recibes una instrucción verbal que contradice el procedimiento vigente. ¿Qué haces?", type: "single_choice", options: [{ label: "Obedezco sin preguntar", value: 0 }, { label: "Aclaro la discrepancia antes de ejecutar", value: 3 }, { label: "Elijo la opción más rápida", value: 0 }, { label: "Pido a otro compañero que decida", value: 1 }] },
      { id: "so_09", dimensionId: "comunicacion", prompt: "Cometes un error que puede afectar cinco piezas. ¿Qué haces?", type: "single_choice", options: [{ label: "Lo oculto si todavía no se nota", value: 0 }, { label: "Detengo el flujo afectado, identifico el alcance y reporto", value: 3 }, { label: "Corrijo sólo la última pieza", value: 1 }, { label: "Espero a la inspección final", value: 0 }] },
      { id: "so_10", dimensionId: "comunicacion", prompt: "El siguiente turno necesita conocer una desviación temporal. ¿Cuál es la mejor acción?", type: "single_choice", options: [{ label: "Confiar en que la notarán", value: 0 }, { label: "Registrar la desviación y comunicarla en el relevo", value: 3 }, { label: "Enviar un mensaje sin contexto", value: 1 }, { label: "No decir nada si el turno termina", value: 0 }] },
      { id: "so_11", dimensionId: "comunicacion", prompt: "Un compañero repite una práctica insegura. ¿Qué haces?", type: "single_choice", options: [{ label: "Lo ignoro para evitar conflicto", value: 0 }, { label: "Intervengo de forma segura y uso el canal de reporte", value: 3 }, { label: "Lo comento con otras personas", value: 0 }, { label: "Espero a que ocurra un incidente", value: 0 }] },
      { id: "so_12", dimensionId: "comunicacion", prompt: "No comprendes una instrucción crítica. ¿Qué haces?", type: "single_choice", options: [{ label: "Adivino con base en tareas anteriores", value: 0 }, { label: "Solicito aclaración y confirmo lo entendido", value: 3 }, { label: "Copio lo que haga otra persona", value: 1 }, { label: "Omito ese paso", value: 0 }] },
    ],
  },
  {
    code: "JS_MM_PILOT_01",
    name: "Juicio situacional para mandos medios — Piloto",
    category: "competency",
    audience: "mandos_medios",
    durationMinutes: 16,
    instructions: "En cada escenario selecciona la respuesta más efectiva para conducir al equipo, resolver el problema y cuidar a las personas y el proceso.",
    scoringConfig: situationalConfig("Juicio de supervisión, liderazgo y toma de decisiones"),
    dimensions: [
      { id: "personas", name: "Gestión de personas", description: "Retroalimentación, desarrollo y manejo respetuoso del desempeño." },
      { id: "decision", name: "Toma de decisiones", description: "Priorización, análisis de riesgos y decisiones con evidencia." },
      { id: "ejecucion", name: "Ejecución y coordinación", description: "Organización del trabajo, seguimiento y comunicación entre áreas." },
      { id: "etica", name: "Criterio ético", description: "Integridad, imparcialidad y responsabilidad en decisiones de liderazgo." },
    ],
    items: [
      { id: "js_01", dimensionId: "personas", prompt: "Una persona con buen historial baja su desempeño durante dos semanas. ¿Qué haces primero?", type: "single_choice", options: [{ label: "La amonesto frente al equipo", value: 0 }, { label: "Redistribuyo su trabajo sin hablar", value: 1 }, { label: "Converso en privado, reviso causas y acuerdo seguimiento", value: 3 }, { label: "Espero otro mes", value: 0 }] },
      { id: "js_02", dimensionId: "personas", prompt: "Dos integrantes tienen un conflicto que ya afecta entregas. ¿Cuál es la mejor intervención?", type: "single_choice", options: [{ label: "Elegir de inmediato quién tiene la razón", value: 0 }, { label: "Facilitar una conversación con hechos, acuerdos y responsables", value: 3 }, { label: "Separarlos sin explicar", value: 1 }, { label: "Ignorar el conflicto", value: 0 }] },
      { id: "js_03", dimensionId: "personas", prompt: "Una persona nueva comete un error por una instrucción ambigua. ¿Qué haces?", type: "single_choice", options: [{ label: "La responsabilizo por completo", value: 0 }, { label: "Corrijo el impacto, aclaro el estándar y mejoro la instrucción", value: 3 }, { label: "Le retiro todas las tareas", value: 1 }, { label: "Oculto el error", value: 0 }] },
      { id: "js_04", dimensionId: "decision", prompt: "Recibes dos urgencias y recursos para atender sólo una primero. ¿Qué haces?", type: "single_choice", options: [{ label: "Elijo la que pidió la persona de mayor rango", value: 1 }, { label: "Comparo impacto, riesgo y plazo; comunico la prioridad", value: 3 }, { label: "Intento ambas sin asignar responsables", value: 0 }, { label: "Espero a que una se resuelva sola", value: 0 }] },
      { id: "js_05", dimensionId: "decision", prompt: "Un indicador mejora mucho, pero los datos de origen presentan inconsistencias. ¿Qué haces?", type: "single_choice", options: [{ label: "Presento la mejora sin mencionar el problema", value: 0 }, { label: "Valido la calidad del dato antes de concluir", value: 3 }, { label: "Descarto todo el indicador", value: 1 }, { label: "Elijo sólo los datos favorables", value: 0 }] },
      { id: "js_06", dimensionId: "decision", prompt: "Una medida rápida reduce el retraso pero aumenta un riesgo de calidad. ¿Qué decides?", type: "single_choice", options: [{ label: "Aplicarla sin registrar", value: 0 }, { label: "Evaluar el riesgo y buscar una alternativa que preserve el control", value: 3 }, { label: "Aplicarla sólo en el turno nocturno", value: 0 }, { label: "Dejar que cada persona decida", value: 0 }] },
      { id: "js_07", dimensionId: "ejecucion", prompt: "Un proyecto se retrasa porque dos áreas asumieron que la otra haría una tarea. ¿Qué haces?", type: "single_choice", options: [{ label: "Busco culpables", value: 0 }, { label: "Defino entregable, responsable, fecha y punto de seguimiento", value: 3 }, { label: "Hago personalmente toda la tarea", value: 1 }, { label: "Amplío la fecha sin avisar", value: 0 }] },
      { id: "js_08", dimensionId: "ejecucion", prompt: "El equipo recibe un cambio de prioridad a mitad del turno. ¿Qué haces?", type: "single_choice", options: [{ label: "Sólo digo que ahora hay otra prioridad", value: 1 }, { label: "Explico el motivo, reordeno tareas y confirmo responsabilidades", value: 3 }, { label: "Mantengo el plan anterior", value: 0 }, { label: "Cancelo todo sin evaluar", value: 0 }] },
      { id: "js_09", dimensionId: "ejecucion", prompt: "Las reuniones semanales consumen tiempo y no generan acuerdos. ¿Qué mejora aplicas?", type: "single_choice", options: [{ label: "Eliminar toda comunicación", value: 0 }, { label: "Usar agenda, decisiones, responsables y fechas", value: 3 }, { label: "Hacer reuniones más largas", value: 0 }, { label: "Invitar a más personas", value: 1 }] },
      { id: "js_10", dimensionId: "etica", prompt: "Te piden favorecer a una persona conocida en una selección interna. ¿Qué haces?", type: "single_choice", options: [{ label: "Acepto si parece competente", value: 0 }, { label: "Aplico criterios consistentes y declaro el posible conflicto", value: 3 }, { label: "Cambio los criterios después", value: 0 }, { label: "Pido a la persona que no lo comente", value: 0 }] },
      { id: "js_11", dimensionId: "etica", prompt: "Descubres que un resultado favorable se obtuvo omitiendo controles. ¿Qué haces?", type: "single_choice", options: [{ label: "Mantengo el resultado porque beneficia al área", value: 0 }, { label: "Documento la desviación, corrigo el proceso y comunico el impacto", value: 3 }, { label: "Borro el registro", value: 0 }, { label: "Espero a que una auditoría lo detecte", value: 0 }] },
      { id: "js_12", dimensionId: "etica", prompt: "Debes comunicar una decisión impopular que afecta horarios. ¿Cuál es la mejor forma?", type: "single_choice", options: [{ label: "Comunicar sólo lo mínimo y evitar preguntas", value: 0 }, { label: "Explicar criterios, impacto, alternativas y canal de dudas", value: 3 }, { label: "Culpar a otra área", value: 0 }, { label: "Dejar que circule como rumor", value: 0 }] },
    ],
  },
];

export type BatteryDefinition = {
  code: string;
  name: string;
  audience: "operativo" | "mandos_medios";
  description: string;
  estimatedMinutes: number;
  testCodes: string[];
};

export const BATTERY_CATALOG: BatteryDefinition[] = [
  {
    code: "OPERATIVO_ESENCIAL",
    name: "Batería operativa esencial",
    audience: "operativo",
    description: "Precisión, razonamiento numérico, juicio de seguridad y perfil de trabajo para puestos operativos generales.",
    estimatedMinutes: 47,
    testCodes: ["RN_MVP_01", "AT_PILOT_01", "SO_PILOT_01", "BF_MVP_01"],
  },
  {
    code: "OPERATIVO_TECNICO",
    name: "Batería operativa técnica",
    audience: "operativo",
    description: "Añade razonamiento lógico y mecánico para mantenimiento, producción, almacén y funciones técnicas.",
    estimatedMinutes: 69,
    testCodes: ["RN_MVP_01", "RL_PILOT_01", "AT_PILOT_01", "RM_PILOT_01", "SO_PILOT_01", "BF_MVP_01"],
  },
  {
    code: "MANDO_MEDIO_ESENCIAL",
    name: "Batería de mandos medios",
    audience: "mandos_medios",
    description: "Razonamiento, juicio de supervisión, competencias transversales y perfil de trabajo para jefaturas y supervisión.",
    estimatedMinutes: 64,
    testCodes: ["RV_MVP_01", "RN_MVP_01", "RL_PILOT_01", "JS_MM_PILOT_01", "BF_MVP_01", "CL_MVP_01"],
  },
];

export const PERSONALITY_SOURCE_NOTE = {
  label: "Marco Big Five / IPIP",
  description: "Los ítems de personalidad se basan en el modelo Big Five y en el enfoque de ítems de dominio público del International Personality Item Pool; la adaptación al español laboral requiere validación local.",
};

export const DEFAULT_PROFILE_OPTIONS = likertOptions;
