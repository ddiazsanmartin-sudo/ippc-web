/**
 * Modelo de contenido editable desde el panel (Sveltia CMS → archivos YAML en el repositorio).
 *
 * Cada esquema se valida en cada build: si el panel guardara un dato inválido, el build falla
 * y el sitio publicado NO se actualiza (nunca se despliega contenido roto).
 * Los nombres de campos deben coincidir con public/admin/config.yml.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { ICONOS_PANEL } from './lib/iconos';

/** Solo enlaces https: impide `javascript:`, `data:` y otros esquemas peligrosos en atributos href. */
const httpsUrl = z.url({ protocol: /^https$/, error: 'Debe ser una URL que comience con https://' });
const optionalHttpsUrl = z.union([httpsUrl, z.literal('')]).optional();
const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: 'Formato HH:MM (24 h)' });
const textoCorto = (max: number) => z.string().trim().min(1).max(max);

/** Encabezado de una sección de página: antetítulo pequeño + título. */
const seccion = { antetitulo: textoCorto(40), titulo: textoCorto(80) };
const icono = z.enum(ICONOS_PANEL);
/** Enlace de botón: una página del sitio (`/visitanos`, `/visitanos#contacto`) o una dirección `https://`. */
const enlace = z.union([httpsUrl, z.string().regex(/^\/[\w\-/#]*$/, { error: 'Debe empezar con / o con https://' })]);
const boton = z.object({ texto: textoCorto(40), enlace });

/** Carga un único archivo YAML como "singleton". */
const singleton = (file: string) => glob({ pattern: `${file}.yaml`, base: './src/content/ajustes' });

/** Colecciones con una carpeta por entrada (`<slug>/index.yaml`) para guardar imágenes junto al texto. */
const folderPerEntry = (base: string) =>
  glob({
    pattern: '*/index.yaml',
    base,
    generateId: ({ entry }) => entry.replace(/\/index\.yaml$/, ''),
  });

const sitio = defineCollection({
  loader: singleton('sitio'),
  schema: z.object({
    nombre: textoCorto(120),
    nombre_corto: textoCorto(40),
    lema: textoCorto(120),
    descripcion: textoCorto(170),
    denominacion: z.object({
      nombre: textoCorto(120),
      sigla: textoCorto(12),
      url: optionalHttpsUrl,
    }),
    direccion: z.object({
      calle: textoCorto(120),
      comuna: textoCorto(60),
      ciudad: textoCorto(60),
      region: textoCorto(80),
      lat: z.number().min(-56).max(-17),
      lng: z.number().min(-110).max(-66),
    }),
    contacto: z.object({
      email: z.email(),
      telefono: z.string().trim().max(20).optional(),
    }),
    redes: z.object({
      youtube: optionalHttpsUrl,
      instagram: optionalHttpsUrl,
      facebook: optionalHttpsUrl,
    }),
    horarios: z
      .array(
        z.object({
          nombre: textoCorto(60),
          dia: z.enum(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']),
          hora,
          descripcion: z.string().trim().max(200).optional(),
        }),
      )
      .min(1),
    otros_servicios: z.array(textoCorto(60)),
    nota_calendario: z.string().trim().max(200).optional(),
  }),
});

const inicio = defineCollection({
  loader: singleton('inicio'),
  schema: ({ image }) =>
    z.object({
      aviso: z.object({
        activo: z.boolean(),
        texto: z.string().trim().max(140).optional(),
        enlace: z.union([enlace, z.literal('')]).optional(),
      }),
      portada: z.object({
        antetitulo: textoCorto(60),
        imagen: image(),
        alt: textoCorto(200),
        boton_principal: boton,
        boton_secundario: boton,
      }),
      versiculo: z.object({
        texto: textoCorto(320),
        referencia: textoCorto(60),
      }),
      bienvenida: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(120),
        texto: textoCorto(1200),
        enlace: boton,
      }),
      identidad: z.object({
        titulo: textoCorto(40),
        puntos: z
          .array(z.object({ titulo: textoCorto(40), texto: textoCorto(140) }))
          .min(1)
          .max(6),
      }),
      horarios: z.object({ ...seccion, texto: textoCorto(200), boton }),
      conocenos: z.object({
        ...seccion,
        texto: textoCorto(200),
        tarjetas: z
          .array(
            z.object({
              titulo: textoCorto(40),
              texto: textoCorto(140),
              enlace,
              imagen: image(),
              alt: textoCorto(200),
            }),
          )
          .min(1)
          .max(4),
      }),
      ministerio: z.object({
        ...seccion,
        texto: textoCorto(200),
        oficios: z.array(z.object({ icono, titulo: textoCorto(30), subtitulo: textoCorto(40), texto: textoCorto(160) })).length(3),
      }),
      sermon: z.object({ ...seccion, texto: textoCorto(240), enlace: boton }),
      actividades: z.object({ ...seccion, boton }),
      visita: z.object({
        ...seccion,
        imagen: image(),
        alt: textoCorto(200),
        puntos: z
          .array(z.object({ icono, texto: textoCorto(120) }))
          .min(1)
          .max(6),
        boton_principal: boton,
        boton_secundario: boton,
      }),
    }),
});

/** Textos y foto de la página Visítanos. Horarios, dirección, mapa y correo vienen de `sitio`. */
const visitanos = defineCollection({
  loader: singleton('visitanos'),
  schema: ({ image }) =>
    z.object({
      encabezado: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(80),
        imagen: image(),
        alt: textoCorto(200),
      }),
      horarios: z.object(seccion),
      que_esperar: z.object({
        ...seccion,
        puntos: z
          .array(z.object({ icono, titulo: textoCorto(60), texto: textoCorto(160) }))
          .min(1)
          .max(6),
      }),
      como_llegar: z.object(seccion),
      contacto: z.object({ ...seccion, texto: textoCorto(300) }),
    }),
});

/** Textos y fotos de Vida de iglesia. Las tarjetas salen de `ministerios`; las actividades, de `actividades`. */
const vidaDeIglesia = defineCollection({
  loader: singleton('vida-de-iglesia'),
  schema: ({ image }) =>
    z.object({
      encabezado: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(80),
        bajada: textoCorto(240),
        imagen: image(),
        alt: textoCorto(200),
      }),
      ministerios: z.object({ ...seccion, texto: textoCorto(240) }),
      actividades: z.object({ ...seccion, boton }),
      // Exactamente 4: la galería tiene 4 columnas con anchos fijos (la 3.ª es vertical).
      galeria: z.array(z.object({ imagen: image(), alt: textoCorto(200) })).length(4),
    }),
});

/**
 * Textos y foto de la página Recursos (src/content/ajustes/recursos.yaml). Los sermones, documentos y
 * lecturas salen de sus colecciones; los enlaces de redes sociales, de `sitio`.
 * `menu` es el nombre corto de cada sección en el menú interno de la página.
 */
const menu = textoCorto(24);
const paginaRecursos = defineCollection({
  loader: singleton('recursos'),
  schema: ({ image }) =>
    z.object({
      encabezado: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(80),
        bajada: textoCorto(240),
        imagen: image(),
        alt: textoCorto(200),
      }),
      sermones: z.object({ menu, ...seccion, enlace_youtube: textoCorto(40) }),
      documentos: z.object({ menu, ...seccion, texto: textoCorto(240) }),
      lecturas: z.object({ menu, ...seccion }),
      redes: z.object({
        menu,
        ...seccion,
        youtube: textoCorto(60),
        instagram: textoCorto(60),
        facebook: textoCorto(60),
      }),
    }),
});

/**
 * Textos y foto de la página Actividades (src/content/ajustes/actividades.yaml). Las actividades salen de la
 * colección `actividades`.
 */
const paginaActividades = defineCollection({
  loader: singleton('actividades'),
  schema: ({ image }) =>
    z.object({
      encabezado: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(80),
        bajada: textoCorto(240),
        imagen: image(),
        alt: textoCorto(200),
      }),
      sin_actividades: textoCorto(200),
      anteriores: textoCorto(40),
    }),
});

/** Hito de una línea de tiempo (historia, obra misionera y raíces). */
const hito = z.object({ marca: textoCorto(12), titulo: textoCorto(80), texto: textoCorto(900) });
/**
 * Párrafo con formato mínimo (**negrita** y *cursiva*, ver src/lib/formato.ts) y una cita bíblica opcional,
 * que la página muestra entre paréntesis antes del punto final.
 */
const parrafo = z.object({ texto: textoCorto(900), cita: textoCorto(80).optional() });

/** Textos, fotos y oficiales de Quiénes somos (src/content/ajustes/quienes-somos.yaml). */
const quienesSomos = defineCollection({
  loader: singleton('quienes-somos'),
  schema: ({ image }) =>
    z.object({
      encabezado: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(80),
        bajada: textoCorto(240),
        imagen: image(),
        alt: textoCorto(200),
      }),
      identidad: z.object({ menu, ...seccion, parrafos: z.array(parrafo).min(1).max(8) }),
      mision: z.object({
        menu,
        ...seccion,
        puntos: z
          .array(z.object({ icono, titulo: textoCorto(60), texto: textoCorto(200) }))
          .min(1)
          .max(6),
      }),
      vision: z.object({ antetitulo: textoCorto(40), texto: textoCorto(600), lema: textoCorto(120) }),
      historia: z.object({
        menu,
        ...seccion,
        bajada: textoCorto(300),
        hitos: z.array(hito).min(1).max(30),
        cierre: textoCorto(600),
        imagen: image(),
        alt: textoCorto(200),
        ministerio: z.object({
          titulo: textoCorto(80),
          puntos: z
            .array(z.object({ verbo: textoCorto(30), texto: textoCorto(120) }))
            .min(1)
            .max(6),
        }),
      }),
      obra_misionera: z.object({
        menu,
        titulo: textoCorto(80),
        proyectos: z
          .array(z.object({ hitos: z.array(hito).min(1).max(10) }))
          .min(1)
          .max(6),
      }),
      raices: z.object({
        menu,
        ...seccion,
        bajada: textoCorto(300),
        hitos: z.array(hito).min(1).max(15),
        imagen: image(),
        alt: textoCorto(200),
        pie: textoCorto(300),
      }),
      gobierno: z.object({
        menu,
        ...seccion,
        parrafos: z.array(parrafo).min(1).max(6),
        tribunales_titulo: textoCorto(80),
        tribunales: z
          .array(z.object({ nombre: textoCorto(40), texto: textoCorto(160) }))
          .min(1)
          .max(6),
      }),
      oficiales: z.object({
        menu,
        ...seccion,
        grupos: z
          .array(
            z.object({
              titulo: textoCorto(60),
              oficiales: z
                .array(
                  z.object({
                    nombre: textoCorto(60),
                    cargo: textoCorto(60),
                    funcion: textoCorto(60).optional(),
                    // Sin foto se muestran las iniciales.
                    foto: image().optional(),
                  }),
                )
                .min(1)
                .max(20),
            }),
          )
          .min(1)
          .max(4),
      }),
    }),
});

/** Ítem con nombre y texto (pactos, doctrinas de la gracia, documentos confesionales). */
const nombreTexto = (max: number) => z.object({ nombre: textoCorto(80), texto: textoCorto(max) });

/** Textos e ilustraciones de Qué creemos (src/content/ajustes/que-creemos.yaml). */
const queCreemos = defineCollection({
  loader: singleton('que-creemos'),
  schema: ({ image }) =>
    z.object({
      encabezado: z.object({
        antetitulo: textoCorto(40),
        titulo: textoCorto(80),
        bajada: textoCorto(240),
        imagen: image(),
        alt: textoCorto(200),
      }),
      escritura: z.object({
        menu,
        ...seccion,
        bajada: textoCorto(400),
        lema: textoCorto(60),
        imagen: image(),
        alt: textoCorto(200),
        atributos: z
          .array(z.object({ titulo: textoCorto(60), texto: textoCorto(300) }))
          .min(1)
          .max(8),
      }),
      // Exactamente 3: se numeran I, II y III, y el tercero (Pacto de Gracia) va destacado.
      pacto: z.object({
        menu,
        ...seccion,
        bajada: textoCorto(400),
        pactos: z.array(nombreTexto(400)).length(3),
        cita: textoCorto(160),
        nota: textoCorto(800),
      }),
      gracia: z.object({ menu, ...seccion, doctrinas: z.array(nombreTexto(300)).min(1).max(8) }),
      confesiones: z.object({
        menu,
        ...seccion,
        texto: textoCorto(200),
        documentos: z.array(nombreTexto(200)).min(1).max(8),
        nota: textoCorto(600),
        boton,
        imagen: image(),
        alt: textoCorto(200),
      }),
      catolicidad: z.object({
        menu,
        ...seccion,
        bajada: textoCorto(500),
        texto: textoCorto(300),
        credos: z
          .array(z.object({ nombre: textoCorto(80) }))
          .min(1)
          .max(6),
        imagen: image(),
        alt: textoCorto(200),
        pie: textoCorto(800),
      }),
    }),
});

/** Culto y sacramentos (src/content/ajustes/culto-y-sacramentos.yaml). La bajada del encabezado y la invitación final
 * se arman con el culto principal y la dirección de `sitio`. */
const cultoYSacramentos = defineCollection({
  loader: singleton('culto-y-sacramentos'),
  schema: ({ image }) => {
    const sacramento = z.object({
      menu,
      titulo: textoCorto(60),
      parrafos: z.array(parrafo).min(1).max(6),
      nota: textoCorto(200).optional(),
      imagen: image(),
      alt: textoCorto(200),
    });
    return z.object({
      encabezado: z.object({ antetitulo: textoCorto(40), titulo: textoCorto(80), imagen: image(), alt: textoCorto(200) }),
      culto: z.object({
        menu,
        ...seccion,
        bajada: textoCorto(400),
        imagen: image(),
        alt: textoCorto(200),
        intro: textoCorto(80),
        elementos: z
          .array(z.object({ icono, titulo: textoCorto(60), texto: textoCorto(200), destacado: z.boolean().default(false) }))
          .min(1)
          .max(8),
      }),
      // Exactamente 3: la banda de fotos tiene una horizontal ancha y dos verticales.
      fotos: z.array(z.object({ imagen: image(), alt: textoCorto(200) })).length(3),
      sacramentos: z.object({ ...seccion, bajada: textoCorto(300), bautismo: sacramento, cena: sacramento }),
      invitacion: z.object({ titulo: textoCorto(80), texto: textoCorto(160), boton }),
    });
  },
});

const actividades = defineCollection({
  loader: folderPerEntry('./src/content/actividades'),
  schema: ({ image }) =>
    z
      .object({
        titulo: textoCorto(100),
        fecha: z.coerce.date(),
        fecha_fin: z.coerce.date().optional(),
        categoria: z.enum(['Culto', 'Estudio', 'Pastoral', 'Evangelismo', 'Especial']),
        lugar: textoCorto(120),
        resumen: textoCorto(220),
        descripcion: z.string().trim().max(2000).optional(),
        imagen: image().optional(),
        imagen_alt: z.string().trim().max(200).optional(),
        publicado: z.boolean().default(true),
      })
      .refine((a) => !a.fecha_fin || a.fecha_fin >= a.fecha, {
        error: 'La fecha de término no puede ser anterior al inicio',
        path: ['fecha_fin'],
      })
      .refine((a) => !a.imagen || !!a.imagen_alt, {
        error: 'Toda imagen necesita un texto alternativo (accesibilidad)',
        path: ['imagen_alt'],
      }),
});

const ministerios = defineCollection({
  loader: folderPerEntry('./src/content/ministerios'),
  schema: ({ image }) =>
    z.object({
      nombre: textoCorto(60),
      orden: z.number().int().min(0).max(99),
      resumen: textoCorto(220),
      horario: z.string().trim().max(80).optional(),
      imagen: image(),
      imagen_alt: textoCorto(200),
    }),
});

const sermones = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/sermones' }),
  schema: z.object({
    titulo: textoCorto(120),
    fecha: z.coerce.date(),
    predicador: textoCorto(80),
    pasaje: textoCorto(60),
    serie: z.string().trim().max(80).optional(),
    youtube_id: z.string().regex(/^[\w-]{11}$/, { error: 'ID de YouTube inválido (11 caracteres)' }),
    resumen: z.string().trim().max(400).optional(),
  }),
});

const recursos = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/recursos' }),
  schema: z.object({
    titulo: textoCorto(120),
    tipo: z.enum(['Confesión', 'Catecismo', 'Artículo', 'Libro', 'Enlace']),
    autor: z.string().trim().max(80).optional(),
    descripcion: textoCorto(300),
    url: optionalHttpsUrl,
    archivo: z
      .string()
      .regex(/^\/documentos\/[\w\-.]+\.pdf$/, { error: 'Debe ser un PDF dentro de /documentos/' })
      .optional(),
    orden: z.number().int().min(0).max(99),
  }),
});

export const collections = {
  sitio,
  inicio,
  visitanos,
  vidaDeIglesia,
  paginaRecursos,
  paginaActividades,
  quienesSomos,
  queCreemos,
  cultoYSacramentos,
  actividades,
  ministerios,
  sermones,
  recursos,
};
