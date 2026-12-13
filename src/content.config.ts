import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

const work = defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
    schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    category: z.string(),
    // Bloc d'infos (CaseMeta)
    role: z.string(),
    responsibilities: z.array(z.string()),
    context: z.string(),
    team: z.string().optional(),
    timeline: z.string().optional(),
    keyResult: z.string(),
    stack: z.array(z.string()),
    tags: z.array(z.string()),
    challenge: z.string(),
    results: z.string().optional(),
    hero: z.string().optional(),
    order: z.number().optional(),
    map: z.object({ x: z.number(), y: z.number() }).optional(),
  })
})

const oldies = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/oldies' }),
  schema: z.object({
    agency: z.string(),
    order: z.number(),
    campaigns: z.array(z.object({
      brand: z.string(),
      year: z.string(),
      src: z.string(),
      alt: z.string(),
    })),
  }),
})

export const collections = { work, oldies }