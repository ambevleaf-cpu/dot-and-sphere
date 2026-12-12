/**
 * Tier 4: Real-World Application Workload Scenarios (8 End-to-End Workflows).
 */

import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { REPO_ROOT, createSuiteContext } from '../lib/runtime.mjs';
import { createHttpClient } from '../lib/http-client.mjs';
import { startLocalServer } from '../lib/local-server.mjs';
import {
  CANONICAL_ORIGIN,
  GSC_VERIFICATION_TOKEN,
  LEGACY_ALIAS_REDIRECTS,
  REQUIRED_BLOG_ARTICLE_COUNT,
  normalizeRoutePath,
} from '../lib/spec.mjs';
import {
  collectJsonLdTypes,
  detectFabrications,
  hasVaryToken,
  parseRobotsTxt,
  validateHeadingSequence,
} from '../lib/parsers.mjs';

const ctx = createSuiteContext();

describe('Tier 4 — Real-World Application Scenarios (8 Workflows)', () => {
  before(async () => {
    await ctx.init();
  });

  after(async () => {
    await ctx.teardown();
  });

  test('T4-S1: Googlebot Full Discovery Crawl (robots.txt -> sitemap.xml -> / -> /services -> vertical -> blog -> /contact)', async () => {
    const client = ctx.getClient();
    const robotsRes = await client.getText('/robots.txt');
    assert.equal(robotsRes.status, 200, `/robots.txt returned ${robotsRes.status}`);
    const robots = parseRobotsTxt(robotsRes.bodyText);
    assert.equal(robots.isAllowed('Googlebot', '/api/contact'), false);
    assert.equal(robots.isAllowed('Googlebot', '/services'), true);

    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    const sitemapSet = new Set(sm.parsed.urls.map((u) => normalizeRoutePath(u.loc)));

    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT);
    const sampleArticle = discovery.articles[0];

    const journey = [
      '/',
      '/services',
      '/services/saas-development',
      '/industries/fintech',
      '/blog',
      '/blog/saas-architecture',
      sampleArticle,
      '/contact',
    ];

    for (const hop of journey) {
      assert.ok(sitemapSet.has(hop), `Googlebot journey hop ${hop} missing from sitemap.xml`);
      const page = await ctx.fetchHtmlPage(hop, { fresh: true });
      assert.equal(page.status, 200, `${hop}: status ${page.status}`);
      const canonical = page.doc.links.find((l) => l.rel.split(/\s+/).includes('canonical'))?.href;
      assert.equal(canonical, `${CANONICAL_ORIGIN}${hop}`, `${hop}: canonical mismatch`);
      assert.equal(page.doc.visibleHeadings.filter((h) => h.level === 1).length, 1, `${hop}: H1 count != 1`);
      assert.equal(validateHeadingSequence(page.doc.visibleHeadings).length, 0, `${hop}: skipped heading`);
      assert.ok(page.doc.jsonLdBlocks.length >= 1 && page.doc.jsonLdBlocks.every((b) => !b.parseError), `${hop}: invalid JSON-LD`);
    }
  });

  test('T4-S2: AI Developer Agent Discovery (/llms.txt -> api-catalog -> openapi.json -> /api/services -> Markdown + q=)', async () => {
    const client = ctx.getClient();
    const llms = await client.getText('/llms.txt');
    assert.equal(llms.status, 200);
    assert.match(llms.headers.get('content-type') || '', /text\/markdown/i);

    const cat = await client.getJson('/.well-known/api-catalog');
    assert.equal(cat.status, 200);
    const oa = await client.getJson('/openapi.json');
    assert.equal(oa.status, 200);

    const apiSvc = await client.getJson('/api/services?category=cloud-ai');
    assert.equal(apiSvc.status, 200);
    assert.equal(apiSvc.json?.ok, true);

    const discovery = await ctx.getBlogDiscovery();
    const mdRoutes = ['/services/ai-saas-development', '/industries/healthcare'];
    if (discovery.articles[0]) mdRoutes.push(discovery.articles[0]);
    for (const r of mdRoutes) {
      const md = await client.getText(r, { Accept: 'text/markdown' });
      assert.equal(md.status, 200);
      assert.match(md.headers.get('content-type') || '', /text\/markdown/i);
      assert.ok(hasVaryToken(md.headers.get('vary'), 'accept'), `${r}: Markdown response missing Vary: Accept`);
    }

    const htmlFallback = await client.getText('/services/ai-saas-development', {
      Accept: 'text/html, text/markdown;q=0.9',
    });
    assert.equal(htmlFallback.status, 200);
    assert.match(htmlFallback.headers.get('content-type') || '', /text\/html/i);
  });

  test('T4-S3: SaaS Founder Conversion Journey (/services/saas-mvp-development -> planning range -> /contact validation & local mock)', async () => {
    const mvp = await ctx.fetchHtmlPage('/services/saas-mvp-development', { fresh: true });
    assert.equal(mvp.status, 200);
    assert.match(mvp.doc.visibleBodyText, /(?:planning range|typical range|indicative|estimate|weeks)/i);
    const links = new Set(mvp.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
    assert.ok(links.has('/contact'), 'MVP service page must link to /contact');

    const contact = await ctx.fetchHtmlPage('/contact', { fresh: true });
    assert.equal(contact.status, 200);
    assert.doesNotMatch(`${contact.doc.rawBodyText}\n${contact.doc.inlineScriptText}`, /\bvia\s+Resend\b/i);

    if (ctx.isLocal()) {
      const mockSrv = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'mock' });
      try {
        const mClient = createHttpClient({ baseUrl: mockSrv.origin, mode: 'local' });
        const submit = await mClient.postJson(
          '/api/contact',
          {
            name: 'Priya Founder',
            email: 'priya@saas-example.in',
            company: 'Horizon Analytics',
            service: 'SaaS MVP Development',
            engagement: 'End-to-End SaaS Platform',
            timeline: 'This Quarter (1-3 months)',
            notes: 'Building a multi-tenant B2B analytics MVP with SSO and RBAC.',
          },
          { 'x-forwarded-for': '198.51.100.77' }
        );
        assert.equal(submit.status, 200);
        assert.equal(submit.json?.ok, true);
        assert.equal(mockSrv.capturedEmails.length, 1);
      } finally {
        await mockSrv.close();
      }
    } else {
      // Live safe negative validation check without dispatching email
      const bad = await ctx.getClient().postJson('/api/contact', {
        _gotcha: 'bot',
        name: 'Probe',
        email: 'probe@example.com',
        notes: 'Non-sending live honeypot probe.',
      });
      assert.equal(bad.status, 400);
    }
  });

  test('T4-S4: Homepage / 3D WebGL + HUD Integrity & /services Transition', async () => {
    const client = ctx.getClient();
    const home = await ctx.fetchHtmlPage('/', { fresh: true });
    assert.equal(home.status, 200);
    const gsc = home.doc.metas.find((m) => m.name === 'google-site-verification');
    assert.equal(gsc?.content, GSC_VERIFICATION_TOKEN);
    assert.ok(home.doc.scripts.some((s) => s.type === 'importmap' && /three@0\.170\.0/.test(s.inlineContent)));
    assert.match(home.bodyText, /id=["']explore-services-btn["']/);
    assert.equal(home.doc.visibleHeadings.filter((h) => h.level === 1).length, 1);
    const appJs = await client.getText('/app.js');
    assert.equal(appJs.status, 200);
    assert.match(appJs.bodyText, /\/services/);
  });

  test('T4-S5: Mobile Viewport & Core Web Vitals Readiness (Pre-rendered Nav/Footer, WebP/AVIF, Reduced Motion)', async () => {
    const client = ctx.getClient();
    const services = await ctx.fetchHtmlPage('/services', { fresh: true });
    assert.equal(services.status, 200);
    assert.notEqual(services.doc.siteNavbarEmpty, true);
    assert.notEqual(services.doc.siteFooterEmpty, true);
    const vp = services.doc.metas.find((m) => m.name === 'viewport')?.content || '';
    assert.match(vp, /width=device-width/);
    const css = await client.getText('/shared/site.css');
    assert.equal(css.status, 200);
    assert.match(css.bodyText, /prefers-reduced-motion\s*:\s*reduce/i);
    for (const img of services.doc.images) {
      assert.ok(/^\d+$/.test(img.width) && /^\d+$/.test(img.height));
      assert.ok(img.alt && img.alt.trim().length > 0);
    }
  });

  test('T4-S6: Legal, Trust & Security Audit (/security, /privacy, /terms, /legal, /cookies, /cookie-preferences)', async () => {
    const sm = await ctx.getSitemap();
    const smPaths = new Set(sm.parsed.urls.map((u) => normalizeRoutePath(u.loc)));
    for (const route of ['/security', '/privacy', '/terms', '/legal', '/cookies', '/cookie-preferences']) {
      const p = await ctx.fetchHtmlPage(route, { fresh: true });
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      const violations = detectFabrications({
        visibleText: p.doc.visibleBodyText,
        rawBodyText: p.doc.rawBodyText,
        jsonLdBlocks: p.doc.jsonLdBlocks,
      });
      assert.equal(violations.length, 0, `${route}: ${violations.map((v) => v.message).join(' | ')}`);
      const robots = p.doc.metas.filter((m) => m.name === 'robots').map((m) => m.content.toLowerCase()).join(',');
      if (route === '/cookie-preferences') {
        assert.match(robots, /\bnoindex\b/);
        assert.ok(!smPaths.has(route));
      } else {
        assert.match(robots, /\bindex\b/);
        assert.ok(smPaths.has(route));
      }
    }
  });

  test('T4-S7: Legacy Backlink & Trailing-Slash Migration (<= 2 redirect hops, /case-studies standalone 200)', async () => {
    const client = ctx.getClient();
    const cs = await client.fetchRaw('/case-studies', { method: 'GET', redirect: 'manual' });
    assert.equal(cs.status, 200, '/case-studies must be standalone 200');

    for (const alias of LEGACY_ALIAS_REDIRECTS) {
      const chain = await client.followRedirects(alias.source);
      assert.ok(chain.hops.length >= 1 && chain.hops.length <= 2, `${alias.source}: ${chain.hops.length} hops`);
      assert.ok(chain.hops[0].status === 301 || chain.hops[0].status === 308);
      assert.equal(chain.finalResponse.status, 200);
      assert.ok(alias.validTargets.includes(new URL(chain.finalUrl).pathname));
    }

    const slashChain = await client.followRedirects('/services/');
    assert.equal(slashChain.hops.length, 1);
    assert.equal(new URL(slashChain.finalUrl).pathname, '/services');
    assert.equal(slashChain.finalResponse.status, 200);
  });

  test('T4-S8: Error Handling & Adversarial Probe (404 HTML/MD, 405, 415, honeypot, invalid JSON, no stack leak)', async () => {
    const client = ctx.getClient();

    const html404 = await client.getText('/no-such-page-e2e-404', { Accept: 'text/html' });
    assert.equal(html404.status, 404);
    assert.doesNotMatch(html404.bodyText, /TypeError|ReferenceError|at\s+\w+\s+\(/);

    const md404 = await client.getText('/no-such-page-e2e-404', { Accept: 'text/markdown' });
    assert.equal(md404.status, 404);
    assert.match(md404.headers.get('content-type') || '', /text\/markdown/i);

    const getContact = await client.getJson('/api/contact');
    assert.equal(getContact.status, 405);

    const badCt = await client.fetchRaw('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/xml' },
      body: '<xml/>',
    });
    assert.equal(badCt.status, 415);

    if (ctx.isLocal()) {
      const badPayload = await client.postJson(
        '/api/contact',
        { name: 'X', email: 'bad', notes: 'short' },
        { 'x-forwarded-for': '198.51.100.88' }
      );
      assert.equal(badPayload.status, 400);
      assert.equal(badPayload.json?.ok, false);
    }
  });
});
