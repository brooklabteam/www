import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// News posts (Jekyll's _posts). Front matter is kept as it was; `date` stays a string
// ("2026-04-05 01:00:00 -0700") and is parsed in src/lib/posts.mjs.
const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,markdown}", base: "./src/content/posts" }),
  schema: z.object({
    layout: z.string().optional(),
    title: z.string(),
    date: z.union([z.string(), z.date()]),
    description: z.string().nullish(),
    img: z.string(),
    alt: z.string().nullish(),
    author: z.string().nullish(),
    tags: z.array(z.string()).optional(),
    permalink: z.string().optional(),
    link: z.string().optional(),
    sitemap: z.boolean().optional(),
  }),
});

export const collections = { posts };
