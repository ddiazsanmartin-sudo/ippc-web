import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Reglas de public/_headers: ruta → líneas de cabecera. */
const reglas = new Map<string, string[]>();
let actual = '';
for (const linea of readFileSync(new URL('../public/_headers', import.meta.url), 'utf-8').split(/\r?\n/)) {
  if (!linea.trim() || linea.trimStart().startsWith('#')) continue;
  if (!/^\s/.test(linea)) {
    actual = linea.trim();
    reglas.set(actual, []);
  } else reglas.get(actual)?.push(linea.trim());
}

describe('cabeceras HTTP (public/_headers)', () => {
  it('el sitio aísla su ventana de otros orígenes', () => {
    expect(reglas.get('/*')).toContain('Cross-Origin-Opener-Policy: same-origin');
  });

  it('el panel conserva el vínculo con la ventana de inicio de sesión de GitHub', () => {
    const admin = reglas.get('/admin/*') ?? [];
    // Sin quitar la regla general, el navegador corta window.opener y el login queda en blanco.
    expect(admin).toContain('! Cross-Origin-Opener-Policy');
    expect(admin).toContain('Cross-Origin-Opener-Policy: same-origin-allow-popups');
  });
});
