import { SITE_CONFIG } from '../../config/site.mjs';
import { escapeHtml, renderBreadcrumbs } from '../../templates/layout.mjs';
import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  webPageSchema,
} from '../../templates/schema.mjs';

export const BLOG_DEFAULT_PUBLISHED = '2026-11-30';
export const BLOG_DEFAULT_MODIFIED = '2026-12-08';

export const BLOG_IMAGE_ASSETS = {
  cloud: {
    name: 'cloud',
    fallbackExt: 'jpg',
    width: 800,
    height: 598,
    defaultAlt: 'Multi-tenant cloud SaaS infrastructure and distributed systems visual',
  },
  analytics: {
    name: 'analytics',
    fallbackExt: 'jpg',
    width: 800,
    height: 447,
    defaultAlt: 'SaaS telemetry, usage metering, and cost engineering analytics visual',
  },
  ai: {
    name: 'ai',
    fallbackExt: 'jpg',
    width: 800,
    height: 800,
    defaultAlt: 'Applied AI workflows, retrieval architecture, and guardrail engineering visual',
  },
  security: {
    name: 'security',
    fallbackExt: 'jpg',
    width: 800,
    height: 800,
    defaultAlt: 'Zero-trust SaaS security, RBAC isolation, and Row-Level Security visual',
  },
  mobile: {
    name: 'mobile',
    fallbackExt: 'jpg',
    width: 800,
    height: 800,
    defaultAlt: 'B2B SaaS product UX, onboarding flow, and MVP engineering visual',
  },
  global: {
    name: 'global',
    fallbackExt: 'jpg',
    width: 800,
    height: 800,
    defaultAlt: 'Global software engineering studio, API mesh, and delivery architecture visual',
  },
};

export const BLOG_TOPIC_HUBS = [
  {
    cluster: 'A',
    route: '/blog/saas-development',
    name: 'SaaS Development',
    kicker: 'Cluster A // SaaS Development',
    summary:
      'Production engineering patterns for multi-tenant B2B platforms: RBAC, SAML/OIDC SSO, idempotent billing webhooks, zero-downtime migrations, onboarding UX, and fair job queues.',
    visualKey: 'cloud',
  },
  {
    cluster: 'B',
    route: '/blog/startup-guide',
    name: 'Startup Guide',
    kicker: 'Cluster B // SaaS Startups',
    summary:
      'Founder playbooks for shipping durable B2B MVPs, hardening AI-generated prototypes, passing technical due diligence, evaluating India studios, and converting design-partner pilots.',
    visualKey: 'mobile',
  },
  {
    cluster: 'C',
    route: '/blog/saas-architecture',
    name: 'SaaS Architecture',
    kicker: 'Cluster C // System Design',
    summary:
      'Deep dives into PostgreSQL Row-Level Security, permission-aware enterprise RAG, OpenAPI 3.1 contract-first APIs, OpenTelemetry tenant tracing, and WebGL Core Web Vitals.',
    visualKey: 'security',
  },
  {
    cluster: 'D',
    route: '/blog/saas-business',
    name: 'SaaS Business',
    kicker: 'Cluster D // Business & Governance',
    summary:
      'Engineering economics and enterprise readiness: usage-based metering pipelines, decoupled entitlement catalogs, security questionnaires, vertical SaaS models, and IP custody.',
    visualKey: 'analytics',
  },
  {
    cluster: 'E',
    route: '/blog/saas-cost',
    name: 'SaaS Cost & TCO',
    kicker: 'Cluster E // Custom Software & TCO',
    summary:
      'Structured frameworks for custom software vs. off-the-shelf SaaS TCO, architectural cost drivers, strangler-fig legacy modernization, LLM token governance, and engineering pods.',
    visualKey: 'global',
  },
];

export function renderBlogPicture(assetKey, altText) {
  const asset = BLOG_IMAGE_ASSETS[assetKey] || BLOG_IMAGE_ASSETS.cloud;
  const resolvedAlt =
    altText && String(altText).trim().length >= 4
      ? String(altText).trim()
      : asset.defaultAlt;

  return `<div class="media-frame">
            <picture>
              <source srcset="/images/${asset.name}.avif" type="image/avif" />
              <source srcset="/images/${asset.name}.webp" type="image/webp" />
              <img src="/images/${asset.name}.${asset.fallbackExt}" width="${asset.width}" height="${asset.height}" alt="${escapeHtml(resolvedAlt)}" loading="lazy" decoding="async" />
            </picture>
          </div>`;
}

function renderArticleCard(article, index) {
  const indexLabel = String(index + 1).padStart(2, '0');
  const kickerText = article.kicker || `Article ${indexLabel}`;
  const summaryText = article.heroLead || article.description;
  const metaLabel = article.readingDepth || 'Technical Guide';

  return `<article class="card blog-card">
            <div class="section-kicker">${escapeHtml(kickerText)}</div>
            <h3>${escapeHtml(article.h1)}</h3>
            <p>${escapeHtml(summaryText)}</p>
            <div class="blog-card-actions">
              <a href="${escapeHtml(article.route)}" class="btn btn-secondary btn-sm">Read Guide →</a>
              <span class="article-meta-pill mono">${escapeHtml(metaLabel)}</span>
            </div>
          </article>`;
}

export function buildBlogHubPage(spec) {
  const isMainHub = spec.route === '/blog';
  const breadcrumbs = isMainHub
    ? [
        { name: 'Home', url: '/' },
        { name: 'Blog', url: '/blog' },
      ]
    : [
        { name: 'Home', url: '/' },
        { name: 'Blog', url: '/blog' },
        { name: spec.crumbLabel, url: spec.route },
      ];

  const articles = Array.isArray(spec.articles) ? spec.articles : [];
  const topicHubCards = Array.isArray(spec.topicHubCards) ? spec.topicHubCards : [];
  const pillars = Array.isArray(spec.pillars) ? spec.pillars : [];
  const commercialLinks = Array.isArray(spec.commercialLinks) ? spec.commercialLinks : [];
  const overviewParagraphs = Array.isArray(spec.overviewParagraphs)
    ? spec.overviewParagraphs
    : [];
  const lastmod = spec.lastmod || BLOG_DEFAULT_MODIFIED;

  const overviewHtml = overviewParagraphs
    .map(
      (para, idx) =>
        `<p style="font-size: 15.5px; color: var(--c-700); line-height: 1.72;${
          idx < overviewParagraphs.length - 1 ? ' margin-bottom: 16px;' : ''
        }">${para}</p>`
    )
    .join('\n          ');

  const topicHubGridHtml =
    topicHubCards.length > 0
      ? `    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">${escapeHtml(spec.hubsSectionKicker || 'Five Editorial Clusters')}</div>
            <h2 class="section-title">${escapeHtml(spec.hubsSectionTitle || 'Explore Topic Hubs Across the SaaS Lifecycle')}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.hubsSectionDesc || 'Browse each engineering cluster by architectural domain, startup phase, or budget decision.')}</p>
        </div>
        <div class="grid-3">
          ${topicHubCards
            .map(
              (hub) => `<article class="card blog-card">
            <div class="section-kicker">${escapeHtml(hub.kicker)}</div>
            <h3>${escapeHtml(hub.name)}</h3>
            <p>${escapeHtml(hub.summary)}</p>
            <div class="blog-card-actions">
              <a href="${escapeHtml(hub.route)}" class="btn btn-secondary btn-sm">Open ${escapeHtml(hub.name)} Hub →</a>
            </div>
          </article>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>\n`
      : '';

  const articlesSectionClass = topicHubCards.length > 0 ? 'section' : 'section section-cement';
  const articlesBodyHtml =
    articles.length > 0
      ? `<div class="grid-3">
          ${articles.map((article, idx) => renderArticleCard(article, idx)).join('\n          ')}
        </div>`
      : `<div class="card">
          <div class="section-kicker">Editorial Index // Architecture Focus</div>
          <h3>${escapeHtml(spec.emptyArticlesHeading || 'Technical Deep Dives Organized Around Core Engineering Decisions')}</h3>
          <p>${escapeHtml(
            spec.emptyArticlesNote ||
              'Use the engineering pillars below alongside our live service specifications, architecture documentation, and security blueprints while this cluster index expands.'
          )}</p>
          <div class="blog-card-actions">
            ${commercialLinks
              .slice(0, 3)
              .map(
                (link) =>
                  `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
              )
              .join('\n            ')}
          </div>
        </div>`;

  const pillarsHtml =
    pillars.length > 0
      ? `    <section class="section${topicHubCards.length > 0 ? ' section-cement' : ''}">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">${escapeHtml(spec.pillarsKicker || 'Core Engineering Principles')}</div>
            <h2 class="section-title">${escapeHtml(spec.pillarsTitle || 'Key Architectural Themes Covered Here')}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.pillarsDesc || 'Every technical note follows strict production invariants verified in real multi-tenant systems.')}</p>
        </div>
        <div class="pillar-list">
          ${pillars
            .map(
              (item) => `<div class="pillar-item">
            <strong>${escapeHtml(item.title)}</strong>
            <p>${escapeHtml(item.body)}</p>
          </div>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>\n`
      : '';

  const commercialPillsHtml = commercialLinks
    .map(
      (link) => `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
    )
    .join('\n          ');

  const cta = spec.ctaBand || {
    title: 'Need Principal Architects to Review Your SaaS System?',
    body: 'Share your product stage, tenancy constraints, or modernization goals to receive an engineering scoping consultation from dot and sphere.',
    primaryLabel: 'Discuss Your Architecture',
    primaryUrl: '/contact',
    secondaryLabel: 'Explore SaaS Services',
    secondaryUrl: '/services',
  };

  const mainHtml = `    <section class="page-hero">
      <div class="container page-hero-inner">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="status-chip">
          <span class="pulse-dot"></span>
          <span class="mono">${escapeHtml(spec.kicker)}</span>
        </div>
        <h1>${escapeHtml(spec.h1)}</h1>
        <p class="section-desc">${escapeHtml(spec.heroLead)}</p>
        <div class="article-meta-bar">
          <span class="article-meta-pill">By ${escapeHtml(SITE_CONFIG.editorialAuthor)}</span>
          <span class="article-meta-pill mono">Updated ${escapeHtml(lastmod)}</span>
          ${!isMainHub ? '<a href="/blog" class="article-meta-pill">All Engineering Topics →</a>' : ''}
        </div>
        <div class="hero-actions">
          <a href="${escapeHtml(spec.primaryCta?.url || '/contact')}" class="btn btn-primary">${escapeHtml(spec.primaryCta?.label || 'Request Architecture Consultation')} →</a>
          <a href="${escapeHtml(spec.secondaryCta?.url || '/services')}" class="btn btn-secondary">${escapeHtml(spec.secondaryCta?.label || 'Explore Services')}</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split-layout">
        <div>
          <div class="section-kicker">${escapeHtml(spec.overviewKicker || 'Editorial Scope')}</div>
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(spec.overviewHeading)}</h2>
          ${overviewHtml}
        </div>
        <div>
          ${renderBlogPicture(spec.visualKey, spec.visualAlt)}
          <div class="callout-dark" style="margin-top: 20px;">
            <div class="section-kicker">Editorial Standards</div>
            <h3>Written by dot and sphere Engineering</h3>
            <ul class="check-list">
              ${(spec.standardsList || [
                'Grounded in production multi-tenant PostgreSQL, API, and cloud engineering.',
                'Zero fabricated statistics, placeholder benchmarks, or fictional case studies.',
                'Direct mapping from architectural trade-offs to commercial service delivery.',
              ])
                .map((item) => `<li>${escapeHtml(item)}</li>`)
                .join('\n              ')}
            </ul>
          </div>
        </div>
      </div>
    </section>

${topicHubGridHtml}    <section class="${articlesSectionClass}">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">${escapeHtml(spec.articlesSectionKicker || 'Published Guides')}</div>
            <h2 class="section-title">${escapeHtml(spec.articlesSectionTitle || 'Technical Articles in This Cluster')}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.articlesSectionDesc || 'Deep-dive architectural playbooks written for founders, CTOs, and product engineering leads.')}</p>
        </div>
        ${articlesBodyHtml}
      </div>
    </section>

${pillarsHtml}    <section class="section${topicHubCards.length > 0 ? '' : ' section-cement'}">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Connected Capabilities</div>
            <h2 class="section-title">Commercial Services &amp; Technical References</h2>
          </div>
          <p class="section-desc">Move from architectural research directly into scoping, implementation, and security verification.</p>
        </div>
        <div class="tag-row" style="margin-bottom: 32px;">
          ${commercialPillsHtml}
        </div>
        <div class="cta-band">
          <div>
            <h2>${escapeHtml(cta.title)}</h2>
            <p>${escapeHtml(cta.body)}</p>
          </div>
          <div class="hero-actions" style="margin-top: 0;">
            <a href="${escapeHtml(cta.primaryUrl)}" class="btn btn-dark">${escapeHtml(cta.primaryLabel)} →</a>
            <a href="${escapeHtml(cta.secondaryUrl)}" class="btn btn-secondary">${escapeHtml(cta.secondaryLabel)}</a>
          </div>
        </div>
      </div>
    </section>`;

  const mdHubLines = topicHubCards.length
    ? `\n\n## Topic Hubs\n${topicHubCards
        .map((hub) => `- [${hub.name}](${hub.route}): ${hub.summary}`)
        .join('\n')}`
    : '';

  const mdArticleLines = articles.length
    ? `\n\n## Technical Guides\n${articles
        .map((a) => `- [${a.h1}](${a.route}): ${a.description}`)
        .join('\n')}`
    : '';

  const mdPillarLines = pillars.length
    ? `\n\n## Core Engineering Themes\n${pillars
        .map((p) => `- **${p.title}:** ${p.body}`)
        .join('\n')}`
    : '';

  const mdCommercialLines = commercialLinks.length
    ? `\n\n## Related Services & Resources\n${commercialLinks
        .map((l) => `- [${l.label}](${l.url})`)
        .join('\n')}`
    : '';

  return {
    route: spec.route,
    outputFile: spec.outputFile,
    title: spec.title,
    description: spec.description,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs,
    h1: spec.h1,
    schemas: [
      webPageSchema({
        url: spec.route,
        name: spec.title,
        description: spec.description,
        type: spec.schemaType || 'CollectionPage',
      }),
      breadcrumbSchema(breadcrumbs),
    ],
    markdownSummary: `# ${spec.h1}\n\n${spec.heroLead}${mdHubLines}${mdArticleLines}${mdPillarLines}${mdCommercialLines}`,
    sitemapPriority: spec.sitemapPriority ?? (isMainHub ? 0.85 : 0.8),
    sitemapChangefreq: spec.sitemapChangefreq || 'weekly',
    lastmod,
    mainHtml,
  };
}

export function buildBlogArticlePage(spec) {
  const datePublished = spec.datePublished || BLOG_DEFAULT_PUBLISHED;
  const dateModified = spec.dateModified || BLOG_DEFAULT_MODIFIED;
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: spec.hubLabel, url: spec.hubRoute },
    { name: spec.crumbLabel, url: spec.route },
  ];

  const sections = Array.isArray(spec.sections) ? spec.sections : [];
  const faqs = Array.isArray(spec.faqs) ? spec.faqs : [];
  const relatedArticles = Array.isArray(spec.relatedArticles) ? spec.relatedArticles : [];
  const commercialLinks = Array.isArray(spec.commercialLinks) ? spec.commercialLinks : [];
  const readingDepth = spec.readingDepth || 'Technical Deep Dive';

  const tocItems = [
    ...sections.map((sec) => ({ id: sec.id, label: sec.tocLabel || sec.title })),
    ...(faqs.length > 0 ? [{ id: 'faq', label: 'Frequently Asked Questions' }] : []),
    { id: 'related-resources', label: 'Author & Next Steps' },
  ];

  const tocHtml = tocItems
    .map(
      (item, idx) =>
        `<li><a href="#${escapeHtml(item.id)}"${idx === 0 ? ' class="active"' : ''}>${escapeHtml(item.label)}</a></li>`
    )
    .join('\n            ');

  const sectionsHtml = sections
    .map(
      (sec) => `<section id="${escapeHtml(sec.id)}" class="doc-section">
            <h2>${escapeHtml(sec.title)}</h2>
            ${sec.html}
          </section>`
    )
    .join('\n\n          ');

  const faqSectionHtml =
    faqs.length > 0
      ? `\n\n          <section id="faq" class="doc-section">
            <h2>Frequently Asked Questions</h2>
            <div class="faq-grid" style="margin-top: 16px;">
              ${faqs
                .map(
                  (faq) => `<details class="faq-item">
                <summary>${escapeHtml(faq.question)}</summary>
                <p>${escapeHtml(faq.answer)}</p>
              </details>`
                )
                .join('\n              ')}
            </div>
          </section>`
      : '';

  const relatedArticlesHtml =
    relatedArticles.length > 0
      ? `<div style="margin-top: 22px;">
              <h3>Continue Reading in This Architecture Series</h3>
              <div class="grid-2" style="margin-top: 12px;">
                ${relatedArticles
                  .map(
                    (rel) => `<div class="card-cement blog-card">
                  <div class="section-kicker">Related Guide</div>
                  <h3>${escapeHtml(rel.title)}</h3>
                  <p>${escapeHtml(rel.summary)}</p>
                  <div class="blog-card-actions">
                    <a href="${escapeHtml(rel.url)}" class="btn btn-secondary btn-sm">Read Article →</a>
                  </div>
                </div>`
                  )
                  .join('\n                ')}
              </div>
            </div>`
      : '';

  const commercialPillsHtml = commercialLinks
    .map(
      (link) => `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
    )
    .join('\n              ');

  const cta = spec.ctaBand || {
    title: 'Put These Engineering Patterns Into Production',
    body: 'Work directly with dot and sphere principal architects to scope, review, or build your SaaS platform with full IP ownership.',
    primaryLabel: 'Discuss Your Architecture',
    primaryUrl: '/contact',
  };

  const mainHtml = `    <section class="page-hero">
      <div class="container page-hero-inner">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="status-chip">
          <span class="pulse-dot"></span>
          <span class="mono">${escapeHtml(spec.kicker)}</span>
        </div>
        <h1>${escapeHtml(spec.h1)}</h1>
        <p class="section-desc">${escapeHtml(spec.heroLead)}</p>
        <div class="article-meta-bar">
          <span class="article-meta-pill">By ${escapeHtml(SITE_CONFIG.editorialAuthor)}</span>
          <a href="${escapeHtml(spec.hubRoute)}" class="article-meta-pill">${escapeHtml(spec.hubLabel)} Hub</a>
          <span class="article-meta-pill mono">Published ${escapeHtml(datePublished)}</span>
          <span class="article-meta-pill mono">Updated ${escapeHtml(dateModified)}</span>
          <span class="article-meta-pill">${escapeHtml(readingDepth)}</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container docs-layout">
        <aside class="docs-sidebar" aria-label="Article Table of Contents">
          <div class="docs-index-label">In This Technical Guide</div>
          <ul class="docs-nav">
            ${tocHtml}
          </ul>
          <div style="margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--c-400); display: flex; flex-direction: column; gap: 8px;">
            <a href="${escapeHtml(spec.hubRoute)}" class="btn btn-secondary btn-sm">← ${escapeHtml(spec.hubLabel)} Hub</a>
            <a href="/blog" class="btn btn-secondary btn-sm">All Blog Topics</a>
            <a href="/contact" class="btn btn-primary btn-sm">Discuss Your Scope →</a>
          </div>
        </aside>

        <div class="docs-content">
          ${renderBlogPicture(spec.visualKey, spec.visualAlt)}

          <article class="docs-content">
            ${sectionsHtml}${faqSectionHtml}
          </article>

          <section id="related-resources" class="doc-section">
            <h2>Author Attribution &amp; Next Engineering Steps</h2>
            <div class="article-author-box" style="margin-top: 14px;">
              <div>
                <div class="section-kicker">Editorial Authority</div>
                <strong style="font-size: 17px; color: var(--c-900);">${escapeHtml(SITE_CONFIG.editorialAuthor)}</strong>
                <p style="margin-top: 6px; max-width: 540px;">
                  Authored by principal software architects at <strong>${escapeHtml(SITE_CONFIG.brandName)}</strong> (India HQ, global SaaS delivery) with strict adherence to verifiable production patterns and zero fabricated metrics.
                </p>
              </div>
              <div class="tag-row">
                <a href="/about" class="btn btn-secondary btn-sm">About Studio</a>
                <a href="/contact" class="btn btn-primary btn-sm">Start Consultation →</a>
              </div>
            </div>

            ${relatedArticlesHtml}

            <div style="margin-top: 22px;">
              <h3>Explore Related Services &amp; Architecture Pages</h3>
              <div class="tag-row" style="margin-top: 10px;">
                <a href="${escapeHtml(spec.hubRoute)}" class="tag-pill">Back to ${escapeHtml(spec.hubLabel)} →</a>
                <a href="/blog" class="tag-pill">Engineering Blog →</a>
                ${commercialPillsHtml}
              </div>
            </div>
          </section>

          <div class="cta-band">
            <div>
              <h2>${escapeHtml(cta.title)}</h2>
              <p>${escapeHtml(cta.body)}</p>
            </div>
            <div class="hero-actions" style="margin-top: 0;">
              <a href="${escapeHtml(cta.primaryUrl)}" class="btn btn-dark">${escapeHtml(cta.primaryLabel)} →</a>
              <a href="${escapeHtml(spec.hubRoute)}" class="btn btn-secondary">Browse ${escapeHtml(spec.hubLabel)}</a>
            </div>
          </div>
        </div>
      </div>
    </section>`;

  const mdSections = sections
    .map((sec) => {
      const plain = String(sec.html || '')
        .replace(/<pre[^>]*>[\s\S]*?<\/pre>/gi, (block) => `\n\`\`\`\n${block.replace(/<[^>]+>/g, '')}\n\`\`\`\n`)
        .replace(/<\/(p|li|h3|tr|blockquote)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      return `## ${sec.title}\n\n${plain}`;
    })
    .join('\n\n');

  return {
    route: spec.route,
    outputFile: spec.outputFile,
    title: spec.title,
    description: spec.description,
    robots: 'index, follow',
    ogType: 'article',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs,
    h1: spec.h1,
    cluster: spec.cluster,
    hubRoute: spec.hubRoute,
    hubLabel: spec.hubLabel,
    kicker: spec.kicker,
    heroLead: spec.heroLead,
    readingDepth,
    schemas: [
      articleSchema({
        headline: spec.h1,
        description: spec.description,
        url: spec.route,
        datePublished,
        dateModified,
        image: SITE_CONFIG.defaultOgImage,
        articleSection: spec.articleSection,
        keywords: spec.keywords,
      }),
      breadcrumbSchema(breadcrumbs),
      ...(faqs.length > 0 ? [faqSchema(faqs)] : []),
    ],
    markdownSummary: `# ${spec.h1}\n\n> By ${SITE_CONFIG.editorialAuthor} • Published ${datePublished} • Updated ${dateModified} • Cluster: [${spec.hubLabel}](${spec.hubRoute})\n\n${spec.heroLead}\n\n${mdSections}`,
    sitemapPriority: spec.sitemapPriority ?? 0.75,
    sitemapChangefreq: spec.sitemapChangefreq || 'monthly',
    lastmod: spec.lastmod || dateModified,
    mainHtml,
  };
}
