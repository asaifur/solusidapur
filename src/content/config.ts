import { defineCollection, z } from 'astro:content';

const services = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    /** "pillar" = top-level service (3 of); "category" = equipment category (8 of) */
    kind: z.enum(['pillar', 'category']),
    order: z.number(),
    eyebrow: z.string().optional(),
    blurb: z.string(),
    description: z.string().optional(),
    cover: z.string().optional(),
    blueprintKey: z.string().optional(),
    waMessage: z.string().optional(),
    specs: z
      .array(
        z.object({
          k: z.string(),
          v: z.string(),
        }),
      )
      .optional(),
    items: z.array(z.string()).optional(),
  }),
});

const articles = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
    cover: z.string().optional(),
    tags: z.array(z.string()).default([]),
    author: z.string().default('Solusi Dapur Restoran'),
  }),
});

const clients = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    sector: z.string(),
    year: z.number().optional(),
    blurb: z.string().optional(),
    photo: z.string().optional(),
  }),
});

export const collections = { services, articles, clients };
