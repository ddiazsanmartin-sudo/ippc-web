/**
 * Redirección del dominio sin www (Cloudflare Worker "ippc-redireccion").
 *
 * El sitio se publica en https://www.pactodecristo.cl (Worker "ippc-web"). Quien escriba pactodecristo.cl
 * llega a este Worker y se le envía, con una redirección permanente (301), a la misma ruta en www.
 * Lleva la misma cabecera HSTS que el sitio, necesaria para postular el dominio a la lista HSTS preload.
 */
export const DESTINO = 'https://www.pactodecristo.cl';

export default {
  fetch(request) {
    const { pathname, search } = new URL(request.url);
    return new Response(null, {
      status: 301,
      headers: {
        Location: `${DESTINO}${pathname}${search}`,
        'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  },
};
