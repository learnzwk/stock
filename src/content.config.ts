import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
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
