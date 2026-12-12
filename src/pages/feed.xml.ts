// Same feed as Jekyll's feed.xml: RSS 2.0, the 10 newest posts, full rendered HTML as the description.
import { site } from "../site.mjs";
import { getPosts } from "../lib/posts.mjs";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "%a, %d %b %Y %H:%M:%S %z" in the site timezone, from the post's local ISO string.
function rfc822(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2}:\d{2})([+-]\d{2}):(\d{2})$/)!;
  const dow = DAYS[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()];
  return `${dow}, ${m[3]} ${MON[+m[2] - 1]} ${m[1]} ${m[4]} ${m[5]}${m[6]}`;
}

export async function GET() {
  const posts = (await getPosts()).slice(0, 10);
  const items = posts
    .map((post) => {
      const link = post.external ? post.data.link : `${site.url}${post.url}`;
      return `
	  <item>
		<title>${esc(post.data.title)}</title>
		<description>${esc(post.entry.rendered?.html ?? "")}</description>
		<pubDate>${rfc822(post.isoLocal)}</pubDate>
		
		<link>${link}</link>
		
		<guid isPermaLink="true">${link}</guid>
	  </item>
	`;
    })
    .join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
	<title>${esc(site.title)}</title>
	<description>${esc(site.description)}</description>
	<link>${site.url}</link>
	<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
	${items}
  </channel>
</rss>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
