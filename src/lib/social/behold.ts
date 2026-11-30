import { buildPostAlt, cleanCaption, isAllowedBeholdFeedUrl, isAllowedBeholdImageUrl } from './format';
import { beholdFeedResponseSchema, type BeholdRawPost, type SocialPost } from './schema';

export type SocialFeedStatus = 'ok' | 'unconfigured' | 'empty' | 'error';

export interface SocialFeedResult {
  status: SocialFeedStatus;
  posts: SocialPost[];
}

export interface FetchInstagramOptions {
  limit?: number;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

const DEFAULT_LIMIT = 6;
const DEFAULT_TIMEOUT_MS = 5_000;

function pickImage(post: BeholdRawPost): { url: string; width?: number; height?: number } | null {
  const sized = [post.sizes?.medium, post.sizes?.large, post.sizes?.small, post.sizes?.full];
  for (const candidate of sized) {
    if (candidate && isAllowedBeholdImageUrl(candidate.mediaUrl)) {
      return { url: candidate.mediaUrl, width: candidate.width, height: candidate.height };
    }
  }

  const fallbackUrls = post.mediaType === 'VIDEO' ? [post.thumbnailUrl, post.mediaUrl] : [post.mediaUrl, post.thumbnailUrl];
  for (const url of fallbackUrls) {
    if (url && isAllowedBeholdImageUrl(url)) {
      return { url };
    }
  }

  return null;
}

function toSocialPost(raw: BeholdRawPost): SocialPost | null {
  const image = pickImage(raw);
  if (!image) return null;

  const excerpt = cleanCaption(raw.prunedCaption ?? raw.caption);
  const base: SocialPost = {
    id: raw.id,
    permalink: raw.permalink,
    mediaType: raw.mediaType,
    image: image.url,
    excerpt,
    alt: buildPostAlt(excerpt, raw.timestamp),
    timestamp: raw.timestamp,
  };

  if (image.width !== undefined && image.height !== undefined) {
    base.width = image.width;
    base.height = image.height;
  }

  return base;
}

/**
 * Consulta el JSON Feed de Behold.so durante el build (SSG).
 * Nunca lanza excepciones: ante cualquier fallo devuelve `status: 'error'` y lista vacía
 * para no bloquear el despliegue del sitio.
 */
export async function fetchInstagramFeed(feedUrl: string | undefined, options: FetchInstagramOptions = {}): Promise<SocialFeedResult> {
  const trimmed = feedUrl?.trim();
  if (!trimmed) return { status: 'unconfigured', posts: [] };

  if (!isAllowedBeholdFeedUrl(trimmed)) {
    console.warn('[social] BEHOLD_FEED_URL inválida: debe usar https://feeds.behold.so/<id>.');
    return { status: 'error', posts: [] };
  }

  const limit = options.limit ?? DEFAULT_LIMIT;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const fetchFn = options.fetchFn ?? fetch;

  try {
    const response = await fetchFn(trimmed, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      console.warn(`[social] Behold.so respondió HTTP ${String(response.status)}. Se omite el feed en este build.`);
      return { status: 'error', posts: [] };
    }

    const payload: unknown = await response.json();
    const parsed = beholdFeedResponseSchema.safeParse(payload);
    if (!parsed.success) {
      console.warn('[social] Respuesta inesperada de Behold.so. Se omite el feed en este build.');
      return { status: 'error', posts: [] };
    }

    const rawPosts = Array.isArray(parsed.data) ? parsed.data : parsed.data.posts;
    const posts = rawPosts
      .map(toSocialPost)
      .filter((p): p is SocialPost => p !== null)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);

    return { status: posts.length > 0 ? 'ok' : 'empty', posts };
  } catch {
    console.warn('[social] No se pudo consultar Behold.so (timeout o red). Se omite el feed en este build.');
    return { status: 'error', posts: [] };
  }
}
