/**
 * Opaque-box E2E specification derived from ORIGINAL_REQUEST.md and PROJECT.md.
 * Zero dependency on internal SSG template or build source modules.
 */

export const CANONICAL_ORIGIN = 'https://dot-and-sphere.vercel.app';
export const GSC_VERIFICATION_TOKEN = 'KhdsDUKISXMhckHyWdWtuPSuORVT7qkq0my5B0aXWjE';
export const VERIFIED_CONTACT_EMAILS = ['connect.btonot@gmail.com', 'ambevleaf@gmail.com'];

/**
 * 16 core, supporting, and trust routes (+ custom /404 probe).
 */
export const CORE_TRUST_ROUTES = [
  {
    route: '/',
    category: 'home',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: true,
    requiredSchemas: ['Organization', 'WebSite'],
    minWords: 20, // Compact HUD on 3D WebGL showcase
  },
  {
    route: '/services',
    category: 'services-hub',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: true,
    requiredSchemas: [['WebPage', 'CollectionPage'], ['Service', 'ProfessionalService'], 'FAQPage', 'BreadcrumbList'],
    minWords: 400,
  },
  {
    route: '/about',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['AboutPage', 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/solutions',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 250,
  },
  {
    route: '/technologies',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 250,
  },
  {
    route: '/case-studies',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/portfolio',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/work',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 150,
  },
  {
    route: '/docs',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: ['website', 'article'],
    requiresGsc: false,
    requiredSchemas: [['WebPage', 'TechArticle'], 'BreadcrumbList'],
    minWords: 250,
  },
  {
    route: '/contact',
    category: 'core',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['ContactPage', 'BreadcrumbList'],
    minWords: 150,
  },
  {
    route: '/security',
    category: 'trust',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/legal',
    category: 'trust',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 150,
  },
  {
    route: '/privacy',
    category: 'trust',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 150,
  },
  {
    route: '/terms',
    category: 'trust',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 150,
  },
  {
    route: '/cookies',
    category: 'trust',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 150,
  },
  {
    route: '/cookie-preferences',
    category: 'utility-noindex',
    indexable: false,
    inSitemap: false,
    ogType: 'website',
    requiresGsc: false,
    requiredSchemas: ['BreadcrumbList'],
    minWords: 60,
  },
];

/**
 * All 7 commercial service pages required by ORIGINAL_REQUEST.md R2.
 */
export const SERVICE_ROUTES = [
  {
    route: '/services/saas-development',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['saas', 'development'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
  {
    route: '/services/custom-software-development',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['custom', 'software'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
  {
    route: '/services/saas-mvp-development',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['mvp'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
  {
    route: '/services/web-application-development',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['web', 'application'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
  {
    route: '/services/ai-saas-development',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['ai'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
  {
    route: '/services/api-development',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['api'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
  {
    route: '/services/saas-ui-ux-design',
    category: 'service',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    keywordTokens: ['ui', 'ux', 'design'],
    requiredSchemas: ['Service', 'WebPage', 'BreadcrumbList', 'FAQPage'],
    minWords: 600,
  },
];

/**
 * Industry hub + all 6 industry vertical pages required by ORIGINAL_REQUEST.md R2.
 */
export const INDUSTRY_ROUTES = [
  {
    route: '/industries',
    category: 'industries-hub',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['healthcare', 'fintech', 'logistics'],
    requiredSchemas: [['CollectionPage', 'WebPage'], 'BreadcrumbList'],
    minWords: 250,
  },
  {
    route: '/industries/healthcare',
    category: 'industry',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['healthcare', 'clinical', 'patient', 'hipaa', 'ehr', 'audit'],
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 500,
  },
  {
    route: '/industries/fintech',
    category: 'industry',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['fintech', 'ledger', 'payment', 'idempoten', 'reconciliation', 'financial'],
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 500,
  },
  {
    route: '/industries/education',
    category: 'industry',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['education', 'edtech', 'learning', 'lms', 'student', 'curriculum'],
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 500,
  },
  {
    route: '/industries/ecommerce',
    category: 'industry',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['ecommerce', 'e-commerce', 'inventory', 'checkout', 'catalog', 'order'],
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 500,
  },
  {
    route: '/industries/real-estate',
    category: 'industry',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['real estate', 'proptech', 'property', 'lease', 'listing', 'tenant'],
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 500,
  },
  {
    route: '/industries/logistics',
    category: 'industry',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    domainTerms: ['logistics', 'supply chain', 'shipment', 'fleet', 'telemetry', 'warehouse'],
    requiredSchemas: ['WebPage', 'BreadcrumbList'],
    minWords: 500,
  },
];

/**
 * 6 fixed blog hubs required by ORIGINAL_REQUEST.md R2.
 */
export const BLOG_HUB_ROUTES = [
  {
    route: '/blog',
    category: 'blog-hub',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiredSchemas: [['CollectionPage', 'Blog', 'WebPage'], 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/blog/saas-development',
    category: 'blog-topic-hub',
    cluster: 'A',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiredSchemas: [['CollectionPage', 'Blog', 'WebPage'], 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/blog/startup-guide',
    category: 'blog-topic-hub',
    cluster: 'B',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiredSchemas: [['CollectionPage', 'Blog', 'WebPage'], 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/blog/saas-architecture',
    category: 'blog-topic-hub',
    cluster: 'C',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiredSchemas: [['CollectionPage', 'Blog', 'WebPage'], 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/blog/saas-business',
    category: 'blog-topic-hub',
    cluster: 'D',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiredSchemas: [['CollectionPage', 'Blog', 'WebPage'], 'BreadcrumbList'],
    minWords: 200,
  },
  {
    route: '/blog/saas-cost',
    category: 'blog-topic-hub',
    cluster: 'E',
    indexable: true,
    inSitemap: true,
    ogType: 'website',
    requiredSchemas: [['CollectionPage', 'Blog', 'WebPage'], 'BreadcrumbList'],
    minWords: 200,
  },
];

export const BLOG_HUB_SET = new Set(BLOG_HUB_ROUTES.map((r) => r.route));
export const BLOG_TOPIC_HUB_ROUTES = BLOG_HUB_ROUTES.filter((r) => r.route !== '/blog');
export const REQUIRED_BLOG_ARTICLE_COUNT = 26;

export const FIXED_PAGE_SPECS = [
  ...CORE_TRUST_ROUTES,
  ...SERVICE_ROUTES,
  ...INDUSTRY_ROUTES,
  ...BLOG_HUB_ROUTES,
];

/**
 * Legacy alias redirects (9 redirects; /case-studies MUST be standalone 200).
 */
export const LEGACY_ALIAS_REDIRECTS = [
  { source: '/service', validTargets: ['/services'] },
  { source: '/case-study', validTargets: ['/case-studies', '/work'] },
  { source: '/contract', validTargets: ['/legal'] },
  { source: '/legal-contract', validTargets: ['/legal'] },
  { source: '/privacy-policy', validTargets: ['/privacy'] },
  { source: '/terms-and-condition', validTargets: ['/terms'] },
  { source: '/cookie-policy', validTargets: ['/cookies'] },
  { source: '/cookie-preference', validTargets: ['/cookie-preferences'] },
  { source: '/documentation', validTargets: ['/docs'] },
];

export const TRAILING_SLASH_PROBES = [
  { source: '/services/', target: '/services' },
  { source: '/about/', target: '/about' },
  { source: '/industries/fintech/', target: '/industries/fintech' },
  { source: '/services/saas-development/', target: '/services/saas-development' },
  { source: '/blog/', target: '/blog' },
];

export const HTML_EXT_PROBES = [
  { source: '/services.html', target: '/services' },
  { source: '/about.html', target: '/about' },
  { source: '/index.html', target: '/' },
];

export const REQUIRED_SECURITY_HEADERS = [
  'x-content-type-options',
  'x-frame-options',
  'referrer-policy',
  'permissions-policy',
  'content-security-policy',
];

/**
 * Zero-fabrication ban rules derived from ORIGINAL_REQUEST.md R3/R4 & Acceptance Criteria.
 */
export const BANNED_JSONLD_KEYS = new Set([
  'aggregaterating',
  'ratingvalue',
  'reviewcount',
  'bestrating',
  'worstrating',
  'review',
  'reviewbody',
  'award',
  'awards',
]);

export const BANNED_JSONLD_TYPES = new Set([
  'aggregaterating',
  'review',
  'person',
  'award',
]);

const TESTIMONIAL_CLAUSE_BOUNDARY_RE = /(?:[.!?;:\n\r|()[\]{}–—]|--|\s-+|-+\s)/g;

const POLICY_VERB_BASE =
  '(?:publish|post|display|show|include|use|add|create|fabricate|invent|host|feature|present|keep|allow|accept)';
const POLICY_VERB_INFLECTED =
  '(?:publish(?:es|ed)?|post(?:s|ed)?|display(?:s|ed)?|show(?:s|ed|n)?|include(?:s|d)?|use(?:s|d)?|add(?:s|ed)?|create(?:s|d)?|fabricate(?:s|d)?|invent(?:s|ed)?|host(?:s|ed)?|feature(?:s|d)?|present(?:s|ed)?|keep(?:s)?|kept|allow(?:s|ed)?|accept(?:s|ed)?)';
const POLICY_VERB_GERUND =
  '(?:publishing|posting|displaying|showing|including|using|adding|creating|fabricating|inventing|hosting|featuring|presenting|keeping|allowing|accepting)';

const SAFE_NEGATION_ADVERB =
  '(?:(?:ever|knowingly|intentionally|deliberately|publicly|directly|simply)\\s+)?';

const PROOF_NP_MODIFIER =
  '(?:fake|fabricated|invented|synthetic|unverified|unsubstantiated|placeholder|inflated|made-up|fictional|dummy|mock|false|misleading|artificial|exaggerated|anonymous|paid|sponsored|vanity|marketing|sample|test|temp|temporary|generic|client|customer|user|partner|vendor|third-party|ai-generated|company|founder|team|revenue|growth|star|social|real)';
const PROOF_NP_NOUN =
  '(?:case\\s+studies|social\\s+proof|stories|reviews|testimonials?|logos|metrics|claims|quotes|ratings|awards|badges|statistics|stats|bios|profiles|names|numbers|figures|percentages|counts|results|benchmarks|endorsements|certifications|references|examples|projects|clients|portfolios)';

const PROOF_NP = `(?:(?:${PROOF_NP_MODIFIER}\\s+){0,3}${PROOF_NP_NOUN})`;
const NEGATED_OBJECT_TAIL = `(?:(?:any|a|an|such)\\s+|(?:any\\s+)?${PROOF_NP}(?:\\s*,\\s*${PROOF_NP})*(?:\\s*,\\s*|\\s+)(?:(?:or|nor)(?:\\s+(?:any|a|an|such))?|and(?:\\s+(?:any|such))?)\\s+)?$`;

const NEGATED_POLICY_VERB_RE = new RegExp(
  `\\b(?:do\\s+not|don['’]t|does\\s+not|doesn['’]t|did\\s+not|didn['’]t|will\\s+not|won['’]t|cannot|can['’]t|could\\s+not|couldn['’]t|would\\s+not|wouldn['’]t|must\\s+not|mustn['’]t|should\\s+not|shouldn['’]t|refuses?\\s+to|declines?\\s+to)\\s+${SAFE_NEGATION_ADVERB}${POLICY_VERB_BASE}\\s+${NEGATED_OBJECT_TAIL}`,
  'i'
);
const NEVER_POLICY_VERB_RE = new RegExp(
  `\\b(?:never|have\\s+not|haven['’]t|has\\s+not|hasn['’]t)\\s+${SAFE_NEGATION_ADVERB}${POLICY_VERB_INFLECTED}\\s+${NEGATED_OBJECT_TAIL}`,
  'i'
);
const GERUND_NEGATED_POLICY_RE = new RegExp(
  `\\b(?:without|(?:are|is|am|were|was)\\s+not|never)\\s+${SAFE_NEGATION_ADVERB}${POLICY_VERB_GERUND}\\s+${NEGATED_OBJECT_TAIL}`,
  'i'
);
const DIRECT_NEGATION_RE = new RegExp(
  `\\b(?:zero|no|without)\\s+${NEGATED_OBJECT_TAIL}`,
  'i'
);

export const BANNED_COPY_PATTERNS = [
  { code: 'STUB_COMING_SOON', regex: /\bcoming soon\b/i, label: 'Coming Soon stub' },
  { code: 'STUB_UPDATING_PORTFOLIO', regex: /\bupdating portfolio\b/i, label: 'Updating Portfolio stub' },
  { code: 'STUB_LOREM_IPSUM', regex: /\blorem ipsum\b/i, label: 'Lorem ipsum placeholder' },
  {
    code: 'STUB_PLACEHOLDER_TESTIMONIAL',
    regex: /\b(?:placeholder\s+testimonials?|testimonials?\s+placeholder)\b/i,
    label: 'Placeholder testimonial',
    isAllowedMatch(text, match) {
      const idx = match.index ?? 0;
      const windowStart = Math.max(0, idx - 220);
      const before = text.slice(windowStart, idx);
      let lastBoundaryEnd = 0;
      for (const bMatch of before.matchAll(TESTIMONIAL_CLAUSE_BOUNDARY_RE)) {
        lastBoundaryEnd = (bMatch.index ?? 0) + bMatch[0].length;
      }
      const clause = before.slice(lastBoundaryEnd).replace(/[*_`]+/g, '');
      return (
        NEGATED_POLICY_VERB_RE.test(clause) ||
        NEVER_POLICY_VERB_RE.test(clause) ||
        GERUND_NEGATED_POLICY_RE.test(clause) ||
        DIRECT_NEGATION_RE.test(clause)
      );
    },
  },
  { code: 'STUB_TBD', regex: /\bTBD\b/, label: 'TBD placeholder' },
  { code: 'STUB_TODO', regex: /\bTODO\b/, label: 'TODO placeholder' },
  { code: 'FAKE_SEO_VOLUME', regex: /search\s+volume\s*[:=]\s*\d/i, label: 'Fabricated search volume metric' },
  { code: 'FAKE_MONTHLY_SEARCHES', regex: /monthly\s+searches\s*[:=]?\s*\d/i, label: 'Fabricated monthly searches metric' },
  { code: 'FAKE_KD_METRIC', regex: /\b(?:KD|keyword\s+difficulty)\s*[:=]\s*\d/i, label: 'Fabricated keyword difficulty metric' },
  {
    code: 'FAKE_SCALE_CLAIMS',
    regex: /\b\d{2,}\+\s*(?:clients|projects|deployments|engineers|enterprise\s+clients)\b/i,
    label: 'Fabricated client/project/engineer count',
  },
  {
    code: 'FAKE_CERTIFICATION_CLAIM',
    regex: /\b(?:we\s+are\s+|dot\s+and\s+sphere\s+is\s+)?(?:SOC\s*2\s*(?:Type\s*(?:I|II|1|2)\s*)?certified|ISO\s*27001\s*certified|HIPAA\s*certified|PCI[\s-]*DSS\s*certified)\b/i,
    label: 'Fabricated compliance certification claim',
  },
  { code: 'FAKE_COMPANY_NAME', regex: /\b(?:Acme Corp|TechCorp)\b/, label: 'Placeholder company name' },
  { code: 'FAKE_PERSON_NAME', regex: /\b(?:Jane Doe|John Doe)\b/, label: 'Placeholder person name' },
];

export const BANNED_UI_LEAK_PATTERNS = [
  { code: 'UI_RESEND_LEAK', regex: /\bvia\s+Resend\b/i, label: 'Internal Resend email vendor leak in UI' },
  { code: 'UI_SENDING_RESEND_LEAK', regex: /Sending\s+via\s+Resend/i, label: 'Sending via Resend UI leak' },
];

/**
 * Normalizes a pathname extracted from a URL or href (strips origin, query, hash, trailing slash).
 */
export function normalizeRoutePath(hrefOrUrl) {
  if (!hrefOrUrl) return null;
  let pathname;
  try {
    if (hrefOrUrl.startsWith('http://') || hrefOrUrl.startsWith('https://')) {
      const u = new URL(hrefOrUrl);
      if (
        u.origin !== CANONICAL_ORIGIN &&
        u.hostname !== '127.0.0.1' &&
        u.hostname !== 'localhost' &&
        u.hostname !== '[::1]' &&
        u.hostname !== '::1'
      ) {
        return null;
      }
      pathname = u.pathname;
    } else if (hrefOrUrl.startsWith('/') && !hrefOrUrl.startsWith('//')) {
      pathname = hrefOrUrl.split(/[?#]/)[0];
    } else {
      return null;
    }
  } catch {
    return null;
  }
  if (!pathname) return '/';
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }
  return pathname;
}

/**
 * Extracts pathname from an internal URL or href (strips origin, query, hash,
 * while preserving trailing '/' and '.html' so link checks catch redirect targets).
 */
export function extractInternalHrefPath(hrefOrUrl) {
  if (!hrefOrUrl) return null;
  let pathname;
  try {
    if (hrefOrUrl.startsWith('http://') || hrefOrUrl.startsWith('https://')) {
      const u = new URL(hrefOrUrl);
      if (
        u.origin !== CANONICAL_ORIGIN &&
        u.hostname !== '127.0.0.1' &&
        u.hostname !== 'localhost' &&
        u.hostname !== '[::1]' &&
        u.hostname !== '::1'
      ) {
        return null;
      }
      pathname = u.pathname;
    } else if (hrefOrUrl.startsWith('/') && !hrefOrUrl.startsWith('//')) {
      pathname = hrefOrUrl.split(/[?#]/)[0];
    } else {
      return null;
    }
  } catch {
    return null;
  }
  return pathname || '/';
}

/**
 * Checks whether a path looks like a blog article route (under /blog/<slug>, not one of the 6 hubs).
 */
export function isBlogArticlePath(pathname) {
  if (!pathname || !pathname.startsWith('/blog/')) return false;
  if (BLOG_HUB_SET.has(pathname)) return false;
  const rest = pathname.slice('/blog/'.length);
  return rest.length > 0 && !rest.includes('/') && !rest.endsWith('.html');
}

/**
 * Dynamically discovers blog article URLs from /sitemap.xml and /blog + 5 topic hubs.
 * Avoids hardcoding 26 arbitrary article slugs while enforcing >= 26 unique articles across Clusters A-E.
 */
export async function discoverBlogArticles(client, parseSitemapXml, parseHtmlDocument) {
  const discovered = new Set();
  const sitemapArticles = new Set();
  const hubArticleMap = new Map();
  const hubStatuses = new Map();

  // 1. Discover from sitemap.xml
  const sitemapRes = await client.getText('/sitemap.xml');
  if (sitemapRes.status === 200) {
    const parsed = parseSitemapXml(sitemapRes.bodyText);
    for (const entry of parsed.urls) {
      const p = normalizeRoutePath(entry.loc);
      if (isBlogArticlePath(p)) {
        discovered.add(p);
        sitemapArticles.add(p);
      }
    }
  }

  // 2. Discover from /blog and the 5 topic hubs
  for (const hub of BLOG_HUB_ROUTES) {
    const res = await client.getText(hub.route);
    hubStatuses.set(hub.route, res.status);
    const linksInHub = new Set();
    if (res.status === 200) {
      const doc = parseHtmlDocument(res.bodyText);
      for (const a of doc.anchors) {
        if (a.inNoscript || a.isHidden) continue;
        const p = normalizeRoutePath(a.href);
        if (isBlogArticlePath(p)) {
          discovered.add(p);
          linksInHub.add(p);
        }
      }
    }
    hubArticleMap.set(hub.route, Array.from(linksInHub).sort());
  }

  return {
    articles: Array.from(discovered).sort(),
    sitemapArticles,
    hubArticleMap,
    hubStatuses,
  };
}
