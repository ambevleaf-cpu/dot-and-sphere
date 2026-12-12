export const SITE_CONFIG = {
  brandName: 'dot and sphere',
  editorialAuthor: 'dot and sphere Engineering',
  baseUrl: 'https://dot-and-sphere.vercel.app',
  headquarters: {
    country: 'India',
    countryCode: 'IN',
  },
  emails: {
    primary: 'connect.btonot@gmail.com',
    secondary: 'ambevleaf@gmail.com',
  },
  gscVerification: 'KhdsDUKISXMhckHyWdWtuPSuORVT7qkq0my5B0aXWjE',
  defaultOgImage: '/images/og-cover.webp',
  logoPath: '/images/logo-icon.webp',
  logoPngPath: '/images/logo-icon.png',
  schemaLogoPath: '/images/logo.webp',
  analytics: {
    ga4MeasurementId: '',
    bingVerification: '',
    clarityProjectId: '',
  },
  navItems: [
    { href: '/', label: '3D Home', key: '/' },
    { href: '/services', label: 'Services', key: '/services' },
    { href: '/about', label: 'About', key: '/about' },
    { href: '/work', label: 'Case Studies', key: '/work' },
    { href: '/docs', label: 'Docs', key: '/docs' },
    { href: '/contact', label: 'Contact', key: '/contact' },
  ],
};

export const LEGACY_ALIAS_MAP = {
  '/service': '/services',
  '/case-study': '/work',
  '/documentation': '/docs',
  '/contract': '/legal',
  '/legal-contract': '/legal',
  '/privacy-policy': '/privacy',
  '/terms-and-condition': '/terms',
  '/cookie-policy': '/cookies',
  '/cookie-preference': '/cookie-preferences',
};

export function absoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return SITE_CONFIG.baseUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_CONFIG.baseUrl}${normalized}`;
}
