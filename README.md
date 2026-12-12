# www - lab homepage

### Basics

**www** is an [Astro](https://astro.build)-generated static site. The published site is built and deployed as a [Cloudflare Worker](https://developers.cloudflare.com/workers/) serving static assets, with a domain registered via [Cloudflare](https://www.cloudflare.com).

### Open questions / to confirm

Items surfaced during a content review that need a human decision before they can be fixed:

**Details to verify (names/numbers I shouldn't guess at):**

- `src/content/posts/` — the 14 posts dated `01:00:00 +0300` show on `/news` (and in their stub URLs) one day before the date in their file name, because 01:00 in UTC+3 is the afternoon before in the site timezone (America/Los_Angeles). Jekyll did the same, so the live dates haven't changed. Newer posts use `-0700`. Changing an offset moves an external-link post's stub URL, so add a redirect for the old one.

- `src/pages/publications.md` — author "Mendendall IH" is likely "Mendenhall IH" (Ian Mendenhall).
- `src/pages/publications.md` — the *Parasites & Vectors* Babesial-infection paper (2019) lists "12 (51): 1307101933"; that page/article field looks corrupted.
- `src/pages/publications.md` — the 2016 *J. R. Soc. Interface* rubella paper: DOI `10.1098/rsif.2015.110` looks truncated (article `20151101` → likely `10.1098/rsif.2015.1101`), and there's a stray `±` right after the year ("2016±").
