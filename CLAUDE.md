# CLAUDE.md — Brook Lab Website

## Overview

This is the [Brook Lab](https://brooklab.org) website: an [Astro](https://astro.build) static site deployed as a Cloudflare Worker (static assets). Content is written in Markdown with inline HTML.

**Not Jekyll any more (since 2026-12-12).** It was ported to Astro after [brooklabteam/www-ekipafanihy](https://github.com/brooklabteam/www-ekipafanihy) (the pilot) and [brooklabteam/www-coding4conservation](https://github.com/brooklabteam/www-coding4conservation); see `brooklabteam/www-infra` `topics/ssg-migration.md`. Older notes that mention `_posts/`, `_layouts/`, `_config.yml` or `bundle` no longer apply.

## Local Development

```bash
npm install        # first time or after package.json changes
npm run dev        # Astro dev server at http://localhost:4321
npm run build      # build to _site (what Cloudflare deploys)
node scripts/check-links.mjs   # internal link check on _site (CI runs it)
```

Node is pinned in `.node-version`.

## Repository Structure

```
src/pages/*.md          # top-level pages (the file name is the URL: team.md is /team)
src/pages/join/ programs/   # sub-pages (join/postdoc.md is /join/postdoc)
src/pages/news.astro    # the /news index (all posts, newest first)
src/pages/news/[slug].astro   # one page per hosted news post
src/pages/[year]/[month]/[day]/[stub].astro   # stub pages for external-link posts (see below)
src/pages/feed.xml.ts sitemap.xml.ts robots.txt.ts 404.astro   # generated files, same URLs as before
src/content/posts/      # news posts (Markdown); the collection is defined in src/content.config.ts
src/layouts/            # Base, Page, Home, NoHeader, Post
src/components/         # Head, Header, Footer
src/lib/posts.mjs       # post ordering, URLs and dates (site timezone America/Los_Angeles)
src/site.mjs            # site title, description and URL
src/integrations/outbound-ref.mjs   # adds ?ref=brooklab.org to links to other sites in built pages
public/                 # copied as is: assets/ (images, style.css, team photos), programs/ (BatID files), _redirects
astro.config.mjs        # outDir _site, build.format "file" (team.html is served at /team, no trailing slash)
```

Page front matter: `layout: ../layouts/Page.astro` (add one `../` per folder level; `Home.astro` for the home page, `NoHeader.astro` for the BatID pages) and `title`. The nav links are hardcoded in `src/components/Header.astro`; the active link is chosen from the page title.

**Markdown notes (kramdown to Astro):** a blank line ends an HTML block, so don't indent HTML after a blank line (it renders as a code block). A line ending in `\\` was a line break in kramdown; here write a single `\` at the end of the line. A bare `*` between two inline tags (for example `<sup>*</sup>`) is read as emphasis, so write `&#42;`.

## Adding a News Post

Create a file in `src/content/posts/` named `YYYY-MM-DD-short-title.md` with this front matter:

```yaml
---
title: Your Post Title Here
date: 2025-01-01 12:00:00 -0800
description: (optional)
img: your-image.jpg        # filename only — file goes in public/assets/img/
alt: Brief image alt text.
tags: [tag1, tag2]
permalink: /news/short-url-slug
---
```

Write the post body below the `---` in Markdown. HTML is allowed inline (used for image sizing/alignment).

**Image placement example:**
```html
<img src="/assets/img/your-image.jpg" alt="description" class="img-thumbnail col-md-6" />
```

Common Bootstrap width classes: `col-md-3`, `col-md-5`, `col-md-6`, `col-md-10`, `col-md-12`.
Use `class="float-start ..."` to wrap text around an image; add `<div style="clear:both;">&nbsp;</div>` after to clear the float.

**Date:** use 12:00:00 Pacific on the file-name date, with that day's offset (`-0800` in winter, `-0700` in summer). Dates are shown in America/Los_Angeles, and the build fails if a post's date lands on a different day there than its file name (the check is in `src/lib/posts.mjs`). Noon keeps a wrong offset from crossing midnight. Changing an external-link post's date moves its stub URL (`/YYYY/MM/DD/<slug>.html`), so add a `301` from the old one in `public/_redirects`.

Posts appear on `/news` sorted by date (newest first). The `img` field is required — it shows as the thumbnail on the news index.

**Keep the permalink slug all-lowercase.** URLs are case-sensitive on Cloudflare, so `/news/My-Slug` and `/news/my-slug` are different pages — a mixed-case slug 404s for anyone who types or links it in lowercase. The CI build fails if any post permalink contains an uppercase letter.

### Two kinds of news posts

There are two post patterns, and both show up together in the `/news` feed:

1. **Hosted post** (most posts) — written and read on this site. Use the front matter above with a `permalink: /news/short-url-slug`, then write the body below the `---`.
2. **External-link post** — a pointer to coverage on another site (a news article, podcast, press release). Instead of a `permalink` and body, add a `link:` field with the external URL and `sitemap: false`; leave the body empty. On `/news` the thumbnail and title link straight to `link:` (with a `↗` arrow) and open off-site.

```yaml
---
title: Cara appears on a CNN special about bats and COVID-19
date: 2020-06-14 12:00:00 -0700
img: bats-cnn.jpg
alt: Brief image alt text.
tags: [bats, COVID-19]
link: https://example.com/the-external-article   # external target
sitemap: false                                    # keep the stub page out of the sitemap
---
```

Do not give an external-link post a `permalink` — it has no on-site page worth linking to, and `sitemap: false` keeps the auto-generated stub out of search results.

## Top-Level Pages

These are Markdown files in `src/pages/`.

| File | URL | Notes |
|---|---|---|
| `index.md` | `/` | `layout: Home.astro` |
| `research.md` | `/research` | |
| `publications.md` | `/publications` | |
| `cara-brook.md` | `/cara-brook` | |
| `team.md` | `/team` | Team member photos live in `public/assets/team/`, see below |
| `values-and-policies.md` | `/values-and-policies` | |
| `join.md` | `/join` | plus `join/*.md` |
| `news.astro` | `/news` | Lists all posts automatically |
| `programs.md` | `/programs` | plus the BatID 2025 pages `programs/bat-id-2025.md` and `programs/bat-id-2025/*.md` (`NoHeader.astro`) |

## Team Photos

Photos for `team.md` live in `public/assets/team/`. All headshots must be **exactly 600×600 px** (square, 1:1). When adding a new photo:

1. **Save the original** (unmodified) into `public/assets/team/originals/` first.
2. Crop the working copy to a square, centered on the person's face, and resize to exactly 600×600 px. If the source is slightly smaller than 600px, a small upscale is fine; the page needs every photo at the same size.
3. Reference the cropped file in `team.md` as usual.

This ensures consistent appearance across all team member photos on the page.

## Navigation

Nav links are hardcoded in `src/components/Header.astro`. To add or remove a nav item, edit that file directly.

## Site Configuration

`src/site.mjs` and `astro.config.mjs` hold the site title, description and URL (`https://brooklab.org`). Change both together (and `ANALYTICS_HOSTS` in `src/worker.js`) if the URL ever changes.

`src/integrations/outbound-ref.mjs` appends `?ref=<this site's hostname>` to outbound `<a href>` links at build time (the port of the old Jekyll plugin `_plugins/outbound_ref_param.rb`). It skips links that already carry a `ref` param. The canonical copy is `www-infra/shared/src/integrations/outbound-ref.mjs`; it is shared across the Brook Lab sites.

## Deployment

- **Production:** the Cloudflare Worker `www` builds and deploys automatically from `main` (Workers Builds: `npm run build`, then `npx wrangler deploy`). No manual step needed after pushing.
- **Previews:** every other branch and PR gets a preview on `*.carabrook.workers.dev`. Preview (non-production) builds have their own build command in the Worker's Builds settings (`npm run build`), and each branch Preview copies that setting when it is first created; a later change does not reach an existing Preview.
- **CI:** GitHub Actions (`.github/workflows/build.yml`) runs the redirect status-code check, `npm run build`, the internal link check, the lowercase-permalink check, the CV-link check, `npm audit --audit-level=high` and `wrangler deploy --dry-run` on every push/PR.

## Todo

- Explore consolidating external sites (e2m2, coding4conservation, batid)

## Cloudflare Worker

The site runs as the Cloudflare Worker `www` (moved from Cloudflare Pages in December 2026; the Pages project is deleted). Hosting and DNS details live in `brooklabteam/www-infra`.

- `wrangler.jsonc`: serves `_site`, runs `src/worker.js` first only for `/pio/*`, and enables `workers.dev` preview URLs. The production domain is a Custom Domain set in the dashboard, not here.
- `src/worker.js`: the Plausible proxy. `ANALYTICS_HOSTS` is the one per-site line; canonical copy is `www-infra/shared/src/worker.js`. Only `brooklab.org` forwards to Plausible; previews and `workers.dev` get an inert response.
- `package.json` has Astro and `wrangler`; `.node-version` pins Node.
- `public/_redirects` rules need an explicit status code (e.g. `301`): Cloudflare defaults to 302 when none is written. CI enforces this.
- `scripts/access_guard.py` and `.github/workflows/guard.yml`: a daily guard that checks, with no credentials, that `brooklab.org` answers 200 on `/` and 404 on unknown paths, and that the Worker's `www.carabrook.workers.dev` URL sends you to the Cloudflare Access login, refuses you, or doesn't exist. Every `workers.dev` address is meant to be behind Access (`www-infra` `decisions.md`, 2026-12-13); Preview URLs aren't checked. A red run means the site may be offline or the side door open: check Access in the Cloudflare dashboard first. It only alerts; it changes nothing. Canonical copy is in `www-infra/shared/`; only the two `SITE_` lines in the script differ per site.
