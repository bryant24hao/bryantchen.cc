import fs from "fs";
import path from "path";
import matter from "gray-matter";

const contentDir = path.join(process.cwd(), "content");
const locales = ["zh", "zh-tw", "en"];
const hreflang = {
  zh: "zh-Hans",
  "zh-tw": "zh-Hant-TW",
  en: "en",
};
const baseUrl = "https://bryantchen.cc";
const staticRoutes = [
  "",
  "/thoughts",
  "/posts",
  "/talks",
  "/projects",
  "/about",
  "/evolution",
];

function getPostSlugs(locale) {
  const dir = path.join(contentDir, locale, "posts");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf-8");
      const { data } = matter(raw);
      if (data.draft) return null;
      return {
        slug: f.replace(/\.(mdx|md)$/, ""),
        date: data.date,
      };
    })
    .filter(Boolean);
}

function xhtmlLinks(pathWithoutLocale, availableLocales) {
  const links = availableLocales.map(
    (lang) =>
      `    <xhtml:link rel="alternate" hreflang="${hreflang[lang]}" href="${baseUrl}/${lang}${pathWithoutLocale}"/>`
  );
  links.push(
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}/zh${pathWithoutLocale}"/>`
  );
  return links.join("\n");
}

function urlEntry(lang, pathWithoutLocale, lastmod, availableLocales) {
  return `  <url>
    <loc>${baseUrl}/${lang}${pathWithoutLocale}</loc>
    <lastmod>${lastmod}</lastmod>
${xhtmlLinks(pathWithoutLocale, availableLocales)}
  </url>`;
}

const entries = [];
const today = new Date().toISOString().split("T")[0];

// Static routes — available in all locales
for (const route of staticRoutes) {
  for (const lang of locales) {
    entries.push(urlEntry(lang, route, today, locales));
  }
}

// Posts — only emit hreflang for locales that actually have the slug
const slugsByLocale = Object.fromEntries(
  locales.map((lang) => [lang, getPostSlugs(lang)])
);
const allSlugs = new Set(
  locales.flatMap((lang) => slugsByLocale[lang].map((p) => p.slug))
);

for (const slug of allSlugs) {
  const available = locales.filter((lang) =>
    slugsByLocale[lang].some((p) => p.slug === slug)
  );
  for (const lang of available) {
    const post = slugsByLocale[lang].find((p) => p.slug === slug);
    const lastmod = post.date.slice(0, 10);
    entries.push(urlEntry(lang, `/posts/${slug}`, lastmod, available));
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;

fs.writeFileSync(path.join("public", "sitemap.xml"), xml);
console.log(`Sitemap generated: ${entries.length} URLs`);
