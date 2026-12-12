# CLAUDE.md — Brook Lab Website

## Overview

This is the [Brook Lab](https://brooklab.org) website — a Jekyll static site deployed as a Cloudflare Worker (static assets). Content is written in Markdown.

## Local Development

```bash
bundle install          # install dependencies (first time or after Gemfile changes)
bundle exec jekyll serve  # build and serve at http://localhost:4000
```

Ruby version is pinned in `.ruby-version`. Use `bundle exec` for all Jekyll commands.

## Repository Structure

```
_posts/        # news posts (Markdown)
_layouts/      # page templates: default, page, post, home, noheader
_includes/     # shared partials: header, footer, head, pagination
assets/img/    # images for news posts
assets/team/   # photos for the Team page
*.md           # top-level site pages (research, team, publications, etc.)
_config.yml    # site title, URL, plugins
```

## Adding a News Post

Create a file in `_posts/` named `YYYY-MM-DD-short-title.markdown` with this front matter:

```yaml
---
layout: post
title: Your Post Title Here
date: 2025-01-01 01:00:00 -0700
description: (optional)
img: your-image.jpg        # filename only — file goes in assets/img/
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

Posts appear on `/news` sorted by date (newest first). The `img` field is required — it shows as the thumbnail on the news index.

**Keep the permalink slug all-lowercase.** URLs are case-sensitive on Cloudflare, so `/news/My-Slug` and `/news/my-slug` are different pages — a mixed-case slug 404s for anyone who types or links it in lowercase. The CI build fails if any post permalink contains an uppercase letter.

### Two kinds of news posts

There are two post patterns, and both show up together in the `/news` feed:

1. **Hosted post** (most posts) — written and read on this site. Use the front matter above with a `permalink: /news/short-url-slug`, then write the body below the `---`.
2. **External-link post** — a pointer to coverage on another site (a news article, podcast, press release). Instead of a `permalink` and body, add a `link:` field with the external URL and `sitemap: false`; leave the body empty. On `/news` the thumbnail and title link straight to `link:` (with a `↗` arrow) and open off-site.

```yaml
---
layout: post
title: Cara appears on a CNN special about bats and COVID-19
date: 2020-06-14 01:00:00 +0300
img: bats-cnn.jpg
alt: Brief image alt text.
tags: [bats, COVID-19]
link: https://example.com/the-external-article   # external target
sitemap: false                                    # keep the stub page out of the sitemap
---
```

Do not give an external-link post a `permalink` — it has no on-site page worth linking to, and `sitemap: false` keeps the auto-generated stub out of search results.

## Top-Level Pages

These are Markdown files in the root directory. Each uses `layout: page` unless noted.

| File | URL | Notes |
|---|---|---|
| `index.md` | `/` | `layout: home` |
| `research.md` | `/research` | |
| `publications.md` | `/publications` | |
| `cara-brook.md` | `/cara-brook` | |
| `team.md` | `/team` | Team member photos live in `assets/team/` — see below |
| `values-and-policies.md` | `/values-and-policies` | |
| `join.md` | `/join` | |
| `news.md` | `/news` | Lists all posts automatically |
| `programs.md` | `/programs` | |

## Team Photos

Photos for `team.md` live in `assets/team/`. All headshots must be **exactly 600×600 px** (square, 1:1). When adding a new photo:

1. **Save the original** (unmodified) into `assets/team/originals/` first.
2. Crop the working copy to a square, centered on the person's face, and resize to exactly 600×600 px. If the source is slightly smaller than 600px, a small upscale is fine; the page needs every photo at the same size.
3. Reference the cropped file in `team.md` as usual.

This ensures consistent appearance across all team member photos on the page.

## Navigation

Nav links are hardcoded in `_includes/header.html`. To add/remove a nav item, edit that file directly.

## Site Configuration

`_config.yml` holds the site title, URL (`https://brooklab.org`), timezone, and plugins. The only registered plugin is `jekyll-sitemap`.

`_plugins/outbound_ref_param.rb` is a local build plugin (no gem, always loaded): it appends `?ref=<this site's hostname>` (derived from `_config.yml`'s `url`, e.g. `brooklab.org`) to outbound links at build time, so referrer analytics on the destination site show traffic came from here. It only touches `<a href="...">` tags pointing to an absolute `http(s)` URL on a different hostname, and skips links that already carry a `ref` param. This plugin is shared verbatim across the Brook Lab team's Jekyll sites (coding4conservation, ekipafanihy, e2m2) — it needs no per-site changes since the hostname comes from each site's own `_config.yml`.

## Deployment

- **Production:** the Cloudflare Worker `www` builds and deploys automatically from `main` (Workers Builds: `bundle install && bundle exec jekyll build`, then `npx wrangler deploy`). No manual step needed after pushing. See the Cloudflare Worker section below.
- **CI:** GitHub Actions (`.github/workflows/jekyll.yml`) runs `jekyll build`, HTMLProofer, and a CV-link check on every push/PR to verify the build.

## Todo

- Explore migrating from Jekyll to Eleventy
- Explore consolidating external sites (e2m2, coding4conservation, batid)
- Explore dependencies/build management for ekipafanihy-www

## Cloudflare Worker

The site runs as the Cloudflare Worker `www` (moved from Cloudflare Pages in December 2026; the Pages project is deleted). Hosting and DNS details live in `brooklabteam/www-infra`.

- `wrangler.jsonc`: serves `_site`, runs `src/worker.js` first only for `/pio/*`, and enables `workers.dev` preview URLs. The production domain is a Custom Domain set in the dashboard, not here.
- `src/worker.js`: the Plausible proxy. `ANALYTICS_HOSTS` is the one per-site line; canonical copy is `www-infra/shared/src/worker.js`. Only `brooklab.org` forwards to Plausible; previews and `workers.dev` get an inert response.
- `package.json` exists only for `wrangler`; `.node-version` pins Node. CI runs `wrangler deploy --dry-run` to validate the config.
- `_redirects` rules need an explicit status code (e.g. `301`): Cloudflare defaults to 302 when none is written. CI enforces this.
