/**
 * Stays false until the owner approves the site. While false, every page tells
 * search engines not to index it.
 */
export const site = { ownerApproved: false } as const;

/**
 * Address of a form service that accepts a JSON POST. While empty, the quote form
 * prepares a message the visitor sends from their own email. Never put a secret key here.
 */
export const quoteEndpoint = '';

export const navigation = [
  { label: 'Services', path: 'services/' },
  { label: 'Our Work', path: 'our-work/' },
  { label: 'About', path: 'about/' },
  { label: 'Contact', path: 'contact/' },
] as const;

/** Every page a search engine may list once the site is approved. */
export const pages = ['', ...navigation.map(({ path }) => path), 'privacy/'];
