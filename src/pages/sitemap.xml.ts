// Same URL and shape as jekyll-sitemap's /sitemap.xml (@astrojs/sitemap would emit /sitemap-index.xml).
// jekyll-sitemap listed the posts (with <lastmod> = the post date), then every page, then every static
// .html/.pdf file (not under a "_" folder or a dot-file). Posts with `sitemap: false` (the external-link
// stubs) are left out. The static files' <lastmod> was the build machine's checkout time, so it changed on
// every deploy and said nothing about the file; it is left out here.
import { readdirSync } from "node:fs";
import { site, pageUrl } from "../site.mjs";
import { getPosts } from "../lib/posts.mjs";

function staticFiles(dir: string, prefix = ""): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (e.name.startsWith("_") || e.name.startsWith(".")) continue;
    if (e.isDirectory()) out.push(...staticFiles(`${dir}/${e.name}`, `${prefix}/${e.name}`));
    else if (/\.(html?|pdf)$/i.test(e.name)) out.push(`${prefix}/${e.name}`);
  }
  return out;
}

// File names come from the disk, so escape them before they go into the XML.
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export async function GET() {
  const posts = (await getPosts()).filter((p) => p.inSitemap).reverse(); // oldest first, as Jekyll listed them
  const pages = Object.keys(import.meta.glob(["./**/*.md", "./*.astro", "!./404.astro"]))
    .filter((f) => !f.includes("["))
    .map((f) => pageUrl("/" + f.replace("./", "").replace(/\.(md|astro)$/, "")))
    .sort();
  const files = staticFiles("public");
  const entries = [
    ...posts.map((p) => `<url>\n<loc>${xml(site.url + p.url)}</loc>\n<lastmod>${p.isoLocal}</lastmod>\n</url>`),
    ...pages.map((u) => `<url>\n<loc>${xml(site.url + u)}</loc>\n</url>`),
    ...files.map((u) => `<url>\n<loc>${xml(site.url + u)}</loc>\n</url>`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
