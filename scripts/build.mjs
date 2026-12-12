import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE_CONFIG, LEGACY_ALIAS_MAP, absoluteUrl } from '../src/config/site.mjs';
import { renderPage, escapeHtml } from '../src/templates/layout.mjs';
import { SYSTEM_PAGES } from '../src/data/system-pages.mjs';
import { CORE_PAGES } from '../src/data/core-pages.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function loadOptionalPages(relativeModulePath, exportName) {
  const fullPath = path.join(ROOT_DIR, relativeModulePath);
  if (!fs.existsSync(fullPath)) return [];
  const mod = await import(pathToFileURL(fullPath).href);
  return Array.isArray(mod[exportName]) ? mod[exportName] : [];
}

const STATIC_HANDCRAFTED_ROUTES = [
  {
    route: '/',
    title: 'dot and sphere — SaaS & Custom Software Development Studio',
    description:
      'dot and sphere is an Indian software engineering studio building multi-tenant cloud SaaS platforms, custom web apps, applied AI, and zero-trust systems.',
    h1: 'SaaS & Custom Software Development Studio',
    sitemapPriority: 1.0,
    sitemapChangefreq: 'weekly',
    lastmod: '2026-11-30',
    markdown: `# dot and sphere — Indian Software & SaaS Architecture Studio

> Engineered in India for global teams: Multi-tenant cloud SaaS platforms, applied AI workflows, zero-trust security, real-time data pipelines, and web, mobile, and interactive 3D applications.

## Navigation & Machine-Readable Endpoints
- **Services & Comparisons:** [${SITE_CONFIG.baseUrl}/services](${SITE_CONFIG.baseUrl}/services)
- **Architecture Solutions:** [${SITE_CONFIG.baseUrl}/solutions](${SITE_CONFIG.baseUrl}/solutions)
- **Industries We Serve:** [${SITE_CONFIG.baseUrl}/industries](${SITE_CONFIG.baseUrl}/industries)
- **Engineering Docs:** [${SITE_CONFIG.baseUrl}/docs](${SITE_CONFIG.baseUrl}/docs)
- **About Us:** [${SITE_CONFIG.baseUrl}/about](${SITE_CONFIG.baseUrl}/about)
- **Contact / Scope Inquiry:** [${SITE_CONFIG.baseUrl}/contact](${SITE_CONFIG.baseUrl}/contact)
- **AI Agent Context:** [${SITE_CONFIG.baseUrl}/llms.txt](${SITE_CONFIG.baseUrl}/llms.txt)
- **OpenAPI 3.1 Spec:** [${SITE_CONFIG.baseUrl}/openapi.json](${SITE_CONFIG.baseUrl}/openapi.json)
- **Services JSON API:** \`GET ${SITE_CONFIG.baseUrl}/api/services\``,
  },
  {
    route: '/services',
    title: 'Services — dot and sphere | Custom SaaS & AI Software',
    description:
      'Explore dot and sphere services: multi-tenant cloud SaaS, custom software, applied AI workflows, zero-trust security, telemetry, and web/mobile/3D apps.',
    h1: 'Software Engineered With Precision, Not Volume.',
    sitemapPriority: 0.95,
    sitemapChangefreq: 'weekly',
    lastmod: '2026-11-30',
    markdown: `# dot and sphere — Software & SaaS Engineering Services

> Precision-engineered cloud platforms, applied AI, zero-trust security, telemetry data lakes, web/mobile/3D UI, and global API integrations.

## Dedicated Service Guides
- [SaaS Development](${SITE_CONFIG.baseUrl}/services/saas-development)
- [Custom Software Development](${SITE_CONFIG.baseUrl}/services/custom-software-development)
- [SaaS MVP Development](${SITE_CONFIG.baseUrl}/services/saas-mvp-development)
- [Web Application Development](${SITE_CONFIG.baseUrl}/services/web-application-development)
- [AI SaaS Development](${SITE_CONFIG.baseUrl}/services/ai-saas-development)
- [API Development](${SITE_CONFIG.baseUrl}/services/api-development)
- [SaaS UI/UX Design](${SITE_CONFIG.baseUrl}/services/saas-ui-ux-design)

- Live JSON Catalog: \`GET ${SITE_CONFIG.baseUrl}/api/services\`
- Start a Scope Request: [${SITE_CONFIG.baseUrl}/contact](${SITE_CONFIG.baseUrl}/contact)`,
  },
];

function validatePages(pages) {
  const seenRoutes = new Set();
  const seenOutputs = new Set();
  const seenTitles = new Set();
  const seenDescriptions = new Set();
  const seenH1s = new Set();

  for (const staticRoute of STATIC_HANDCRAFTED_ROUTES) {
    seenRoutes.add(staticRoute.route);
    seenTitles.add(staticRoute.title);
    seenDescriptions.add(staticRoute.description);
    if (staticRoute.h1) {
      seenH1s.add(staticRoute.h1);
    }
  }

  for (const page of pages) {
    if (!page.route || !page.outputFile || !page.title || !page.description || !page.h1) {
      throw new Error(`Invalid page entry missing required metadata fields: ${JSON.stringify({ route: page.route, outputFile: page.outputFile })}`);
    }

    if (seenRoutes.has(page.route)) throw new Error(`Duplicate route detected: ${page.route}`);
    if (seenOutputs.has(page.outputFile)) throw new Error(`Duplicate outputFile detected: ${page.outputFile}`);
    if (seenTitles.has(page.title)) throw new Error(`Duplicate title detected on ${page.route}: "${page.title}"`);
    if (seenDescriptions.has(page.description)) throw new Error(`Duplicate description detected on ${page.route}`);
    if (seenH1s.has(page.h1)) throw new Error(`Duplicate h1 detected on ${page.route}: "${page.h1}"`);

    seenRoutes.add(page.route);
    seenOutputs.add(page.outputFile);
    seenTitles.add(page.title);
    seenDescriptions.add(page.description);
    seenH1s.add(page.h1);

    if (page.route !== '/404') {
      const titleLen = page.title.length;
      const descLen = page.description.length;
      if (titleLen < 45 || titleLen > 60) {
        throw new Error(`Title length out of range (45-60) on ${page.route}: ${titleLen} chars ("${page.title}")`);
      }
      if (descLen < 130 || descLen > 158) {
        throw new Error(`Description length out of range (130-158) on ${page.route}: ${descLen} chars`);
      }
    }
  }
}

function writeUtf8(relativePath, content) {
  const fullPath = path.join(ROOT_DIR, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const normalized = content.replace(/\r\n/g, '\n');
  fs.writeFileSync(fullPath, normalized, 'utf8');
}

function formatPriority(priority) {
  const num = Number(priority);
  if (!Number.isFinite(num)) return '0.5';
  return Number.isInteger(num) ? num.toFixed(1) : String(num);
}

function buildSitemapXml(builtPages) {
  const indexableEntries = [
    ...STATIC_HANDCRAFTED_ROUTES.map((entry) => ({
      loc: absoluteUrl(entry.route === '/' ? '/' : entry.route),
      lastmod: entry.lastmod || '2026-11-30',
      changefreq: entry.sitemapChangefreq || 'weekly',
      priority: entry.sitemapPriority ?? 0.8,
    })),
    ...builtPages
      .filter((page) => !String(page.robots || 'index, follow').toLowerCase().includes('noindex'))
      .filter((page) => page.sitemapPriority !== null && page.sitemapPriority !== undefined)
      .map((page) => ({
        loc: absoluteUrl(page.route),
        lastmod: page.lastmod || '2026-11-30',
        changefreq: page.sitemapChangefreq || 'monthly',
        priority: page.sitemapPriority,
      })),
  ];

  const urlBlocks = indexableEntries
    .map(
      (entry) => `  <url>
    <loc>${escapeHtml(entry.loc)}</loc>
    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>
    <changefreq>${escapeHtml(entry.changefreq)}</changefreq>
    <priority>${escapeHtml(formatPriority(entry.priority))}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlBlocks}
</urlset>
`;
}

async function build() {
  const SERVICE_PAGES = await loadOptionalPages('src/data/services.mjs', 'SERVICE_PAGES');
  const INDUSTRY_PAGES = await loadOptionalPages('src/data/industries.mjs', 'INDUSTRY_PAGES');
  const BLOG_PAGES = await loadOptionalPages('src/data/blog/index.mjs', 'BLOG_PAGES');

  const BUILT_PAGES = [
    ...SYSTEM_PAGES,
    ...CORE_PAGES,
    ...SERVICE_PAGES,
    ...INDUSTRY_PAGES,
    ...BLOG_PAGES,
  ];

  validatePages(BUILT_PAGES);

  for (const page of BUILT_PAGES) {
    const html = renderPage(page);
    writeUtf8(page.outputFile, html);
    console.log(`[build] wrote ${page.outputFile} (${page.route})`);
  }

  const routesManifest = {};
  for (const entry of STATIC_HANDCRAFTED_ROUTES) {
    routesManifest[entry.route] = {
      title: entry.title,
      description: entry.description,
      markdown: entry.markdown,
    };
  }

  for (const page of BUILT_PAGES) {
    if (page.route === '/404') continue;
    routesManifest[page.route] = {
      title: page.title,
      description: page.description,
      markdown: page.markdownSummary || `# ${page.h1}\n\n${page.description}`,
    };
  }

  const proxyRoutesPayload = {
    generatedAt: '2026-11-30',
    baseUrl: SITE_CONFIG.baseUrl,
    knownPaths: Object.keys(routesManifest),
    aliasMap: LEGACY_ALIAS_MAP,
    routes: routesManifest,
  };

  writeUtf8('proxy-routes.json', `${JSON.stringify(proxyRoutesPayload, null, 2)}\n`);
  console.log(`[build] wrote proxy-routes.json (${proxyRoutesPayload.knownPaths.length} routes)`);

  const sitemapXml = buildSitemapXml(BUILT_PAGES);
  writeUtf8('sitemap.xml', sitemapXml);
  const sitemapCount = (sitemapXml.match(/<url>/g) || []).length;
  console.log(`[build] wrote sitemap.xml (${sitemapCount} indexable URLs)`);
}

build().catch((err) => {
  console.error('[build] failed:', err);
  process.exit(1);
});
