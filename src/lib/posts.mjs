// Jekyll's post model, rebuilt from the posts collection.
//  - Posts are ordered newest first (site.posts).
//  - Dates are shown in the site timezone (America/Los_Angeles), as Jekyll did.
//  - A hosted post lives at its front-matter `permalink` (/news/<slug>).
//  - An external-link post (`link:`) has no page of its own, but Jekyll still built a stub page at
//    /YYYY/MM/DD/<file-name-slug>.html (a meta refresh to the article); those URLs are kept.
import { getCollection } from "astro:content";

const TZ = "America/Los_Angeles";

// "2016-05-05 00:00:00 +0300" -> Date (absolute instant)
function parseDate(d) {
  if (d instanceof Date) return d;
  const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})\s*(Z|[+-]\d{2}:?\d{2})?$/);
  if (!m) throw new Error(`Unrecognised post date: ${d}`);
  const off = m[7] === undefined || m[7] === "Z" ? "Z" : m[7].replace(/^([+-]\d{2})(\d{2})$/, "$1:$2");
  return new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${off}`);
}

function parts(date) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZoneName: "longOffset" });
  const o = Object.fromEntries(f.formatToParts(date).map((p) => [p.type, p.value]));
  const off = o.timeZoneName.replace("GMT", "") || "+00:00"; // "-08:00"
  return { year: o.year, month: o.month, day: o.day, hour: o.hour, minute: o.minute, second: o.second, offset: off };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export async function getPosts() {
  const entries = await getCollection("posts");
  const posts = entries.map((e) => {
    const date = parseDate(e.data.date);
    const p = parts(date);
    const file = e.filePath.split("/").pop().replace(/\.(markdown|md)$/, "");
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, ""); // keeps the file name's case, like Jekyll
    // The file name's date is the intended date. The date shown (and an external-link post's stub URL) uses the
    // site timezone, so a `date:` whose offset puts it on another day there would show the wrong day. Fail the build.
    const fileDate = file.slice(0, 10);
    if (`${p.year}-${p.month}-${p.day}` !== fileDate) {
      throw new Error(`Post ${file}: date ${e.data.date} is ${p.year}-${p.month}-${p.day} in ${TZ}, not ${fileDate}. Use 12:00:00 Pacific on the file-name date (-0800 in winter, -0700 in summer).`);
    }
    const external = Boolean(e.data.link);
    const url = external ? `/${p.year}/${p.month}/${p.day}/${slug}.html` : e.data.permalink;
    if (!url) throw new Error(`Post ${file} has neither permalink nor link`);
    return {
      entry: e,
      data: e.data,
      date,
      year: p.year, month: p.month, day: p.day,
      isoLocal: `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${p.offset}`, // sitemap <lastmod>
      long: `${MONTHS[Number(p.month) - 1]} ${Number(p.day)}, ${p.year}`, // "April 5, 2026"
      short: `${MONTHS[Number(p.month) - 1].slice(0, 3)} ${p.day}, ${p.year}`, // "Apr 05, 2026"
      slug,
      external,
      url,
      inSitemap: e.data.sitemap !== false && !external,
    };
  });
  return posts.sort((a, b) => b.date - a.date || (a.entry.id < b.entry.id ? 1 : -1));
}
