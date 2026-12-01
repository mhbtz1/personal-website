export interface FeedItem {
  title: string
  url: string
  path?: string
  date: string
  summary: string
  tags: string[]
}

export function xmlEscape(value: unknown): string
export function rfc822(isoDate: string): string
export function buildRss(opts: { items: FeedItem[]; siteName: string; siteUrl: string }): string
export function buildSitemap(opts: { items: FeedItem[]; paths: string[]; siteUrl: string }): string
export function buildRobots(opts: { siteUrl: string }): string
