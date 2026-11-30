import { formatDateYear } from '@/lib/dates';

const MAX_EXCERPT_LENGTH = 140;
const MAX_ALT_LENGTH = 180;

/** Verifica que la URL del feed corresponda al endpoint oficial HTTPS de Behold.so. */
export function isAllowedBeholdFeedUrl(raw: string): boolean {
  try {
    const url = new URL(raw.trim());
    return url.protocol === 'https:' && url.hostname === 'feeds.behold.so' && url.pathname.length > 1;
  } catch {
    return false;
  }
}

/** Verifica que la URL de imagen pertenezca al CDN de Behold (`behold.pictures`), alineado con `astro.config.mjs`. */
export function isAllowedBeholdImageUrl(raw: string): boolean {
  try {
    const url = new URL(raw.trim());
    return url.protocol === 'https:' && (url.hostname === 'behold.pictures' || url.hostname.endsWith('.behold.pictures'));
  } catch {
    return false;
  }
}

/** Verifica que el enlace permanente apunte a Instagram sobre HTTPS. */
export function isInstagramPermalink(raw: string): boolean {
  try {
    const url = new URL(raw.trim());
    return url.protocol === 'https:' && (url.hostname === 'instagram.com' || url.hostname === 'www.instagram.com');
  } catch {
    return false;
  }
}

/**
 * Limpia el texto de una publicación de Instagram:
 * - elimina el bloque final de hashtags (#iglesia #maipu…),
 * - normaliza espacios y saltos de línea,
 * - recorta en límite de palabra sin exceder `maxLength`.
 */
export function cleanCaption(raw: string | undefined, maxLength = MAX_EXCERPT_LENGTH): string {
  if (!raw) return '';

  // Quita bloques finales compuestos por hashtags (y líneas separadoras como puntos o guiones).
  const withoutTrailingHashtags = raw
    .replace(/(?:\s+(?:[·•.\-|]\s*)*#[\p{L}\p{N}_]+)+\s*$/gu, '')
    .replace(/^(?:#[\p{L}\p{N}_]+\s*)+$/gu, '');

  const normalized = withoutTrailingHashtags.replace(/\s+/g, ' ').trim();
  if (!normalized || normalized.length <= maxLength) return normalized;

  const slice = normalized.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,;:.!?-]+$/, '')}…`;
}

/** Genera un texto alternativo accesible en español en zona horaria de Chile. */
export function buildPostAlt(excerpt: string, timestamp: Date): string {
  const fecha = formatDateYear(timestamp);
  if (!excerpt) return `Publicación de Instagram del ${fecha}.`;

  const prefix = `Publicación de Instagram del ${fecha}: `;
  const available = Math.max(40, MAX_ALT_LENGTH - prefix.length);
  const body = excerpt.length > available ? `${excerpt.slice(0, available - 1).trimEnd()}…` : excerpt;
  return `${prefix}${body}`;
}
