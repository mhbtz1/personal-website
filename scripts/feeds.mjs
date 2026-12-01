/**
 * Builds rss.xml, sitemap.xml, and robots.txt.
 *
 * Shared by scripts/prerender.mjs (writes them into dist/ at build time) and
 * the dev-server middleware in vite.config.ts (serves them live on :5173), so
 * the feed you test locally is byte-for-byte the feed that ships.
 */

export function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** RFC 822, which is what RSS 2.0 requires — not ISO 8601. */
export function rfc822(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString()
}

/** @param {{ items: any[], siteName: string, siteUrl: string }} opts */
export function buildRss({ items, siteName, siteUrl }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(siteName)}</title>
    <link>${siteUrl}/</link>
    <description>Deep dives and notes on inference and GPU infrastructure, ML systems, formal methods, and building with agents.</description>
    <language>en</language>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${items.length ? rfc822(items[0].date) : new Date().toUTCString()}</lastBuildDate>
    <ttl>60</ttl>
${items
  .map(
    (item) => `    <item>
      <title>${xmlEscape(item.title)}</title>
      <link>${xmlEscape(item.url)}</link>
      <guid isPermaLink="true">${xmlEscape(item.url)}</guid>
      <pubDate>${rfc822(item.date)}</pubDate>
      <description>${xmlEscape(item.summary)}</description>${item.tags
        .map((tag) => `\n      <category>${xmlEscape(tag)}</category>`)
        .join('')}
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`
}

/** @param {{ items: any[], paths: string[], siteUrl: string }} opts */
export function buildSitemap({ items, paths, siteUrl }) {
  const postDates = new Map(items.filter((item) => item.path).map((item) => [item.path, item.date]))
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map((path) => {
    const lastmod = postDates.get(path)
    return `  <url>
    <loc>${siteUrl}${path === '/' ? '/' : path}</loc>${
      lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
    }
  </url>`
  })
  .join('\n')}
</urlset>
`
}

/** @param {{ siteUrl: string }} opts */
export function buildRobots({ siteUrl }) {
  return `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`
}
