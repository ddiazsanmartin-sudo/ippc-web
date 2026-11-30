import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';
import { isInstagramPermalink } from './format';

const httpsUrl = z.url({ protocol: /^https$/ });

const beholdSizeSchema = z.object({
  mediaUrl: httpsUrl,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const beholdPostSchema = z.object({
  id: z.string().trim().min(1).max(128),
  permalink: httpsUrl.refine(isInstagramPermalink, { error: 'Debe ser un enlace de instagram.com' }),
  mediaType: z.enum(['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM']),
  mediaUrl: httpsUrl.optional(),
  thumbnailUrl: httpsUrl.optional(),
  sizes: z
    .object({
      small: beholdSizeSchema.optional(),
      medium: beholdSizeSchema.optional(),
      large: beholdSizeSchema.optional(),
      full: beholdSizeSchema.optional(),
    })
    .optional(),
  caption: z.string().optional(),
  prunedCaption: z.string().optional(),
  timestamp: z.coerce.date(),
});

/** Soporta tanto el formato v1 (arreglo directo) como v2 (`{ posts: [...] }`) de Behold.so. */
export const beholdFeedResponseSchema = z.union([
  z.array(beholdPostSchema),
  z.object({
    posts: z.array(beholdPostSchema),
  }),
]);

export type BeholdRawPost = z.infer<typeof beholdPostSchema>;
export type MediaType = BeholdRawPost['mediaType'];

export interface SocialPost {
  id: string;
  permalink: string;
  mediaType: MediaType;
  image: string | ImageMetadata;
  width?: number;
  height?: number;
  excerpt: string;
  alt: string;
  timestamp: Date;
}
