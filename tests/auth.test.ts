import { describe, expect, it } from 'vitest';
import auth from '../infra/sveltia-cms-auth/index.js';

// Mismo valor que ALLOWED_DOMAINS en infra/sveltia-cms-auth/wrangler.jsonc; credenciales de mentira.
const env = { ALLOWED_DOMAINS: 'www.pactodecristo.cl', GITHUB_CLIENT_ID: 'id-de-prueba', GITHUB_CLIENT_SECRET: 'secreto-de-prueba' };
const pedir = (ruta: string) => auth.fetch(new Request(`https://auth.pactodecristo.cl${ruta}`), env);

describe('Worker de inicio de sesión del panel (sveltia-cms-auth)', () => {
  it('manda a GitHub con el permiso public_repo cuando lo pide el panel del sitio', async () => {
    const res = await pedir('/auth?provider=github&site_id=www.pactodecristo.cl&scope=public_repo');
    expect(res.status).toBe(302);
    const destino = new URL(res.headers.get('location') ?? '');
    expect(destino.origin + destino.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(destino.searchParams.get('scope')).toBe('public_repo');
    expect(res.headers.get('set-cookie')).toContain('HttpOnly');
  });

  it('rechaza un panel instalado en otro dominio', async () => {
    const res = await pedir('/auth?provider=github&site_id=otro-sitio.example&scope=public_repo');
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('UNSUPPORTED_DOMAIN');
  });

  it('rechaza la vuelta de GitHub sin la cookie anti-CSRF', async () => {
    const res = await pedir('/callback?code=abc&state=123');
    expect(await res.text()).toContain('CSRF_DETECTED');
  });
});
