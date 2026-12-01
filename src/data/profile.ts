export const PROFILE = {
  name: 'Matthew Habtezgi',
  /** Resume requests go here; no PDF is hosted, so nobody gets a stale one. */
  contactEmail: 'matt@habtem.dev',
}

export interface ProfileLink {
  label: string
  href: string
}

export const PROFILE_LINKS: ProfileLink[] = [
  { label: 'GitHub', href: 'https://github.com/mhbtz1' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/matthew-habtezgi-b4511b1a9/' },
  { label: 'RSS', href: '/rss.xml' },
]
