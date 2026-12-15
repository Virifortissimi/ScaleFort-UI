/**
 * Scalefort's own SaaS products. Copy comes from each product's own README, product doc or site
 * description; nothing here (users, prices) is invented. All six are live (confirmed Dec 2026).
 */
export type ProductAudience = 'education' | 'healthcare' | 'business' | 'communities' | 'people';

export interface ScalefortProduct {
  slug: string;
  name: string;
  /** Short category shown above the tagline, e.g. "School management". */
  category: string;
  audience: ProductAudience;
  /** Who it is for, in a few words. */
  forWho: string;
  tagline: string;
  points: readonly [string, string, string];
  url: string;
  /** Display host, e.g. "acadence.ng". */
  host: string;
  logo: string;
  /** Brand colour used for the card's accent bar. */
  accent: string;
}

export const PRODUCT_AUDIENCES: ReadonlyArray<{ key: ProductAudience; label: string }> = [
  { key: 'education', label: 'Education' },
  { key: 'healthcare', label: 'Healthcare' },
  { key: 'business', label: 'Business' },
  { key: 'communities', label: 'Communities' },
  { key: 'people', label: 'Health & lifestyle' },
];

export const PRODUCTS: ReadonlyArray<ScalefortProduct> = [
  {
    slug: 'acadence',
    name: 'Acadence',
    category: 'School management',
    audience: 'education',
    forWho: 'Nursery, primary and secondary schools',
    tagline: 'Run your whole school in one place.',
    points: ['Admissions, results and report cards', 'Fees, invoices and online payments', 'Parent and student portals'],
    url: 'https://acadence.ng',
    host: 'acadence.ng',
    logo: 'assets/images/products/acadence.webp',
    accent: '#0B5D3B',
  },
  {
    slug: 'hospora',
    name: 'Hospora',
    category: 'Hospital operating system',
    audience: 'healthcare',
    forWho: 'Private hospitals',
    tagline: 'Healthcare, connected.',
    points: ['Every service charged, nothing missed', 'HMO and NHIA cover checked at the till', 'A front desk that works when the internet does not'],
    url: 'https://hospora.africa',
    host: 'hospora.africa',
    logo: 'assets/images/products/hospora.svg',
    accent: '#102D46',
  },
  {
    slug: 'datara',
    name: 'Datara',
    category: 'AI business intelligence',
    audience: 'business',
    forWho: 'Small and growing businesses',
    tagline: 'Turn your data into decisions.',
    points: ['Upload your data and see your numbers', 'Find out what changed, and why', 'Ask Datara questions in plain English'],
    url: 'https://datara.ng',
    host: 'datara.ng',
    logo: 'assets/images/products/datara.webp',
    accent: '#10B981',
  },
  {
    slug: 'komuvo',
    name: 'Komuvo',
    category: 'Estate management',
    audience: 'communities',
    forWho: 'Residential estates and communities',
    tagline: 'The operating platform for modern residential communities.',
    points: ['Payments, utilities and electricity tracking', 'Visitor access and security', 'Maintenance and resident communication'],
    url: 'https://getkomuvo.com',
    host: 'getkomuvo.com',
    logo: 'assets/images/products/komuvo.webp',
    accent: '#1F4E8C',
  },
  {
    slug: 'ofiis',
    name: 'Ofiis',
    category: 'Virtual office',
    audience: 'business',
    forWho: 'Remote teams',
    tagline: 'A virtual office for African remote teams.',
    points: ['A desk and live status for everyone', 'Knock and talk in one click', 'Built for weak connections, billed in Naira'],
    url: 'https://ofiis.africa',
    host: 'ofiis.africa',
    logo: 'assets/images/products/ofiis.svg',
    accent: '#0A8DFF',
  },
  {
    slug: 'foodbot',
    name: 'FoodBot',
    category: 'AI nutrition',
    audience: 'people',
    forWho: 'Anyone eating healthier',
    tagline: 'AI meal planning built for African food.',
    points: ['Personal meal plans and shopping lists', 'Recipes and a cooking assistant', 'Track meals, water and exercise'],
    url: 'https://foodbot.ng',
    host: 'foodbot.ng',
    logo: 'assets/images/products/foodbot.webp',
    accent: '#22C55E',
  },
];

/** Adds referral tracking so each product can see visits that came from scalefort.org. */
export function productLink(product: ScalefortProduct, placement: string): string {
  const url = new URL(product.url);
  url.searchParams.set('utm_source', 'scalefort.org');
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', placement);
  return url.toString();
}
