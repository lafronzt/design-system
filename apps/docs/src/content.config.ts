import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Single source of truth: brand and repo docs are authored once and rendered here.
const brand = defineCollection({
  loader: glob({ pattern: '*.md', base: '../../brand' }),
  schema: z.object({ title: z.string(), order: z.number() }),
});
const repo = defineCollection({
  loader: glob({
    pattern: [
      'CONTRIBUTING.md',
      'CHANGELOG.md',
      'docs/ACCESSIBILITY-MANUAL-CHECKS.md',
      'docs/DECISIONS.md',
      'docs/LIMITATIONS.md',
      'docs/RELEASING.md',
      'docs/DEPLOYMENT.md',
      'docs/EDITORIAL-RECIPES.md',
    ],
    base: '../..',
  }),
  schema: z.object({ title: z.string().optional() }).loose(),
});
export const collections = { brand, repo };
