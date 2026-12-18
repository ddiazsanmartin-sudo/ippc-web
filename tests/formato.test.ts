import { describe, expect, it } from 'vitest';
import { segmentos, separarPuntoFinal } from '@/lib/formato';

describe('formato mínimo de los textos del panel', () => {
  it('reconoce **negrita** y *cursiva*', () => {
    expect(segmentos('Somos una **Iglesia Presbiteriana**: con *fe* viva.')).toEqual([
      { texto: 'Somos una ' },
      { texto: 'Iglesia Presbiteriana', estilo: 'negrita' },
      { texto: ': con ' },
      { texto: 'fe', estilo: 'cursiva' },
      { texto: ' viva.' },
    ]);
  });

  it('deja el resto tal cual, incluido HTML (Astro lo escapa al dibujarlo)', () => {
    expect(segmentos('<script>alert(1)</script> y 2 * 3')).toEqual([{ texto: '<script>alert(1)</script> y 2 * 3' }]);
    expect(segmentos('un * suelto y ** otro')).toEqual([{ texto: 'un * suelto y ** otro' }]);
  });

  it('marca solas las palabras griegas con lang="el"', () => {
    expect(segmentos('El término *catholicós* (καθολικός) significa')).toEqual([
      { texto: 'El término ' },
      { texto: 'catholicós', estilo: 'cursiva' },
      { texto: ' (' },
      { texto: 'καθολικός', lang: 'el' },
      { texto: ') significa' },
    ]);
  });

  it('separa el punto final para poner la cita antes', () => {
    expect(separarPuntoFinal('para el pueblo de Dios.')).toEqual(['para el pueblo de Dios', '.']);
    expect(separarPuntoFinal('sin punto')).toEqual(['sin punto', '']);
  });
});
