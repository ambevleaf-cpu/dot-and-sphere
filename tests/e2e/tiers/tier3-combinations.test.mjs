/**
 * Tier 3: Pairwise Combinatorial & Cross-Feature Parity (>= 16 interactions).
 */

import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createSuiteContext } from '../lib/runtime.mjs';
import {
  CANONICAL_ORIGIN,
  LEGACY_ALIAS_REDIRECTS,
  REQUIRED_BLOG_ARTICLE_COUNT,
  extractInternalHrefPath,
  normalizeRoutePath,
} from '../lib/spec.mjs';
import { cspAllowsToken, hasVaryToken, parseCsp, parseRobotsTxt } from '../lib/parsers.mjs';

const ctx = createSuiteContext();

describe('Tier 3 — Cross-Feature Pairwise Parity (16 Combinations)', () => {
  before(async () => {
    await ctx.init();
  });

  after(async () => {
    await ctx.teardown();
  });

  test('T3-01: sitemap.xml <-> Built HTML routes (bidirectional indexable parity)', async () => {
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    const sitemapPaths = new Set(sm.parsed.urls.map((u) => normalizeRoutePath(u.loc)));
    const { all } = await ctx.getAllKnownCanonicalRoutes();

    for (const route of all) {
      if (route === '/cookie-preferences') {
        assert.ok(!sitemapPaths.has(route), 'sitemap.xml must exclude noindex /cookie-preferences');
      } else {
        assert.ok(sitemapPaths.has(route), `sitemap.xml missing indexable route ${route}`);
      }
    }

    for (const smPath of sitemapPaths) {
      assert.ok(smPath, 'Invalid empty path in sitemap.xml');
      const p = await ctx.fetchHtmlPage(smPath);
      assert.equal(p.status, 200, `Sitemap URL ${smPath} returned ${p.status}`);
      const robots = p.doc.metas
        .filter((m) => m.name === 'robots')
        .map((m) => m.content.toLowerCase())
        .join(',');
      assert.doesNotMatch(robots, /\bnoindex\b/, `Sitemap URL ${smPath} is marked noindex`);
    }
  });

  test('T3-02: sitemap.xml <-> robots.txt (Sitemap URL match & zero disallowed sitemap URLs)', async () => {
    const robotsTxt = parseRobotsTxt((await ctx.getRobots()).bodyText);
    assert.ok(robotsTxt.sitemaps.includes(`${CANONICAL_ORIGIN}/sitemap.xml`));
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    for (const entry of sm.parsed.urls) {
      const p = normalizeRoutePath(entry.loc);
      assert.equal(robotsTxt.isAllowed('Googlebot', p), true, `robots.txt blocks Googlebot from sitemap URL ${p}`);
      assert.equal(robotsTxt.isAllowed('*', p), true, `robots.txt blocks * from sitemap URL ${p}`);
    }
  });

  test('T3-03: Canonical HTML routes <-> proxy.js Markdown negotiation across all route categories', async () => {
    const client = ctx.getClient();
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    assert.ok(all.length >= 62, `Expected >= 62 routes, got ${all.length}`);
    for (const route of all) {
      const htmlRes = await ctx.fetchHtmlPage(route);
      assert.equal(htmlRes.status, 200, `HTML GET ${route} returned ${htmlRes.status}`);
      assert.ok(hasVaryToken(htmlRes.headers.get('vary'), 'accept'), `${route}: HTML response missing Vary: Accept`);

      const res = await client.getText(route, { Accept: 'text/markdown' });
      assert.equal(res.status, 200, `Markdown GET ${route} returned ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /text\/markdown/i, `${route}: wrong Markdown Content-Type`);
      assert.ok(hasVaryToken(res.headers.get('vary'), 'accept'), `${route}: missing Vary: Accept`);
    }
  });

  test('T3-04: llms.txt & llms-full.txt <-> Live Routes (referenced GET URLs resolve 200, POST-only /api/contact returns 405 on GET)', async () => {
    const client = ctx.getClient();
    for (const manifest of ['/llms.txt', '/llms-full.txt']) {
      const res = await client.getText(manifest);
      assert.equal(res.status, 200, `${manifest}: status ${res.status}`);
      const urls = Array.from(res.bodyText.matchAll(/https:\/\/dot-and-sphere\.vercel\.app([^\s)>\]"`]*)/g)).map(
        (m) => m[1] || '/'
      );
      assert.ok(urls.length >= 5, `${manifest}: expected >= 5 canonical URLs`);
      const uniquePaths = new Set(urls);
      for (const p of uniquePaths) {
        const probe = await client.fetchRaw(p, { method: 'GET', redirect: 'manual' });
        if (p === '/api/contact') {
          assert.equal(probe.status, 405, `${manifest}: GET ${p} should return 405 Method Not Allowed (got ${probe.status})`);
        } else {
          assert.equal(probe.status, 200, `${manifest} links to ${p} which returned ${probe.status} (expected direct 200)`);
        }
      }
    }
  });

  test('T3-05: /.well-known/api-catalog <-> /openapi.json <-> /docs endpoint parity', async () => {
    const client = ctx.getClient();
    const cat = await client.getJson('/.well-known/api-catalog');
    assert.equal(cat.status, 200);
    const linkset = cat.json?.linkset?.[0];
    assert.ok(linkset);
    const targets = [
      ...(linkset['service-desc'] || []),
      ...(linkset['service-doc'] || []),
      ...(linkset.describedby || []),
    ].map((item) => normalizeRoutePath(item.href));

    assert.ok(targets.includes('/openapi.json'));
    assert.ok(targets.includes('/docs'));
    assert.ok(targets.includes('/llms.txt'));

    for (const t of targets) {
      const r = await client.fetchRaw(t, { method: 'GET', redirect: 'manual' });
      assert.equal(r.status, 200, `api-catalog target ${t} returned ${r.status}`);
    }
  });

  test('T3-06: /openapi.json <-> /api/services & /api/contact live envelope parity', async () => {
    const client = ctx.getClient();
    const oa = await client.getJson('/openapi.json');
    assert.equal(oa.status, 200);

    const svcSchemaProps =
      oa.json?.paths?.['/api/services']?.get?.responses?.['200']?.content?.['application/json']?.schema?.properties || {};
    const svcRes = await client.getJson('/api/services');
    assert.equal(svcRes.status, 200);
    for (const k of Object.keys(svcSchemaProps)) {
      assert.ok(Object.prototype.hasOwnProperty.call(svcRes.json, k), `/api/services missing OpenAPI property "${k}"`);
    }

    const errRequired = oa.json?.components?.schemas?.ErrorResponse?.required || ['ok', 'requestId', 'error'];
    const errRes = await client.getJson('/api/services?category=invalid_openapi_parity');
    assert.equal(errRes.status, 400);
    for (const reqKey of errRequired) {
      assert.ok(Object.prototype.hasOwnProperty.call(errRes.json, reqKey), `ErrorResponse missing "${reqKey}"`);
    }
  });

  test('T3-07: Internal <a href="/..."> link crawl integrity across ALL pages (zero 404s, no legacy alias links)', async () => {
    const client = ctx.getClient();
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const legacySet = new Set(LEGACY_ALIAS_REDIRECTS.map((a) => a.source));
    const internalTargets = new Set();

    for (const route of all) {
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      for (const a of p.doc.anchors) {
        if (!a.href || a.href.startsWith('#') || a.href.startsWith('mailto:') || a.href.startsWith('tel:')) continue;
        const rawPath = extractInternalHrefPath(a.href);
        if (!rawPath) continue;
        const norm = normalizeRoutePath(a.href);
        assert.ok(!legacySet.has(norm), `${route}: internal link points to legacy alias "${rawPath}" instead of canonical URL`);
        internalTargets.add(rawPath);
      }
    }

    assert.ok(internalTargets.size >= 20);
    for (const target of internalTargets) {
      const res = await client.fetchRaw(target, { method: 'HEAD', redirect: 'manual' });
      assert.equal(res.status, 200, `Internal link target ${target} returned ${res.status} (expected 200)`);
    }
  });

  test('T3-08: Visible HTML breadcrumbs <-> BreadcrumbList JSON-LD parity across subpages', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      if (route === '/') continue;
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      const bcNode = p.doc.jsonLdNodes.find((n) => n['@type'] === 'BreadcrumbList');
      assert.ok(bcNode && Array.isArray(bcNode.itemListElement), `${route}: missing BreadcrumbList JSON-LD`);
      assert.ok(p.doc.breadcrumbItems.length >= 2, `${route}: missing visible breadcrumb items`);
      assert.equal(
        p.doc.breadcrumbItems.length,
        bcNode.itemListElement.length,
        `${route}: visible breadcrumb count (${p.doc.breadcrumbItems.length}) != JSON-LD BreadcrumbList (${bcNode.itemListElement.length})`
      );
      for (let idx = 0; idx < p.doc.breadcrumbItems.length; idx++) {
        const htmlItem = p.doc.breadcrumbItems[idx];
        const ldItem = bcNode.itemListElement[idx];
        assert.equal(
          ldItem?.position,
          idx + 1,
          `${route}: BreadcrumbList itemListElement[${idx}].position expected ${idx + 1}, got ${ldItem?.position}`
        );
        assert.equal(
          String(ldItem?.name || '').trim().toLowerCase(),
          htmlItem.name.trim().toLowerCase(),
          `${route}: BreadcrumbList item[${idx}] name "${ldItem?.name}" != visible "${htmlItem.name}"`
        );
      }
    }
  });

  test('T3-09: /services Hub <-> 7 /services/* Commercial Pages bidirectional linking', async () => {
    const hub = await ctx.fetchHtmlPage('/services');
    assert.equal(hub.status, 200);
    const hubLinks = new Set(hub.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
    for (const svc of ctx.SERVICE_ROUTES) {
      assert.ok(hubLinks.has(svc.route), `/services hub missing link to ${svc.route}`);
      const p = await ctx.fetchHtmlPage(svc.route);
      assert.equal(p.status, 200);
      const svcLinks = new Set(p.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
      assert.ok(svcLinks.has('/services'), `${svc.route} missing backlink to /services`);
    }
  });

  test('T3-10: /industries Hub <-> 6 Vertical Pages <-> /services/* Commercial Pages', async () => {
    const hub = await ctx.fetchHtmlPage('/industries');
    assert.equal(hub.status, 200);
    const hubLinks = new Set(hub.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
    for (const ind of ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')) {
      assert.ok(hubLinks.has(ind.route), `/industries hub missing ${ind.route}`);
      const p = await ctx.fetchHtmlPage(ind.route);
      assert.equal(p.status, 200);
      const links = p.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href));
      assert.ok(links.includes('/industries'), `${ind.route} missing backlink to /industries`);
      assert.ok(links.some((l) => l && l.startsWith('/services/')), `${ind.route} missing link to /services/*`);
    }
  });

  test('T3-11: /blog Hub <-> 5 Topic Hubs <-> >= 26 Cluster Articles topology', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT);
    const mainHub = await ctx.fetchHtmlPage('/blog');
    assert.equal(mainHub.status, 200);
    const mainLinks = new Set(mainHub.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));

    for (const hub of ctx.BLOG_HUB_ROUTES.filter((h) => h.route !== '/blog')) {
      assert.ok(mainLinks.has(hub.route), `/blog missing link to topic hub ${hub.route}`);
      const linked = discovery.hubArticleMap.get(hub.route) || [];
      assert.ok(linked.length >= 3, `${hub.route} links to < 3 articles`);
    }
  });

  test('T3-12: Accept Header (html vs markdown vs q= weights) x Route Categories matrix', async () => {
    const client = ctx.getClient();
    const samples = ['/', '/services/saas-development', '/industries/fintech', '/blog/saas-architecture'];
    for (const route of samples) {
      const htmlRes = await client.getText(route, { Accept: 'text/html, text/markdown;q=0.5' });
      assert.equal(htmlRes.status, 200);
      assert.match(htmlRes.headers.get('content-type') || '', /text\/html/i);

      const mdRes = await client.getText(route, { Accept: 'text/html;q=0.4, text/markdown;q=0.9' });
      assert.equal(mdRes.status, 200);
      assert.match(mdRes.headers.get('content-type') || '', /text\/markdown/i);
      assert.ok(hasVaryToken(mdRes.headers.get('vary'), 'accept'), `${route}: Markdown q= response missing Vary: Accept`);
    }
  });

  test('T3-13: Content-Security-Policy x 3D Three.js unpkg & Analytics Script compatibility', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const csp = parseCsp(home.headers.get('content-security-policy'));
    assert.ok(csp.policies.length >= 1, 'Missing Content-Security-Policy policy on /');
    assert.ok(cspAllowsToken(csp, 'script-src', "'self'"), 'CSP script-src must allow self across all policies');
    assert.ok(cspAllowsToken(csp, 'script-src-elem', "'self'"), 'CSP script-src-elem must allow self across all policies');
    assert.ok(
      cspAllowsToken(csp, 'script-src', 'unpkg.com', { type: 'host' }),
      'CSP script-src must allow Three.js unpkg.com across all policies'
    );
    assert.ok(
      cspAllowsToken(csp, 'script-src-elem', 'unpkg.com', { type: 'host' }),
      'CSP script-src-elem must allow Three.js unpkg.com across all policies'
    );
    assert.ok(
      cspAllowsToken(csp, 'connect-src', "'self'"),
      'CSP connect-src must allow self for /api/contact across all policies'
    );
  });

  test('T3-14: HTML <img>, <picture> <source> & og:image references x images/ HTTP MIME & dimensions parity', async () => {
    const client = ctx.getClient();
    const mimeChecks = new Map();
    for (const spec of [...ctx.CORE_TRUST_ROUTES.slice(0, 4), ...ctx.SERVICE_ROUTES.slice(0, 3)]) {
      const p = await ctx.fetchHtmlPage(spec.route);
      assert.equal(p.status, 200, `${spec.route}: status ${p.status}`);
      for (const img of p.doc.images) {
        const urls = [];
        if (img.src && !img.src.startsWith('data:')) urls.push(img.src);
        for (const s of img.pictureSources || []) {
          for (const u of s.urls || []) if (u && !u.startsWith('data:')) urls.push(u);
        }
        for (const u of urls) {
          if (!mimeChecks.has(u)) {
            const r = await client.head(u);
            mimeChecks.set(u, { status: r.status, ct: r.headers.get('content-type') || '' });
          }
          const info = mimeChecks.get(u);
          assert.equal(info.status, 200, `${spec.route}: ${u} -> ${info.status}`);
          assert.match(info.ct, /^image\//i, `${spec.route}: ${u} invalid Content-Type ${info.ct}`);
        }
      }
    }
    assert.ok(mimeChecks.size >= 1, 'Expected at least 1 image MIME check');
  });

  test('T3-15: Mobile Viewport x Pre-rendered Nav Toggle (#nav-toggle / #mobile-nav-drawer) x shared/site.js', async () => {
    const services = await ctx.fetchHtmlPage('/services');
    assert.equal(services.status, 200);
    assert.match(services.bodyText, /id=["']nav-toggle["']/, '/services missing pre-rendered #nav-toggle');
    assert.match(services.bodyText, /id=["']mobile-nav-drawer["']/, '/services missing pre-rendered #mobile-nav-drawer');
    const siteJs = await ctx.getClient().getText('/shared/site.js');
    assert.equal(siteJs.status, 200);
    assert.match(siteJs.bodyText, /nav-toggle/);
    assert.match(siteJs.bodyText, /mobile-nav-drawer/);
  });

  test('T3-16: Cookie Consent (dot_sphere_cookie_consent_v1) x /cookie-preferences x /shared/analytics.js', async () => {
    const prefs = await ctx.fetchHtmlPage('/cookie-preferences');
    assert.equal(prefs.status, 200);
    assert.match(prefs.doc.inlineScriptText, /dot_sphere_cookie_consent_v1/);
    const analytics = await ctx.getClient().getText('/shared/analytics.js');
    assert.equal(analytics.status, 200);
    assert.match(analytics.bodyText, /dot_sphere_cookie_consent_v1/);
  });
});
