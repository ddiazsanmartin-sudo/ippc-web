import { getEntry, type CollectionEntry } from 'astro:content';

export type Sitio = CollectionEntry<'sitio'>['data'];
export type Inicio = CollectionEntry<'inicio'>['data'];

/** Datos generales (src/content/ajustes/sitio.yaml). Falla el build con un mensaje claro si falta. */
export async function getSitio(): Promise<Sitio> {
  const entry = await getEntry('sitio', 'sitio');
  if (!entry) throw new Error('Falta src/content/ajustes/sitio.yaml');
  return entry.data;
}

/** Contenido de la portada (src/content/ajustes/inicio.yaml). */
export async function getInicio(): Promise<Inicio> {
  const entry = await getEntry('inicio', 'inicio');
  if (!entry) throw new Error('Falta src/content/ajustes/inicio.yaml');
  return entry.data;
}

export type Visitanos = CollectionEntry<'visitanos'>['data'];

/** Textos y foto de la página Visítanos (src/content/ajustes/visitanos.yaml). */
export async function getVisitanos(): Promise<Visitanos> {
  const entry = await getEntry('visitanos', 'visitanos');
  if (!entry) throw new Error('Falta src/content/ajustes/visitanos.yaml');
  return entry.data;
}

export type VidaDeIglesia = CollectionEntry<'vidaDeIglesia'>['data'];

/** Textos y fotos de Vida de iglesia (src/content/ajustes/vida-de-iglesia.yaml). */
export async function getVidaDeIglesia(): Promise<VidaDeIglesia> {
  const entry = await getEntry('vidaDeIglesia', 'vida-de-iglesia');
  if (!entry) throw new Error('Falta src/content/ajustes/vida-de-iglesia.yaml');
  return entry.data;
}

export type PaginaRecursos = CollectionEntry<'paginaRecursos'>['data'];

/** Textos y foto de la página Recursos (src/content/ajustes/recursos.yaml). */
export async function getPaginaRecursos(): Promise<PaginaRecursos> {
  const entry = await getEntry('paginaRecursos', 'recursos');
  if (!entry) throw new Error('Falta src/content/ajustes/recursos.yaml');
  return entry.data;
}

export type PaginaActividades = CollectionEntry<'paginaActividades'>['data'];

/** Textos y foto de la página Actividades (src/content/ajustes/actividades.yaml). */
export async function getPaginaActividades(): Promise<PaginaActividades> {
  const entry = await getEntry('paginaActividades', 'actividades');
  if (!entry) throw new Error('Falta src/content/ajustes/actividades.yaml');
  return entry.data;
}

export type QuienesSomos = CollectionEntry<'quienesSomos'>['data'];

/** Textos, fotos y oficiales de Quiénes somos (src/content/ajustes/quienes-somos.yaml). */
export async function getQuienesSomos(): Promise<QuienesSomos> {
  const entry = await getEntry('quienesSomos', 'quienes-somos');
  if (!entry) throw new Error('Falta src/content/ajustes/quienes-somos.yaml');
  return entry.data;
}

export type QueCreemos = CollectionEntry<'queCreemos'>['data'];

/** Textos e ilustraciones de Qué creemos (src/content/ajustes/que-creemos.yaml). */
export async function getQueCreemos(): Promise<QueCreemos> {
  const entry = await getEntry('queCreemos', 'que-creemos');
  if (!entry) throw new Error('Falta src/content/ajustes/que-creemos.yaml');
  return entry.data;
}

export type CultoYSacramentos = CollectionEntry<'cultoYSacramentos'>['data'];

/** Textos e imágenes de Culto y sacramentos (src/content/ajustes/culto-y-sacramentos.yaml). */
export async function getCultoYSacramentos(): Promise<CultoYSacramentos> {
  const entry = await getEntry('cultoYSacramentos', 'culto-y-sacramentos');
  if (!entry) throw new Error('Falta src/content/ajustes/culto-y-sacramentos.yaml');
  return entry.data;
}

/** El primer horario es el culto principal (el esquema exige al menos uno). */
export function cultoPrincipal(sitio: Sitio): Sitio['horarios'][number] {
  const [culto] = sitio.horarios;
  if (!culto) throw new Error('sitio.yaml debe tener al menos un horario');
  return culto;
}
