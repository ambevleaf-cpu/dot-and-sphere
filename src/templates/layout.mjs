import { SITE_CONFIG, absoluteUrl } from '../config/site.mjs';
import { serializeJsonLdGraph } from './schema.mjs';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isNavActive(itemKey, activeRoute) {
  if (!activeRoute) return false;
  if (itemKey === '/') return activeRoute === '/';
  if (itemKey === '/services') {
    return (
      activeRoute === '/services' ||
      activeRoute.startsWith('/services/') ||
      activeRoute === '/industries' ||
      activeRoute.startsWith('/industries/') ||
      activeRoute === '/technologies'
    );
  }
  if (itemKey === '/work') {
    return (
      activeRoute === '/work' ||
      activeRoute === '/case-studies' ||
      activeRoute === '/solutions' ||
      activeRoute === '/portfolio'
    );
  }
  if (itemKey === '/docs') {
    return (
      activeRoute === '/docs' ||
      activeRoute.startsWith('/docs/') ||
      activeRoute === '/security'
    );
  }
  return activeRoute === itemKey || activeRoute.startsWith(`${itemKey}/`);
}

export function renderHeader(activeRoute = '') {
  const linksHtml = SITE_CONFIG.navItems
    .map((item) => {
      const activeClass = isNavActive(item.key, activeRoute) ? 'active' : '';
      return `<a href="${escapeHtml(item.href)}" class="${activeClass}">${escapeHtml(item.label)}</a>`;
    })
    .join('\n          ');

  return `<div id="site-navbar" data-prerendered="true">
    <header class="navbar">
      <div class="container nav-inner">
        <a href="/" class="brand">
          <div class="brand-mark">
            <picture>
              <source srcset="/images/logo-icon.webp" type="image/webp" />
              <img src="/images/logo-icon.png" width="44" height="44" alt="dot and sphere logo" />
            </picture>
          </div>
          <div>
            <div class="brand-name">${escapeHtml(SITE_CONFIG.brandName)}</div>
            <div class="brand-sub">India • Global SaaS Engineering</div>
          </div>
        </a>

        <nav class="nav-pill-group" aria-label="Primary">
          ${linksHtml}
        </nav>

        <div class="nav-actions">
          <a href="/" class="btn btn-secondary btn-sm">3D Universe</a>
          <a href="/contact" class="btn btn-primary btn-sm">Start Project →</a>
          <button type="button" id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Toggle navigation menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7"></line>
              <line x1="4" y1="12" x2="20" y2="12"></line>
              <line x1="4" y1="17" x2="20" y2="17"></line>
            </svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav-drawer" class="mobile-nav-drawer" aria-label="Mobile Navigation" hidden>
        ${linksHtml}
        <div class="mobile-nav-cta">
          <a href="/" class="btn btn-secondary btn-sm">3D Universe</a>
          <a href="/contact" class="btn btn-primary btn-sm">Start Project →</a>
        </div>
      </nav>
    </header>
  </div>`;
}

export function renderFooter() {
  return `<div id="site-footer" data-prerendered="true">
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="/" class="brand" style="margin-bottom: 14px;">
              <div class="brand-mark">
                <picture>
                  <source srcset="/images/logo-icon.webp" type="image/webp" />
                  <img src="/images/logo-icon.png" width="44" height="44" alt="dot and sphere logo" />
                </picture>
              </div>
              <div>
                <div class="brand-name">${escapeHtml(SITE_CONFIG.brandName)}</div>
                <div class="brand-sub">Indian Software Solutions • Worldwide</div>
              </div>
            </a>
            <p style="font-size: 13px; color: var(--c-400); max-width: 310px;">
              Autonomous cloud platforms, applied AI engines, and zero-trust enterprise systems built in India for global teams.
            </p>
          </div>

          <div class="footer-col">
            <p class="footer-heading">Company</p>
            <ul>
              <li><a href="/">3D Home Showcase</a></li>
              <li><a href="/about">About Us &amp; Culture</a></li>
              <li><a href="/work">Work &amp; Proof Policy</a></li>
              <li><a href="/case-studies">Case Studies &amp; Blueprints</a></li>
              <li><a href="/portfolio">Engineering Portfolio</a></li>
              <li><a href="/contact">Global Contact</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <p class="footer-heading">Platform &amp; Docs</p>
            <ul>
              <li><a href="/services">SaaS Services</a></li>
              <li><a href="/solutions">Architecture Solutions</a></li>
              <li><a href="/industries">Industries We Serve</a></li>
              <li><a href="/technologies">Technology Stack</a></li>
              <li><a href="/docs">Documentation Portal</a></li>
              <li><a href="/blog">Engineering Blog</a></li>
              <li><a href="/llms.txt">AI Agent Guide (llms.txt)</a></li>
              <li><a href="/openapi.json">OpenAPI 3.1 Spec</a></li>
              <li><a href="/sitemap.xml">XML Sitemap</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <p class="footer-heading">Legal &amp; Trust</p>
            <ul>
              <li><a href="/security">Zero-Trust Security</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
              <li><a href="/terms">Terms &amp; Conditions</a></li>
              <li><a href="/legal">Legal Contract (MSA)</a></li>
              <li><a href="/cookies">Cookie Policy</a></li>
              <li><a href="/cookie-preferences">Cookie Preferences</a></li>
              <li><button type="button" id="open-cookie-settings" class="footer-cookie-btn">Manage Cookie Banner</button></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© 2026 dot and sphere. All rights reserved.</span>
          <span class="mono">India HQ • Global Edge Architecture</span>
        </div>
      </div>
    </footer>
  </div>`;
}

export function renderBreadcrumbs(breadcrumbs = []) {
  if (!Array.isArray(breadcrumbs) || breadcrumbs.length <= 1) return '';
  const items = breadcrumbs
    .map((crumb, idx) => {
      const isLast = idx === breadcrumbs.length - 1;
      if (isLast) {
        return `<span aria-current="page">${escapeHtml(crumb.name)}</span>`;
      }
      return `<a href="${escapeHtml(crumb.url)}">${escapeHtml(crumb.name)}</a><span aria-hidden="true">/</span>`;
    })
    .join('\n          ');

  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
          ${items}
        </nav>`;
}

export function renderAnalyticsHeadHooks() {
  const parts = [];
  if (SITE_CONFIG.gscVerification) {
    parts.push(
      `  <meta name="google-site-verification" content="${escapeHtml(SITE_CONFIG.gscVerification)}" />`
    );
  }
  if (SITE_CONFIG.analytics?.bingVerification) {
    parts.push(
      `  <meta name="msvalidate.01" content="${escapeHtml(SITE_CONFIG.analytics.bingVerification)}" />`
    );
  }
  return parts.join('\n');
}

export function renderAnalyticsBodyHook() {
  const ga4 = SITE_CONFIG.analytics?.ga4MeasurementId || '';
  const clarity = SITE_CONFIG.analytics?.clarityProjectId || '';
  if (!ga4 && !clarity) {
    // Zero inline or external analytics scripts emitted until IDs are configured (keeps CSP 100% clean)
    return '';
  }
  return `  <script src="/shared/analytics.js" data-ga4="${escapeHtml(ga4)}" data-clarity="${escapeHtml(clarity)}" defer></script>`;
}

export function renderPage(page) {
  const canonicalUrl = absoluteUrl(page.route === '/' ? '/' : page.route);
  const ogImageUrl = absoluteUrl(page.ogImage || SITE_CONFIG.defaultOgImage);
  const ogType = page.ogType || 'website';
  const robots = page.robots || 'index, follow';
  const jsonLd = serializeJsonLdGraph(page.schemas || []);

  const canonicalTag = page.omitCanonical
    ? ''
    : `\n  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;

  const verificationMeta = renderAnalyticsHeadHooks();
  const verificationBlock = verificationMeta ? `\n${verificationMeta}` : '';

  const jsonLdBlock = jsonLd
    ? `\n  <script type="application/ld+json">\n${jsonLd}\n  </script>`
    : '';

  const extraHead = page.extraHeadHtml ? `\n${page.extraHeadHtml}` : '';
  const analyticsScript = renderAnalyticsBodyHook();
  const extraScripts = page.extraBodyScripts ? `\n${page.extraBodyScripts}` : '';

  const breadcrumbsHtml =
    Array.isArray(page.breadcrumbs) &&
    page.breadcrumbs.length > 1 &&
    page.autoBreadcrumbs !== false &&
    !String(page.mainHtml || '').includes('class="breadcrumbs"')
      ? `\n    <div class="container" style="padding-top: 18px;">\n      ${renderBreadcrumbs(page.breadcrumbs)}\n    </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}" />
  <meta name="robots" content="${escapeHtml(robots)}" />${verificationBlock}${canonicalTag}
  <link rel="alternate" type="text/markdown" href="${escapeHtml(SITE_CONFIG.baseUrl)}/llms.txt" title="AI Agent Context (llms.txt)" />

  <meta property="og:site_name" content="${escapeHtml(SITE_CONFIG.brandName)}" />
  <meta property="og:type" content="${escapeHtml(ogType)}" />
  <meta property="og:title" content="${escapeHtml(page.title)}" />
  <meta property="og:description" content="${escapeHtml(page.description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(page.title)}" />
  <meta name="twitter:description" content="${escapeHtml(page.description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />

  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/webp" href="/images/logo-icon.webp" />
  <link rel="icon" type="image/png" href="/images/logo-icon.png" />
  <link rel="stylesheet" href="/shared/site.css" />${jsonLdBlock}${extraHead}
</head>
<body>
  ${renderHeader(page.route)}

  <main>${breadcrumbsHtml}
${page.mainHtml}
  </main>

  ${renderFooter()}
  <script src="/shared/site.js"></script>${analyticsScript ? `\n${analyticsScript}` : ''}${extraScripts}
</body>
</html>
`;
}
