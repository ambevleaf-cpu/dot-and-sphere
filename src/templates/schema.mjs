import { SITE_CONFIG, absoluteUrl } from '../config/site.mjs';

export function organizationSchema(overrides = {}) {
  return {
    '@type': 'Organization',
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.baseUrl,
    logo: absoluteUrl(SITE_CONFIG.schemaLogoPath),
    description:
      'Independent Indian software engineering and SaaS architecture studio specializing in multi-tenant cloud platforms, applied AI workflows, zero-trust security, real-time data pipelines, and interactive 3D web systems.',
    knowsAbout: [
      'Multi-Tenant SaaS Architecture',
      'Custom Software Development',
      'Applied AI and RAG Pipelines',
      'Zero-Trust Security and RBAC',
      'Real-Time Data Telemetry',
      'Web Application and API Engineering',
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: SITE_CONFIG.headquarters.countryCode,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: SITE_CONFIG.emails.primary,
      url: absoluteUrl('/contact'),
      availableLanguage: ['English'],
    },
    ...overrides,
  };
}

export function websiteSchema(overrides = {}) {
  return {
    '@type': 'WebSite',
    name: SITE_CONFIG.brandName,
    url: `${SITE_CONFIG.baseUrl}/`,
    ...overrides,
  };
}

export function webPageSchema({ url, name, description, type = 'WebPage', extra = {} }) {
  return {
    '@type': type,
    name,
    description,
    url: absoluteUrl(url),
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_CONFIG.brandName,
      url: `${SITE_CONFIG.baseUrl}/`,
    },
    ...extra,
  };
}

export function aboutPageSchema({ url = '/about', name, description }) {
  return webPageSchema({
    url,
    name,
    description,
    type: 'AboutPage',
    extra: {
      mainEntity: organizationSchema(),
    },
  });
}

export function contactPageSchema({ url = '/contact', name, description }) {
  return webPageSchema({
    url,
    name,
    description,
    type: 'ContactPage',
    extra: {
      mainEntity: {
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        url: SITE_CONFIG.baseUrl,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          email: SITE_CONFIG.emails.primary,
          url: absoluteUrl('/contact'),
          availableLanguage: ['English'],
        },
      },
    },
  });
}

export function serviceSchema({
  name,
  description,
  url,
  serviceType,
  areaServed = 'Worldwide',
}) {
  return {
    '@type': 'Service',
    name,
    description,
    url: absoluteUrl(url),
    serviceType: serviceType || name,
    areaServed,
    provider: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.baseUrl,
    },
  };
}

export function breadcrumbSchema(items = []) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

export function articleSchema({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  image,
  articleSection,
  keywords,
  type = 'Article',
}) {
  const canonicalUrl = absoluteUrl(url);
  return {
    '@type': type,
    headline,
    description,
    url: canonicalUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    datePublished,
    dateModified: dateModified || datePublished,
    image: absoluteUrl(image || SITE_CONFIG.defaultOgImage),
    inLanguage: 'en',
    ...(articleSection ? { articleSection } : {}),
    ...(Array.isArray(keywords) && keywords.length ? { keywords } : {}),
    author: {
      '@type': 'Organization',
      name: SITE_CONFIG.editorialAuthor,
      url: SITE_CONFIG.baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl(SITE_CONFIG.schemaLogoPath),
      },
    },
  };
}

export function faqSchema(faqs = []) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function serializeJsonLdGraph(nodes = []) {
  const validNodes = nodes.filter(Boolean);
  if (validNodes.length === 0) return '';
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': validNodes,
    },
    null,
    2
  ).replace(/<\//g, '<\\/');
}
