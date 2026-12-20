/**
 * MAQUETA — registro del contenido que NO proviene del documento del cliente
 * («Contenido pagina web ippc.docx») ni de sus materiales: datos de ejemplo y textos redactados
 * por el desarrollador. Se muestran en rojo para revisarlos con la iglesia.
 *
 * Apagado en el lanzamiento (dic. 2026): Daniel aprobó los textos redactados tal cual y se borraron los
 * sermones y actividades de ejemplo. El registro queda como referencia de qué textos conviene que la iglesia
 * revise y corrija desde el panel. Para volver a ver las marcas en una revisión: MARCAR_INVENTADO = true.
 */
export const MARCAR_INVENTADO = false;

export const inventado = {
  /** Actividades de ejemplo (ids = carpetas de src/content/actividades). */
  actividades: new Set<string>(),
  /** Sermones de ejemplo (video de relleno). */
  sermones: new Set<string>(),
  /** Recursos inventados por completo (lecturas recomendadas). */
  recursos: new Set(['institucion-religion-cristiana', 'conociendo-a-dios']),
  /** Recursos cuyo título viene del documento pero la descripción es redactada. */
  recursosDescripcion: new Set(['confesion-de-fe-westminster', 'catecismo-mayor-westminster', 'catecismo-menor-westminster']),
  /** Resúmenes de ministerios redactados a partir de una línea del documento (Catecismo ya fue revisado). */
  ministeriosResumen: new Set([
    'escuela-dominical',
    'estudio-biblico',
    'pastoral-juvenil',
    'pastoral-de-mujeres',
    'pastoral-de-hombres',
    'reunion-en-casa',
    'evangelismo',
  ]),
  /** Textos bajo cada ítem de «Nuestra identidad» en Inicio (los títulos sí vienen del documento). */
  identidadTexto: true,
  /** Texto de la barra de aviso. */
  aviso: true,
  /** Descripciones de horarios inventadas (por posición en sitio.yaml). */
  horariosDescripcion: new Set([1]),
  /** Redes sociales: sin enlaces hasta tener los reales (vacíos se ocultan). */
  redes: false,
  /** Inicio: título de la sección de horarios, textos de los tres oficios y título del último sermón. */
  inicioHorariosTitulo: true,
  inicioOficiosTexto: true,
  inicioSermonTitulo: true,
  /** Vida de iglesia: título y texto de la sección de ministerios. */
  vidaMinisteriosTitulo: true,
  vidaMinisteriosTexto: true,
  /** Visítanos: puntos de "Qué esperar" redactados (por posición en visitanos.yaml) y texto de contacto. */
  visitanosEsperar: new Set([0]),
  visitanosContacto: true,
  /** Actividades: bajada del encabezado. */
  actividadesBajada: true,
  /** Quiénes somos: títulos de Misión y de Gobierno, y textos de tribunales redactados (por posición). */
  quienesMisionTitulo: true,
  quienesGobiernoTitulo: true,
  quienesTribunales: new Set([2]),
  /** Qué creemos: título y bajada del encabezado, y descripciones de documentos redactadas (por posición). */
  queCreemosTitulo: true,
  queCreemosBajada: true,
  queCreemosDocumentos: new Set([1, 2, 3]),
  /** Culto y sacramentos: bajada de la sección de sacramentos. */
  cultoSacramentosBajada: true,
} as const;

/** Clase CSS para marcar un elemento como inventado (o nada si la marca está desactivada). */
export const marca = (esInventado: boolean) => (MARCAR_INVENTADO && esInventado ? 'inventado' : undefined);
