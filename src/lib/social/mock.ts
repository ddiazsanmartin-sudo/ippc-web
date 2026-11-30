import coro from '@/assets/fotos/coro.jpg';
import cultoPredicacion from '@/assets/fotos/culto-predicacion.jpg';
import escuelaDominical from '@/assets/fotos/escuela-dominical-2.jpg';
import mesaComunion from '@/assets/fotos/mesa-comunion.jpg';
import oracion from '@/assets/fotos/oracion.jpg';
import temploFachada from '@/assets/fotos/templo-fachada.jpg';
import { buildPostAlt, cleanCaption } from './format';
import type { SocialPost } from './schema';

/**
 * Publicaciones de ejemplo para previsualizar el diseño en modo maqueta mientras
 * no exista una cuenta real conectada a Behold.so.
 */
export function getMockInstagramPosts(profileUrl = 'https://www.instagram.com/'): SocialPost[] {
  const items = [
    {
      id: 'mock-1',
      mediaType: 'IMAGE' as const,
      image: cultoPredicacion,
      caption: 'Este domingo nos reunimos a las 11:00 hrs para adorar al Señor y escuchar su Palabra predicada.',
      timestamp: new Date('2026-11-29T15:00:00Z'),
    },
    {
      id: 'mock-2',
      mediaType: 'CAROUSEL_ALBUM' as const,
      image: escuelaDominical,
      caption: 'Así vivimos nuestra Escuela Dominical: niños aprendiendo las verdades de la Escritura en comunidad.',
      timestamp: new Date('2026-11-25T18:30:00Z'),
    },
    {
      id: 'mock-3',
      mediaType: 'IMAGE' as const,
      image: oracion,
      caption: 'Cada miércoles a las 20:30 hrs nos reunimos como iglesia a orar por nuestras familias y la ciudad.',
      timestamp: new Date('2026-11-22T23:00:00Z'),
    },
    {
      id: 'mock-4',
      mediaType: 'VIDEO' as const,
      image: coro,
      caption: 'Un momento de nuestro canto congregacional: alabando juntos con salmos e himnos.',
      timestamp: new Date('2026-11-18T16:15:00Z'),
    },
    {
      id: 'mock-5',
      mediaType: 'IMAGE' as const,
      image: mesaComunion,
      caption: 'Celebrando la Cena del Señor, recordando la obra redentora de Cristo por su pueblo.',
      timestamp: new Date('2026-11-12T14:45:00Z'),
    },
    {
      id: 'mock-6',
      mediaType: 'IMAGE' as const,
      image: temploFachada,
      caption: 'Te esperamos en Alberto Llona 456, Maipú. Las puertas están abiertas para ti y tu familia.',
      timestamp: new Date('2026-11-08T13:00:00Z'),
    },
  ];

  return items.map((item) => {
    const excerpt = cleanCaption(item.caption);
    return {
      id: item.id,
      permalink: profileUrl,
      mediaType: item.mediaType,
      image: item.image,
      excerpt,
      alt: buildPostAlt(excerpt, item.timestamp),
      timestamp: item.timestamp,
    };
  });
}
