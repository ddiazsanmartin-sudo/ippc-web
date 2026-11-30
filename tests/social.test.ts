import { describe, expect, it, vi } from 'vitest';
import { fetchInstagramFeed } from '@/lib/social/behold';
import { buildPostAlt, cleanCaption, isAllowedBeholdFeedUrl, isAllowedBeholdImageUrl, isInstagramPermalink } from '@/lib/social/format';

const VALID_FEED_URL = 'https://feeds.behold.so/abc123XYZ';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('validadores de URLs sociales', () => {
  it('acepta únicamente endpoints HTTPS de feeds.behold.so', () => {
    expect(isAllowedBeholdFeedUrl(VALID_FEED_URL)).toBe(true);
    expect(isAllowedBeholdFeedUrl('http://feeds.behold.so/abc')).toBe(false);
    expect(isAllowedBeholdFeedUrl('https://feeds.behold.so/')).toBe(false);
    expect(isAllowedBeholdFeedUrl('https://feeds.behold.so.evil.test/abc')).toBe(false);
    expect(isAllowedBeholdFeedUrl('javascript:alert(1)')).toBe(false);
  });

  it('acepta únicamente imágenes HTTPS desde behold.pictures', () => {
    expect(isAllowedBeholdImageUrl('https://behold.pictures/abc/img.webp')).toBe(true);
    expect(isAllowedBeholdImageUrl('https://cdn.behold.pictures/abc/img.webp')).toBe(true);
    expect(isAllowedBeholdImageUrl('http://behold.pictures/abc/img.webp')).toBe(false);
    expect(isAllowedBeholdImageUrl('https://evil.test/behold.pictures/img.webp')).toBe(false);
  });

  it('acepta únicamente enlaces permanentes de instagram.com sobre HTTPS', () => {
    expect(isInstagramPermalink('https://www.instagram.com/p/C123456/')).toBe(true);
    expect(isInstagramPermalink('https://instagram.com/reel/C123456/')).toBe(true);
    expect(isInstagramPermalink('http://www.instagram.com/p/C123456/')).toBe(false);
    expect(isInstagramPermalink('https://instagram.com.evil.test/p/123/')).toBe(false);
  });
});

describe('formato editorial de publicaciones', () => {
  it('elimina bloques finales de hashtags y normaliza saltos de línea', () => {
    const raw = 'Culto dominical a las 11:00 hrs.\n\nTe esperamos en Maipú.\n.\n#iglesia #maipu #reformada #chile';
    expect(cleanCaption(raw)).toBe('Culto dominical a las 11:00 hrs. Te esperamos en Maipú.');
  });

  it('devuelve cadena vacía si el caption solo contiene hashtags', () => {
    expect(cleanCaption('#iglesia #maipu #culto')).toBe('');
    expect(cleanCaption(undefined)).toBe('');
  });

  it('recorta textos largos en límite de palabra sin exceder el máximo', () => {
    const long =
      'Este domingo celebramos el culto público a las 11:00 hrs con predicación expositiva de la Palabra de Dios y comunión fraterna para toda la familia en nuestro templo.';
    const result = cleanCaption(long, 90);
    expect(result.length).toBeLessThanOrEqual(90);
    expect(result.endsWith('…')).toBe(true);
  });

  it('genera texto alternativo accesible en español con fecha de Chile', () => {
    const date = new Date('2026-11-29T15:00:00Z');
    expect(buildPostAlt('', date)).toBe('Publicación de Instagram del 29 de noviembre de 2026.');
    expect(buildPostAlt('Culto dominical', date)).toBe('Publicación de Instagram del 29 de noviembre de 2026: Culto dominical');
  });
});

describe('fetchInstagramFeed (Behold.so)', () => {
  it('retorna unconfigured cuando no hay URL configurada', async () => {
    const fetchFn = vi.fn<typeof fetch>();
    const result = await fetchInstagramFeed(undefined, { fetchFn });
    expect(result).toEqual({ status: 'unconfigured', posts: [] });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('rechaza URLs de otros dominios sin realizar peticiones de red', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchFn = vi.fn<typeof fetch>();
    const result = await fetchInstagramFeed('https://example.com/feed.json', { fetchFn });
    expect(result).toEqual({ status: 'error', posts: [] });
    expect(fetchFn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('procesa respuestas v2 de Behold, ordena por fecha y filtra imágenes fuera de behold.pictures', async () => {
    const payload = {
      posts: [
        {
          id: 'old-post',
          permalink: 'https://www.instagram.com/p/OLD123/',
          mediaType: 'IMAGE',
          sizes: {
            medium: { mediaUrl: 'https://behold.pictures/old-m.webp', width: 640, height: 640 },
          },
          caption: 'Publicación anterior #iglesia',
          timestamp: '2026-11-10T15:00:00Z',
        },
        {
          id: 'new-post',
          permalink: 'https://www.instagram.com/reel/NEW123/',
          mediaType: 'VIDEO',
          sizes: {
            medium: { mediaUrl: 'https://behold.pictures/new-m.webp', width: 600, height: 750 },
          },
          prunedCaption: 'Nuevo sermón breve',
          timestamp: '2026-11-28T15:00:00Z',
        },
        {
          id: 'external-img',
          permalink: 'https://www.instagram.com/p/EXT123/',
          mediaType: 'IMAGE',
          mediaUrl: 'https://untrusted.example.com/pic.jpg',
          caption: 'Debe filtrarse por host de imagen no permitido',
          timestamp: '2026-11-29T15:00:00Z',
        },
      ],
    };

    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(payload));
    const result = await fetchInstagramFeed(VALID_FEED_URL, { fetchFn, limit: 6 });

    expect(result.status).toBe('ok');
    expect(result.posts).toHaveLength(2);
    expect(result.posts[0]?.id).toBe('new-post');
    expect(result.posts[0]?.mediaType).toBe('VIDEO');
    expect(result.posts[0]?.image).toBe('https://behold.pictures/new-m.webp');
    expect(result.posts[0]?.width).toBe(600);
    expect(result.posts[0]?.height).toBe(750);
    expect(result.posts[1]?.id).toBe('old-post');
    expect(result.posts[1]?.excerpt).toBe('Publicación anterior');
  });

  it('soporta el formato v1 (arreglo directo)', async () => {
    const payload = [
      {
        id: 'v1-post',
        permalink: 'https://www.instagram.com/p/V1POST/',
        mediaType: 'CAROUSEL_ALBUM',
        mediaUrl: 'https://behold.pictures/v1.webp',
        caption: 'Galería dominical',
        timestamp: '2026-11-20T15:00:00Z',
      },
    ];

    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(payload));
    const result = await fetchInstagramFeed(VALID_FEED_URL, { fetchFn });

    expect(result.status).toBe('ok');
    expect(result.posts).toHaveLength(1);
    expect(result.posts[0]?.mediaType).toBe('CAROUSEL_ALBUM');
  });

  it('falla de forma segura ante HTTP 500, timeout o enlaces peligrosos sin romper el build', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const httpError = await fetchInstagramFeed(VALID_FEED_URL, {
      fetchFn: vi.fn<typeof fetch>().mockResolvedValue(new Response('error', { status: 500 })),
    });
    expect(httpError).toEqual({ status: 'error', posts: [] });

    const networkError = await fetchInstagramFeed(VALID_FEED_URL, {
      fetchFn: vi.fn<typeof fetch>().mockRejectedValue(new Error('timeout')),
    });
    expect(networkError).toEqual({ status: 'error', posts: [] });

    const xssPayload = await fetchInstagramFeed(VALID_FEED_URL, {
      fetchFn: vi.fn<typeof fetch>().mockResolvedValue(
        jsonResponse({
          posts: [
            {
              id: 'bad',
              permalink: 'javascript:alert(1)',
              mediaType: 'IMAGE',
              mediaUrl: 'https://behold.pictures/bad.webp',
              timestamp: '2026-11-20T15:00:00Z',
            },
          ],
        }),
      ),
    });
    expect(xssPayload).toEqual({ status: 'error', posts: [] });

    warn.mockRestore();
  });
});
