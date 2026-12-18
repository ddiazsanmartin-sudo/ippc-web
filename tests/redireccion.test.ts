import { describe, expect, it } from 'vitest';
import redireccion, { DESTINO } from '../infra/redireccion/index.js';

describe('redirección del dominio sin www', () => {
  it('envía a la misma ruta y consulta en www con un 301', () => {
    const res = redireccion.fetch(new Request('http://pactodecristo.cl/visitanos?ref=qr'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${DESTINO}/visitanos?ref=qr`);
    expect(res.headers.get('strict-transport-security')).toContain('includeSubDomains');
  });

  it('la portada va a la portada', () => {
    expect(redireccion.fetch(new Request('https://pactodecristo.cl/')).headers.get('location')).toBe(`${DESTINO}/`);
  });
});
