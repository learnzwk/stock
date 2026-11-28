import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  i18n: defineCollection({
    loader: i18nLoader(),
    schema: i18nSchema(),
  }),
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        links: z.array(z.string()).default([]),
        related_nodes: z.array(z.string()).optional(),
        prerequisites: z.array(z.string()).optional(),
        tags: z.array(z.string()).default([]),
        hideTitle: z.boolean().optional(),
      }),
    }),
  }),
};
