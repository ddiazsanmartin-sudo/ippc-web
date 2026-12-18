/**
 * Formato mínimo para los textos largos del panel: **negrita** y *cursiva*.
 *
 * Convierte el texto en segmentos que las páginas dibujan como <strong> y <em> (componente Formato.astro).
 * Astro escapa cada segmento, así que nada de lo que se escriba en el panel se inserta como HTML; cualquier
 * otro signo (incluido un asterisco suelto) se muestra tal cual.
 *
 * Las palabras en alfabeto griego se marcan solas con lang="el", para que los lectores de pantalla las
 * pronuncien bien (por ejemplo, καθολικός en Qué creemos).
 */
export interface Segmento {
  texto: string;
  estilo?: 'negrita' | 'cursiva';
  lang?: 'el';
}

const MARCAS = /\*\*(.+?)\*\*|\*([^*\s](?:[^*]*[^*\s])?)\*/g;
/** Letras griegas (básicas y politónicas), con espacios entre palabras griegas seguidas. */
const GRIEGO = /[\u0370-\u03FF\u1F00-\u1FFF]+(?:\s+[\u0370-\u03FF\u1F00-\u1FFF]+)*/g;

/** Separa las palabras griegas de un tramo de texto simple. */
function conGriego(texto: string, salida: Segmento[]) {
  let desde = 0;
  for (const m of texto.matchAll(GRIEGO)) {
    if (m.index > desde) salida.push({ texto: texto.slice(desde, m.index) });
    salida.push({ texto: m[0], lang: 'el' });
    desde = m.index + m[0].length;
  }
  if (desde < texto.length) salida.push({ texto: texto.slice(desde) });
}

export function segmentos(texto: string): Segmento[] {
  const salida: Segmento[] = [];
  let desde = 0;
  for (const m of texto.matchAll(MARCAS)) {
    if (m.index > desde) conGriego(texto.slice(desde, m.index), salida);
    salida.push(m[1] !== undefined ? { texto: m[1], estilo: 'negrita' } : { texto: m[2] ?? '', estilo: 'cursiva' });
    desde = m.index + m[0].length;
  }
  if (desde < texto.length) conGriego(texto.slice(desde), salida);
  return salida;
}

/** Separa el signo final para poner una cita bíblica antes de él: "… de Dios (Hechos 20:17)." */
export function separarPuntoFinal(texto: string): [cuerpo: string, punto: string] {
  const punto = /[.!?]$/.exec(texto)?.[0] ?? '';
  return [punto ? texto.slice(0, -1) : texto, punto];
}
