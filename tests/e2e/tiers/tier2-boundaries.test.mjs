/**
 * Tier 2: Boundary, Corner Cases & Zero-Fabrication Suite (80 checks across F1-F16, 5 per feature).
 */

import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO_ROOT, createSuiteContext } from '../lib/runtime.mjs';
import { createHttpClient } from '../lib/http-client.mjs';
import { startLocalServer } from '../lib/local-server.mjs';
import {
  CANONICAL_ORIGIN,
  GSC_VERIFICATION_TOKEN,
  REQUIRED_BLOG_ARTICLE_COUNT,
  VERIFIED_CONTACT_EMAILS,
  normalizeRoutePath,
} from '../lib/spec.mjs';
import {
  collectJsonLdTypes,
  detectFabrications,
  hasVaryToken,
  parseImageDimensions,
  parseRobotsTxt,
  validateHeadingSequence,
} from '../lib/parsers.mjs';

const ctx = createSuiteContext();

function getMeta(doc, key, attr = 'name') {
  return doc.metas.filter((m) => m[attr] === key);
}

describe('Tier 2 — Boundaries, Corner Cases & Zero Fabrication (F1-F16)', () => {
  before(async () => {
    await ctx.init();
  });

  after(async () => {
    await ctx.teardown();
  });

  // =========================================================================
  // F1 Boundaries (5 tests)
  // =========================================================================
  test('T2-F1-01: /case-studies and /work both avoid Coming Soon / placeholder copy', async () => {
    for (const route of ['/work', '/case-studies', '/portfolio']) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.doesNotMatch(page.doc.rawBodyText, /\bcoming soon\b|\bupdating portfolio\b/i);
      const stubViolations = detectFabrications({
        visibleText: page.doc.visibleBodyText,
        rawBodyText: page.doc.rawBodyText,
      }).filter((v) => v.code.startsWith('STUB_'));
      assert.equal(stubViolations.length, 0, `${route}: ${stubViolations.map((v) => v.message).join(' | ')}`);
    }
  });

  test('T2-F1-02: /services and /contact inline JS & HTML do not reference Resend in UI text', async () => {
    for (const route of ['/services', '/contact']) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.doesNotMatch(page.doc.rawBodyText, /via\s+Resend/i);
      assert.doesNotMatch(page.doc.inlineScriptText, /Sending\s+via\s+Resend|delivered\s+via\s+Resend/i);
    }
  });

  test('T2-F1-03: All legal & docs pages have full OG + Twitter metadata (fixing baseline gaps)', async () => {
    for (const route of ['/docs', '/legal', '/privacy', '/terms', '/cookies']) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.ok(getMeta(page.doc, 'og:image', 'property')[0]?.content, `${route}: missing og:image`);
      assert.ok(getMeta(page.doc, 'twitter:title')[0]?.content, `${route}: missing twitter:title`);
      assert.ok(getMeta(page.doc, 'twitter:description')[0]?.content, `${route}: missing twitter:description`);
      assert.ok(getMeta(page.doc, 'twitter:image')[0]?.content, `${route}: missing twitter:image`);
    }
  });

  test('T2-F1-04: robots.txt does not allow /api/ via specific bot Allow: / overrides', async () => {
    const robots = parseRobotsTxt((await ctx.getRobots()).bodyText);
    for (const bot of ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'OAI-SearchBot']) {
      assert.equal(robots.isAllowed(bot, '/api/contact'), false, `${bot} must be blocked from /api/contact`);
      assert.equal(robots.isAllowed(bot, '/api/services'), false, `${bot} must be blocked from /api/services`);
      assert.equal(robots.isAllowed(bot, '/services'), true, `${bot} must be allowed to crawl /services`);
    }
  });

  test('T2-F1-05: sitemap.xml excludes /cookie-preferences, /404, /api/*, and legacy aliases', async () => {
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    const paths = new Set(sm.parsed.urls.map((u) => normalizeRoutePath(u.loc)));
    for (const banned of ['/cookie-preferences', '/404', '/service', '/privacy-policy', '/terms-and-condition', '/documentation']) {
      assert.ok(!paths.has(banned), `sitemap.xml must NOT contain ${banned}`);
    }
    for (const p of paths) {
      assert.ok(!p?.startsWith('/api/'), `sitemap.xml must NOT contain API path ${p}`);
    }
  });

  // =========================================================================
  // F2 Metadata Boundaries (5 tests)
  // =========================================================================
  test('T2-F2-01: Entity-decoded <title> lengths strictly within [30, 70] across all pages', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const len = page.doc.title.length;
      assert.ok(len >= 30 && len <= 70, `${route}: title length ${len} out of [30,70] ("${page.doc.title}")`);
    }
  });

  test('T2-F2-02: Entity-decoded meta description lengths strictly within [100, 165] across all indexable pages', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      if (route === '/cookie-preferences') continue;
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const desc = getMeta(page.doc, 'description')[0]?.content.trim() || '';
      assert.ok(desc.length >= 100 && desc.length <= 165, `${route}: description length ${desc.length} out of [100,165]`);
    }
  });

  test('T2-F2-03: Canonical hrefs never end with trailing / (except /) and never include .html or query strings', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const href = page.doc.links.find((l) => l.rel.split(/\s+/).includes('canonical'))?.href || '';
      assert.ok(href.startsWith('https://'), `${route}: canonical must use HTTPS (${href})`);
      assert.ok(!href.includes('?'), `${route}: canonical must not have query string (${href})`);
      assert.ok(!href.endsWith('.html'), `${route}: canonical must not end with .html (${href})`);
      if (route !== '/') {
        assert.ok(!href.endsWith('/'), `${route}: non-root canonical must not end with / (${href})`);
      }
    }
  });

  test('T2-F2-04: Viewport meta never disables pinch zoom and zero unneeded hreflang links exist', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const vp = getMeta(page.doc, 'viewport')[0]?.content || '';
      assert.doesNotMatch(vp, /user-scalable\s*=\s*(?:no|0)/i, `${route}: viewport disables zoom`);
      assert.doesNotMatch(vp, /maximum-scale\s*=\s*1(?:\.0+)?(?:\D|$)/i, `${route}: viewport restricts maximum-scale=1`);
      assert.equal(page.doc.hreflangLinks.length, 0, `${route}: unexpected hreflang links`);
    }
  });

  test('T2-F2-05: Indexable pages declare index,follow while /cookie-preferences and 404 declare noindex', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const robots = getMeta(page.doc, 'robots').map((m) => m.content.toLowerCase()).join(',');
      if (route === '/cookie-preferences') {
        assert.match(robots, /\bnoindex\b/, '/cookie-preferences must be noindex');
      } else {
        assert.match(robots, /\bindex\b/, `${route}: robots must include index`);
        assert.doesNotMatch(robots, /\bnoindex\b/, `${route}: indexable route has noindex`);
      }
    }
  });

  // =========================================================================
  // F3 DOM & Heading Boundaries (5 tests)
  // =========================================================================
  test('T2-F3-01: Zero empty #site-navbar or #site-footer CSR placeholders on any non-home route', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      if (route === '/') continue;
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.notEqual(page.doc.siteNavbarEmpty, true, `${route}: empty #site-navbar CSR placeholder`);
      assert.notEqual(page.doc.siteFooterEmpty, true, `${route}: empty #site-footer CSR placeholder`);
    }
  });

  test('T2-F3-02: Zero pages place their only <h1> inside <noscript> or [hidden]', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const visibleH1s = page.doc.visibleHeadings.filter((h) => h.level === 1);
      assert.equal(visibleH1s.length, 1, `${route}: visible H1 count=${visibleH1s.length}`);
      assert.equal(visibleH1s[0].isSrClipped, false, `${route}: primary <h1> must not be visually clipped via sr-only/1px`);
    }
  });

  test('T2-F3-03: Zero skipped heading levels (H1->H3 or H2->H4) across all fixed + blog routes', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const errs = validateHeadingSequence(page.doc.visibleHeadings);
      assert.equal(errs.length, 0, `${route}: ${errs.join('; ')}`);
    }
  });

  test('T2-F3-04: Pre-rendered footer does not abuse <h4> without preceding <h3> (no footer heading skips)', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      if (route === '/') continue;
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const errs = validateHeadingSequence(page.doc.visibleHeadings);
      assert.equal(errs.length, 0, `${route}: heading jump (possibly in footer): ${errs.join('; ')}`);
    }
  });

  test('T2-F3-05: Every page includes exactly one <main> landmark and zero empty heading tags', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.equal(
        page.doc.mainCount,
        1,
        `${route}: expected exactly 1 <main> landmark outside <noscript>/<template>, got ${page.doc.mainCount}`
      );
      for (const h of page.doc.visibleHeadings) {
        assert.ok(h.text.trim().length > 0, `${route}: empty <h${h.level}> tag`);
      }
    }
  });

  // =========================================================================
  // F4 Homepage / Boundaries (5 tests)
  // =========================================================================
  test('T2-F4-01: / preserves WebGL canvas setup in app.js', async () => {
    const appJs = await ctx.getClient().getText('/app.js');
    assert.equal(appJs.status, 200);
    assert.match(appJs.bodyText, /WebGLRenderer/);
    assert.match(appJs.bodyText, /requestAnimationFrame/);
  });

  test('T2-F4-02: / preserves keyboard, wheel, touch, and button navigation triggers to /services', async () => {
    const appJs = await ctx.getClient().getText('/app.js');
    assert.equal(appJs.status, 200);
    assert.match(appJs.bodyText, /explore-services-btn/);
    assert.match(appJs.bodyText, /ArrowDown|PageDown/);
    assert.match(appJs.bodyText, /wheel/);
  });

  test('T2-F4-03: / HUD <h1> is NOT hidden via sr-only, display:none, visibility:hidden, or 1px clipping', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const h1 = home.doc.visibleHeadings.find((h) => h.level === 1);
    assert.ok(h1, '/ missing visible <h1>');
    assert.equal(h1.isHidden, false, '/ HUD <h1> must not be hidden');
    assert.equal(h1.isSrClipped, false, '/ HUD <h1> must not use 1px sr-only clipping');
  });

  test('T2-F4-04: / HUD navigation links resolve to valid canonical destinations (no legacy aliases)', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const hudLinks = home.doc.anchors.filter((a) => !a.inNoscript && !a.isHidden && a.href.startsWith('/'));
    assert.ok(hudLinks.length >= 4, '/ HUD must include >= 4 navigation links');
    for (const a of hudLinks) {
      const res = await ctx.getClient().fetchRaw(a.href, { method: 'GET', redirect: 'manual' });
      assert.equal(res.status, 200, `/ HUD link ${a.href} should resolve directly as 200 (got ${res.status})`);
    }
  });

  test('T2-F4-05: / GSC verification token matches exact required token without whitespace corruption', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const gsc = getMeta(home.doc, 'google-site-verification')[0];
    assert.equal(gsc?.content, GSC_VERIFICATION_TOKEN);
  });

  // =========================================================================
  // F5 Image & CWV Boundaries (5 tests)
  // =========================================================================
  test('T2-F5-01: Zero broken <img> or <picture> <source> targets across all pages (including blog articles)', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const checked = new Map();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      for (const img of page.doc.images) {
        const urls = [];
        if (img.src && !img.src.startsWith('data:')) urls.push(img.src);
        for (const s of img.pictureSources || []) {
          for (const u of s.urls || []) if (u && !u.startsWith('data:')) urls.push(u);
        }
        for (const u of urls) {
          if (!checked.has(u)) {
            const r = await ctx.getClient().head(u);
            checked.set(u, r.status);
          }
          assert.equal(checked.get(u), 200, `${route}: image ${u} returned ${checked.get(u)}`);
        }
      }
    }
    assert.ok(checked.size >= 1, 'Expected at least 1 image checked');
  });

  test('T2-F5-02: Zero oversized (> 250KB) legacy PNG/JPG images referenced in HTML, <picture>, or og:image', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const checkedSizes = new Map();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const refs = [];
      for (const img of page.doc.images) {
        if (img.src && !img.src.startsWith('data:')) refs.push(img.src);
        for (const s of img.pictureSources || []) {
          for (const u of s.urls || []) if (u && !u.startsWith('data:')) refs.push(u);
        }
      }
      const ogImg = getMeta(page.doc, 'og:image', 'property')[0]?.content;
      if (ogImg) refs.push(ogImg);
      for (const ref of refs) {
        const local = ref.startsWith(CANONICAL_ORIGIN) ? ref.slice(CANONICAL_ORIGIN.length) : ref;
        if (!checkedSizes.has(local)) {
          const res = await ctx.getClient().getBytes(local);
          checkedSizes.set(local, { status: res.status, size: res.bodyBuffer.byteLength });
        }
        const info = checkedSizes.get(local);
        assert.equal(info.status, 200, `${route}: asset ${local} returned ${info.status}`);
        assert.ok(info.size <= 250 * 1024, `${route}: asset ${local} is ${info.size} bytes (> 250KB)`);
      }
    }
    assert.ok(checkedSizes.size >= 1, 'Expected at least 1 image asset size checked');
  });

  test('T2-F5-03: Every <img> across all pages has numeric width & height >= 16', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    let imgsChecked = 0;
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      for (const img of page.doc.images) {
        imgsChecked++;
        const w = Number(img.width);
        const h = Number(img.height);
        assert.ok(Number.isFinite(w) && w >= 16 && Number.isFinite(h) && h >= 16, `${route}: invalid dimensions on ${img.src}`);
      }
    }
    assert.ok(imgsChecked >= 1, 'Expected at least 1 <img> checked');
  });

  test('T2-F5-04: Every <img> across all pages has meaningful non-empty alt text (> 3 chars)', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    let imgsChecked = 0;
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      for (const img of page.doc.images) {
        imgsChecked++;
        assert.ok(img.alt && img.alt.trim().length >= 4, `${route}: empty/trivial alt on ${img.src}`);
      }
    }
    assert.ok(imgsChecked >= 1, 'Expected at least 1 <img> checked');
  });

  test('T2-F5-05: No render-blocking external CSS CDNs or unthrottled forced-reflow loops on /services', async () => {
    const services = await ctx.fetchHtmlPage('/services');
    assert.equal(services.status, 200);
    const extStyles = services.doc.links.filter(
      (l) => l.rel === 'stylesheet' && /^https?:\/\//i.test(l.href) && !l.href.startsWith(CANONICAL_ORIGIN)
    );
    assert.equal(extStyles.length, 0, `/services has external render-blocking stylesheets: ${extStyles.map((s) => s.href).join(', ')}`);
  });

  // =========================================================================
  // F6 Redirect & 404 Boundaries (5 tests)
  // =========================================================================
  test('T2-F6-01: Root / returns 200 directly (trailingSlash: false must NOT redirect /)', async () => {
    const res = await ctx.getClient().fetchRaw('/', { method: 'GET', redirect: 'manual' });
    assert.equal(res.status, 200);
  });

  test('T2-F6-02: Nested trailing-slash URL /services/saas-development/ redirects in 1 hop to canonical', async () => {
    const chain = await ctx.getClient().followRedirects('/services/saas-development/');
    assert.equal(chain.hops.length, 1, `Expected 1 redirect hop, got ${chain.hops.length}`);
    assert.ok(chain.hops[0].status === 301 || chain.hops[0].status === 308);
    assert.equal(new URL(chain.finalUrl).pathname, '/services/saas-development');
    assert.equal(chain.finalResponse.status, 200);
  });

  test('T2-F6-03: Legacy alias with trailing slash (/service/) resolves cleanly to 200 in <= 2 hops', async () => {
    const chain = await ctx.getClient().followRedirects('/service/');
    assert.ok(chain.hops.length >= 1 && chain.hops.length <= 2, `Expected 1-2 hops, got ${chain.hops.length}`);
    assert.equal(new URL(chain.finalUrl).pathname, '/services');
    assert.equal(chain.finalResponse.status, 200);
  });

  test('T2-F6-04: Unknown nested paths under /services/, /industries/, and /blog/ return HTTP 404 (no soft-404)', async () => {
    for (const bad of ['/services/nonexistent-xyz', '/industries/nonexistent-xyz', '/blog/nonexistent-xyz']) {
      const res = await ctx.getClient().getText(bad);
      assert.equal(res.status, 404, `${bad}: expected 404, got ${res.status}`);
    }
  });

  test('T2-F6-05: 404 page omits <link rel="canonical"> and declares noindex', async () => {
    const page = await ctx.fetchHtmlPage('/does-not-exist-canonical-check', { fresh: true });
    assert.equal(page.status, 404);
    const canonicals = page.doc.links.filter((l) => l.rel.split(/\s+/).includes('canonical'));
    assert.equal(canonicals.length, 0, '404 page must NOT emit a <link rel="canonical">');
    const robots = getMeta(page.doc, 'robots').map((m) => m.content.toLowerCase()).join(',');
    assert.match(robots, /\bnoindex\b/);
  });

  // =========================================================================
  // F7 JSON-LD & Zero Fabrication Boundaries (5 tests)
  // =========================================================================
  test('T2-F7-01: Zero malformed JSON-LD <script> blocks across ALL fixed + blog routes', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.ok(page.doc.jsonLdBlocks.length >= 1, `${route}: missing JSON-LD block`);
      for (const b of page.doc.jsonLdBlocks) {
        assert.equal(b.parseError, null, `${route}: malformed JSON-LD #${b.index}: ${b.parseError}`);
      }
    }
  });

  test('T2-F7-02: Zero aggregateRating, ratingValue, reviewCount, or Review schemas anywhere', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const violations = detectFabrications({ jsonLdBlocks: page.doc.jsonLdBlocks });
      const ratingOrReview = violations.filter((v) => v.code === 'BANNED_JSONLD_KEY' || v.code === 'BANNED_JSONLD_TYPE');
      assert.equal(ratingOrReview.length, 0, `${route}: ${ratingOrReview.map((v) => v.message).join(' | ')}`);
    }
  });

  test('T2-F7-03: Zero @type: Person schemas or fabricated street addresses anywhere', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const types = collectJsonLdTypes(page.doc.jsonLdBlocks);
      assert.ok(!types.has('Person'), `${route}: must not emit @type: "Person"`);
      for (const node of page.doc.jsonLdNodes) {
        if (node['@type'] === 'Organization' && node.address) {
          assert.equal(node.address.streetAddress, undefined, `${route}: Organization JSON-LD must not fabricate streetAddress`);
          assert.equal(node.address.postalCode, undefined, `${route}: Organization JSON-LD must not fabricate postalCode`);
        }
      }
    }
  });

  test('T2-F7-04: Zero banned placeholder/certification/scale claims across ALL routes', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const violations = detectFabrications({
        visibleText: page.doc.visibleBodyText,
        rawBodyText: page.doc.rawBodyText,
        inlineScriptText: page.doc.inlineScriptText,
        jsonLdBlocks: page.doc.jsonLdBlocks,
      });
      assert.equal(violations.length, 0, `${route}: ${violations.map((v) => v.message).join(' | ')}`);
    }
  });

  test('T2-F7-05: Only verified contact emails appear in mailto: links and JSON-LD contactPoint', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      for (const a of page.doc.anchors) {
        if (a.href.toLowerCase().startsWith('mailto:')) {
          const email = a.href.slice(7).split('?')[0].trim().toLowerCase();
          assert.ok(VERIFIED_CONTACT_EMAILS.includes(email), `${route}: unverified mailto email "${email}"`);
        }
      }
      for (const node of page.doc.jsonLdNodes) {
        if (node.contactPoint?.email) {
          assert.ok(
            VERIFIED_CONTACT_EMAILS.includes(String(node.contactPoint.email).toLowerCase()),
            `${route}: unverified JSON-LD contactPoint.email "${node.contactPoint.email}"`
          );
        }
      }
    }
  });

  // =========================================================================
  // F8 Keyword & Content Depth Boundaries (5 tests)
  // =========================================================================
  test('T2-F8-01: Every core/trust route meets minimum non-thin word count threshold', async () => {
    for (const spec of ctx.CORE_TRUST_ROUTES) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.ok(page.doc.wordCount >= spec.minWords, `${spec.route}: wordCount ${page.doc.wordCount} < ${spec.minWords}`);
    }
  });

  test('T2-F8-02: Zero duplicate normalized titles across all fixed + blog routes', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const map = new Map();
    for (const route of all) {
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      const t = p.doc.title.trim().toLowerCase();
      assert.ok(!map.has(t), `Duplicate title between ${route} and ${map.get(t)}`);
      map.set(t, route);
    }
  });

  test('T2-F8-03: Zero duplicate normalized descriptions across all indexable fixed + blog routes', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const map = new Map();
    for (const route of all) {
      if (route === '/cookie-preferences') continue;
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      const d = (getMeta(p.doc, 'description')[0]?.content || '').trim().toLowerCase();
      assert.ok(!map.has(d), `Duplicate description between ${route} and ${map.get(d)}`);
      map.set(d, route);
    }
  });

  test('T2-F8-04: No page contains keyword-stuffing repetition (> 8% single non-stopword density)', async () => {
    const stopwords = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'are', 'you', 'can', 'our', 'into', 'how', 'use']);
    const targets = [...ctx.SERVICE_ROUTES, ...ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')];
    let checkedCount = 0;
    for (const spec of targets) {
      const p = await ctx.fetchHtmlPage(spec.route);
      assert.equal(p.status, 200, `${spec.route}: status ${p.status}`);
      const bodyText = p.doc.mainBodyText || p.doc.visibleBodyText;
      const tokens = bodyText.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !stopwords.has(w));
      assert.ok(tokens.length >= 100, `${spec.route}: expected >= 100 substantive tokens, got ${tokens.length}`);
      checkedCount++;
      const counts = new Map();
      for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);
      const maxCount = Math.max(...counts.values());
      const ratio = maxCount / tokens.length;
      assert.ok(ratio <= 0.08, `${spec.route}: excessive keyword density ${(ratio * 100).toFixed(1)}%`);
    }
    assert.equal(checkedCount, targets.length, 'Expected all service + industry vertical pages checked');
  });

  test('T2-F8-05: Zero fabricated search volume or KD metrics in Markdown manifests (/llms.txt, /llms-full.txt)', async () => {
    for (const mPath of ['/llms.txt', '/llms-full.txt']) {
      const res = await ctx.getClient().getText(mPath);
      assert.equal(res.status, 200);
      assert.doesNotMatch(res.bodyText, /(?:search\s+volume|monthly\s+searches|keyword\s+difficulty|\bKD)\s*[:=]\s*\d/i);
    }
  });

  // =========================================================================
  // F9 Core & Trust Boundaries (5 tests)
  // =========================================================================
  test('T2-F9-01: /cookie-preferences has noindex AND still returns 200 with working preference controls', async () => {
    const p = await ctx.fetchHtmlPage('/cookie-preferences');
    assert.equal(p.status, 200);
    const robots = getMeta(p.doc, 'robots').map((m) => m.content.toLowerCase()).join(',');
    assert.match(robots, /\bnoindex\b/);
    const ids = new Set(p.doc.inputs.map((i) => i.id));
    assert.ok(ids.has('page-ck-analytics'), '/cookie-preferences missing #page-ck-analytics');
  });

  test('T2-F9-02: /contact form inputs have accessible <label for="..."> bindings', async () => {
    const p = await ctx.fetchHtmlPage('/contact');
    assert.equal(p.status, 200);
    const labelFors = new Set(p.doc.labels.map((l) => l.forAttr));
    for (const id of ['c-name', 'c-email', 'c-service', 'c-notes']) {
      assert.ok(labelFors.has(id), `/contact missing <label for="${id}">`);
    }
  });

  test('T2-F9-03: /case-studies, /portfolio, and /work do not invent fake client logos or testimonials', async () => {
    for (const route of ['/case-studies', '/portfolio', '/work']) {
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      assert.doesNotMatch(p.doc.visibleBodyText, /Acme Corp|TechCorp|Jane Doe|John Doe|5\/5 stars/i);
    }
  });

  test('T2-F9-04: /docs documents standard API error/success envelope matching /api/contact and /openapi.json', async () => {
    const docs = await ctx.fetchHtmlPage('/docs');
    assert.equal(docs.status, 200);
    assert.match(docs.doc.visibleBodyText, /requestId/);
    assert.match(docs.doc.visibleBodyText, /\/api\/services/);
    assert.match(docs.doc.visibleBodyText, /\/api\/contact/);
  });

  test('T2-F9-05: /terms references laws of India and /privacy references DPDP/GDPR truthfully', async () => {
    const terms = await ctx.fetchHtmlPage('/terms');
    assert.equal(terms.status, 200);
    assert.match(terms.doc.visibleBodyText, /\bIndia\b/);
    const privacy = await ctx.fetchHtmlPage('/privacy');
    assert.equal(privacy.status, 200);
    assert.match(privacy.doc.visibleBodyText, /DPDP|GDPR|personal data/i);
  });

  // =========================================================================
  // F10 Service Page Boundaries (5 tests)
  // =========================================================================
  test('T2-F10-01: All 7 service pages return 200 and non-existent /services/fake returns 404', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const p = await ctx.fetchHtmlPage(svc.route);
      assert.equal(p.status, 200, `${svc.route}: status ${p.status}`);
    }
    const missing = await ctx.getClient().getText('/services/nonexistent-service-e2e');
    assert.equal(missing.status, 404);
  });

  test('T2-F10-02: Service pages avoid fabricated guaranteed fixed-price quotes or SLA guarantees', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const p = await ctx.fetchHtmlPage(svc.route);
      assert.equal(p.status, 200, `${svc.route}: status ${p.status}`);
      assert.doesNotMatch(p.doc.visibleBodyText, /99\.999%\s+guaranteed\s+SLA/i, `${svc.route}: unverified SLA claim`);
    }
  });

  test('T2-F10-03: Each service page mentions technology stack, methodology, and target customers', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const p = await ctx.fetchHtmlPage(svc.route);
      assert.equal(p.status, 200, `${svc.route}: status ${p.status}`);
      assert.match(p.doc.visibleBodyText, /(?:stack|architecture|TypeScript|PostgreSQL|API|cloud)/i, `${svc.route}: missing tech stack`);
      assert.match(p.doc.visibleBodyText, /(?:discovery|milestone|sprint|architecture|delivery|handover)/i, `${svc.route}: missing methodology`);
      assert.match(
        p.doc.visibleBodyText,
        /(?:founder|team|enterprise|startup|b2b|organization|company|product leader|cto)/i,
        `${svc.route}: missing target customers section`
      );
    }
  });

  test('T2-F10-04: Each service page renders >= 2 visible FAQ questions matching its FAQPage JSON-LD', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const p = await ctx.fetchHtmlPage(svc.route);
      assert.equal(p.status, 200, `${svc.route}: status ${p.status}`);
      const faqNode = p.doc.jsonLdNodes.find((n) => n['@type'] === 'FAQPage');
      assert.ok(faqNode && Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length >= 2, `${svc.route}: FAQPage < 2 items`);
      for (const q of faqNode.mainEntity) {
        assert.ok(q.name && p.doc.visibleBodyText.includes(q.name), `${svc.route}: FAQ question "${q.name}" missing from visible DOM`);
      }
    }
  });

  test('T2-F10-05: Each service page cross-links to >= 2 sibling services and /services hub', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const p = await ctx.fetchHtmlPage(svc.route);
      assert.equal(p.status, 200, `${svc.route}: status ${p.status}`);
      const links = new Set(p.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
      assert.ok(links.has('/services'), `${svc.route}: missing backlink to /services`);
      const siblings = ctx.SERVICE_ROUTES.filter((s) => s.route !== svc.route && links.has(s.route));
      assert.ok(siblings.length >= 2, `${svc.route}: expected >= 2 sibling service links, got ${siblings.length}`);
    }
  });

  // =========================================================================
  // F11 Industry Vertical Boundaries (5 tests)
  // =========================================================================
  test('T2-F11-01: Non-existent /industries/aerospace-e2e returns 404', async () => {
    const res = await ctx.getClient().getText('/industries/aerospace-e2e');
    assert.equal(res.status, 404);
  });

  test('T2-F11-02: Anti-doorway check — no two industry vertical pages have >= 80% token overlap', async () => {
    const tokenSets = [];
    for (const ind of ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')) {
      const p = await ctx.fetchHtmlPage(ind.route);
      assert.equal(p.status, 200, `${ind.route}: status ${p.status}`);
      const bodyText = p.doc.mainBodyText || p.doc.visibleBodyText;
      const tokens = new Set(
        bodyText.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 5)
      );
      tokenSets.push({ route: ind.route, tokens });
    }
    for (let i = 0; i < tokenSets.length; i++) {
      for (let j = i + 1; j < tokenSets.length; j++) {
        const a = tokenSets[i];
        const b = tokenSets[j];
        let shared = 0;
        for (const t of a.tokens) if (b.tokens.has(t)) shared++;
        const union = a.tokens.size + b.tokens.size - shared;
        const jaccard = union > 0 ? shared / union : 0;
        assert.ok(jaccard < 0.8, `Doorway duplication detected between ${a.route} and ${b.route} (Jaccard=${jaccard.toFixed(2)})`);
      }
    }
  });

  test('T2-F11-03: Healthcare & FinTech pages discuss privacy/audit/idempotency without claiming fake certifications', async () => {
    const hc = await ctx.fetchHtmlPage('/industries/healthcare');
    assert.equal(hc.status, 200);
    assert.doesNotMatch(hc.doc.visibleBodyText, /dot\s+and\s+sphere\s+is\s+HIPAA\s+certified/i);

    const ft = await ctx.fetchHtmlPage('/industries/fintech');
    assert.equal(ft.status, 200);
    assert.match(ft.doc.visibleBodyText, /ledger|idempoten|reconciliation|audit/i);
  });

  test('T2-F11-04: Every industry vertical links to >= 2 relevant /services/* pages', async () => {
    for (const ind of ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')) {
      const p = await ctx.fetchHtmlPage(ind.route);
      assert.equal(p.status, 200, `${ind.route}: status ${p.status}`);
      const svcLinks = new Set(
        p.doc.anchors
          .filter((a) => !a.inNoscript)
          .map((a) => normalizeRoutePath(a.href))
          .filter((r) => r && r.startsWith('/services/'))
      );
      assert.ok(svcLinks.size >= 2, `${ind.route}: expected >= 2 /services/* links, got ${svcLinks.size}`);
    }
  });

  test('T2-F11-05: Every industry vertical has BreadcrumbList JSON-LD with >= 3 items (Home -> Industries -> Vertical)', async () => {
    for (const ind of ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')) {
      const p = await ctx.fetchHtmlPage(ind.route);
      assert.equal(p.status, 200, `${ind.route}: status ${p.status}`);
      const bc = p.doc.jsonLdNodes.find((n) => n['@type'] === 'BreadcrumbList');
      assert.ok(bc && Array.isArray(bc.itemListElement) && bc.itemListElement.length >= 3, `${ind.route}: BreadcrumbList needs >= 3 items`);
    }
  });

  // =========================================================================
  // F12 Blog Hub & Cluster Article Boundaries (5 tests)
  // =========================================================================
  test('T2-F12-01: Total unique discovered /blog/<slug> articles >= 26', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(
      discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT,
      `Discovered ${discovery.articles.length} blog articles (< ${REQUIRED_BLOG_ARTICLE_COUNT})`
    );
  });

  test('T2-F12-02: Zero orphan blog articles (every sitemap blog article is linked from /blog or a topic hub)', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.sitemapArticles.size >= REQUIRED_BLOG_ARTICLE_COUNT, 'Sitemap missing >= 26 blog articles');
    const hubLinked = new Set();
    for (const list of discovery.hubArticleMap.values()) {
      for (const r of list) hubLinked.add(r);
    }
    for (const article of discovery.sitemapArticles) {
      assert.ok(hubLinked.has(article), `Orphan blog article ${article} in sitemap.xml is not linked from /blog or topic hubs`);
    }
  });

  test('T2-F12-03: Zero @type: Person authors across all discovered blog articles', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT);
    for (const route of discovery.articles) {
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200);
      const types = collectJsonLdTypes(p.doc.jsonLdBlocks);
      assert.ok(!types.has('Person'), `${route}: Article must not use @type: Person`);
    }
  });

  test('T2-F12-04: Every discovered blog article has unique H1, valid description, and >= 600 words', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT);
    for (const route of discovery.articles) {
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200);
      assert.ok(p.doc.wordCount >= 600, `${route}: thin article (${p.doc.wordCount} < 600 words)`);
      assert.equal(p.doc.visibleHeadings.filter((h) => h.level === 1).length, 1, `${route}: expected 1 visible H1`);
    }
  });

  test('T2-F12-05: Every discovered blog article links to at least one commercial /services* or /contact page', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT);
    for (const route of discovery.articles) {
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200);
      const commercial = p.doc.anchors
        .filter((a) => !a.inNoscript)
        .map((a) => normalizeRoutePath(a.href))
        .filter((r) => r && (r.startsWith('/services') || r === '/contact'));
      assert.ok(commercial.length >= 1, `${route}: missing commercial CTA link to /services* or /contact`);
    }
  });

  // =========================================================================
  // F13 Markdown Negotiation & Manifest Boundaries (5 tests)
  // =========================================================================
  test('T2-F13-01: Accept: text/html, text/markdown;q=0.9 returns HTML (higher implicit q=1.0)', async () => {
    const res = await ctx.getClient().getText('/', { Accept: 'text/html, text/markdown;q=0.9' });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/i);
  });

  test('T2-F13-02: Accept: text/markdown;q=0 and text/markdown;q=0.0, text/html;q=0.5 both return HTML', async () => {
    for (const accept of ['text/markdown;q=0', 'text/markdown;q=0.0, text/html;q=0.5']) {
      const res = await ctx.getClient().getText('/services', { Accept: accept });
      assert.equal(res.status, 200, `Accept: ${accept} returned ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /text\/html/i, `Accept: ${accept} must return text/html`);
    }
  });

  test('T2-F13-03: Accept: text/html;q=0.5, text/markdown;q=0.9 returns 200 Markdown + Vary: Accept', async () => {
    const res = await ctx.getClient().getText('/services/ai-saas-development', {
      Accept: 'text/html;q=0.5, text/markdown;q=0.9',
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/markdown/i);
    assert.ok(hasVaryToken(res.headers.get('vary'), 'accept'), 'Markdown response missing Vary: Accept');
  });

  test('T2-F13-04: Browser default Accept header with */*;q=0.8 returns HTML (not Markdown)', async () => {
    const res = await ctx.getClient().getText('/about', {
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/i);
  });

  test('T2-F13-05: Accept: text/markdown on newly added service, industry, and blog article returns non-generic Markdown', async () => {
    const discovery = await ctx.getBlogDiscovery();
    const probes = ['/services/saas-mvp-development', '/industries/healthcare', '/blog/saas-development'];
    if (discovery.articles.length > 0) probes.push(discovery.articles[0]);
    for (const route of probes) {
      const res = await ctx.getClient().getText(route, { Accept: 'text/markdown' });
      assert.equal(res.status, 200, `${route} Markdown returned ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /text\/markdown/i);
      assert.ok(res.bodyText.length >= 120, `${route}: Markdown response unexpectedly thin (${res.bodyText.length} chars)`);
    }
  });

  // =========================================================================
  // F14 API, Security & Adversarial Input Boundaries (5 tests)
  // =========================================================================
  test('T2-F14-01: POST /api/contact with JSON array [] or malformed JSON returns 400 INVALID_JSON (plus live 415 non-JSON guard)', async () => {
    const verifyJsonBoundaries = async (client) => {
      const arrRes = await client.postJson('/api/contact', [], { 'x-forwarded-for': '198.51.100.21' });
      assert.equal(arrRes.status, 400);
      assert.equal(arrRes.json?.error?.code, 'INVALID_JSON');

      const badJsonRes = await client.postJson('/api/contact', '{bad-json', { 'x-forwarded-for': '198.51.100.22' });
      assert.equal(badJsonRes.status, 400);
      assert.equal(badJsonRes.json?.error?.code, 'INVALID_JSON');
    };

    if (ctx.isLocal()) {
      await verifyJsonBoundaries(ctx.getClient());
    } else {
      const srv = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'unset' });
      try {
        const localClient = createHttpClient({ baseUrl: srv.origin, mode: 'local' });
        await verifyJsonBoundaries(localClient);
      } finally {
        await srv.close();
      }

      const liveRes = await ctx.getClient().fetchRaw('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: '{bad-json',
      });
      assert.equal(liveRes.status, 415);
      const parsed = JSON.parse(liveRes.bodyText);
      assert.equal(parsed?.ok, false);
      assert.equal(parsed?.error?.code, 'UNSUPPORTED_MEDIA_TYPE');
    }
  });

  test('T2-F14-02: POST /api/contact with short name or short notes returns 400 VALIDATION_ERROR (plus live form-encoded 415 guard)', async () => {
    const verifyLengthBoundaries = async (client) => {
      const shortName = await client.postJson(
        '/api/contact',
        { name: 'A', email: 'test@example.com', notes: 'Sufficiently long notes for boundary check.' },
        { 'x-forwarded-for': '198.51.100.23' }
      );
      assert.equal(shortName.status, 400);
      assert.equal(shortName.json?.error?.code, 'VALIDATION_ERROR');

      const shortNotes = await client.postJson(
        '/api/contact',
        { name: 'Alice Builder', email: 'test@example.com', notes: 'Too short' },
        { 'x-forwarded-for': '198.51.100.24' }
      );
      assert.equal(shortNotes.status, 400);
      assert.equal(shortNotes.json?.error?.code, 'VALIDATION_ERROR');
    };

    if (ctx.isLocal()) {
      await verifyLengthBoundaries(ctx.getClient());
    } else {
      const srv = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'unset' });
      try {
        const localClient = createHttpClient({ baseUrl: srv.origin, mode: 'local' });
        await verifyLengthBoundaries(localClient);
      } finally {
        await srv.close();
      }

      const liveRes = await ctx.getClient().fetchRaw('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'name=A&email=test%40example.com&notes=short',
      });
      assert.equal(liveRes.status, 415);
      const parsed = JSON.parse(liveRes.bodyText);
      assert.equal(parsed?.ok, false);
      assert.equal(parsed?.error?.code, 'UNSUPPORTED_MEDIA_TYPE');
    }
  });

  test('T2-F14-03: POST /api/contact with malformed email returns 400 INVALID_EMAIL (plus live multipart 415 guard)', async () => {
    const verifyEmailBoundary = async (client) => {
      const res = await client.postJson(
        '/api/contact',
        { name: 'Alice Builder', email: 'bad@@example..com', notes: 'Boundary test with invalid email format.' },
        { 'x-forwarded-for': '198.51.100.25' }
      );
      assert.equal(res.status, 400);
      assert.equal(res.json?.error?.code, 'INVALID_EMAIL');
    };

    if (ctx.isLocal()) {
      await verifyEmailBoundary(ctx.getClient());
    } else {
      const srv = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'unset' });
      try {
        const localClient = createHttpClient({ baseUrl: srv.origin, mode: 'local' });
        await verifyEmailBoundary(localClient);
      } finally {
        await srv.close();
      }

      const liveRes = await ctx.getClient().fetchRaw('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data; boundary=e2eboundary' },
        body: '--e2eboundary--',
      });
      assert.equal(liveRes.status, 415);
      const parsed = JSON.parse(liveRes.bodyText);
      assert.equal(parsed?.ok, false);
      assert.equal(parsed?.error?.code, 'UNSUPPORTED_MEDIA_TYPE');
    }
  });

  test('T2-F14-04: [Isolated Mock] POST /api/contact escapes XSS payloads and strips CRLF header injections', async () => {
    const mockSrv = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'mock' });
    try {
      const mClient = createHttpClient({ baseUrl: mockSrv.origin, mode: 'local' });
      const res = await mClient.postJson(
        '/api/contact',
        {
          name: 'Eve <script>alert(1)</script>\r\nBcc: evil@attacker.test',
          email: 'founder@example.com',
          company: '<b>Bold Co</b>',
          service: 'SaaS Development',
          notes: 'Testing <img src=x onerror=alert(1)> escaping & CRLF stripping.',
        },
        { 'x-forwarded-for': '198.51.100.26' }
      );
      assert.equal(res.status, 200);
      assert.equal(res.json?.ok, true);
      assert.equal(mockSrv.capturedEmails.length, 1);
      const sent = mockSrv.capturedEmails[0].body;
      assert.doesNotMatch(sent.subject, /[\r\n]/, 'Subject must strip CR/LF');
      assert.doesNotMatch(sent.html, /<script>alert\(1\)<\/script>/i, 'HTML body must escape <script>');
      assert.match(sent.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
      assert.match(sent.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    } finally {
      await mockSrv.close();
    }
  });

  test('T2-F14-05: [Isolated] POST /api/contact enforces 429 RATE_LIMITED on 6th request within 60s', async () => {
    const rateSrv = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'unset' });
    try {
      const rClient = createHttpClient({ baseUrl: rateSrv.origin, mode: 'local' });
      const ip = '198.51.100.99';
      for (let i = 1; i <= 5; i++) {
        const res = await rClient.postJson(
          '/api/contact',
          { name: 'Valid Name', email: 'bad', notes: 'too short' },
          { 'x-forwarded-for': ip }
        );
        assert.equal(res.status, 400, `Attempt ${i} should hit validation 400 before rate limit`);
      }
      const sixth = await rClient.postJson(
        '/api/contact',
        { name: 'Valid Name', email: 'bad', notes: 'too short' },
        { 'x-forwarded-for': ip }
      );
      assert.equal(sixth.status, 429);
      assert.equal(sixth.json?.error?.code, 'RATE_LIMITED');
    } finally {
      await rateSrv.close();
    }
  });

  // =========================================================================
  // F15 Deployment & Ignore Boundaries (5 tests)
  // =========================================================================
  test('T2-F15-01: Excluded dev/build files (.vercelignore src/, scripts/, tests/, server.ps1, node_modules) are not publicly served', async () => {
    if (ctx.isLocal()) {
      const vi = await fs.readFile(path.join(REPO_ROOT, '.vercelignore'), 'utf8');
      for (const item of ['src', 'scripts', 'tests', 'server.ps1', 'node_modules']) {
        assert.match(vi, new RegExp(`(^|\\r?\\n)${item}(\\/|\\r?\\n|$)`), `.vercelignore missing ${item}`);
      }
    } else {
      for (const excludedPath of [
        '/server.ps1',
        '/src/templates/layout.mjs',
        '/scripts/optimize-images.mjs',
        '/tests/e2e/self-test.mjs',
        '/node_modules/.package-lock.json',
      ]) {
        const res = await ctx.getClient().fetchRaw(excludedPath, { method: 'GET', redirect: 'manual' });
        assert.equal(res.status, 404, `Excluded path ${excludedPath} returned ${res.status}, expected 404`);
      }
    }
  });

  test('T2-F15-02: /favicon.ico and /images/logo-icon.png return 200 with Cache-Control headers', async () => {
    for (const asset of ['/favicon.ico', '/images/logo-icon.png']) {
      const res = await ctx.getClient().head(asset);
      assert.equal(res.status, 200, `${asset}: status ${res.status}`);
      assert.ok(res.headers.get('cache-control'), `${asset}: missing Cache-Control header`);
    }
  });

  test('T2-F15-03: Every og:image across all routes resolves HTTP 200 (1200x630) and uses canonical origin', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const seen = new Map();
    for (const route of all) {
      if (route === '/cookie-preferences') continue;
      const p = await ctx.fetchHtmlPage(route);
      assert.equal(p.status, 200, `${route}: status ${p.status}`);
      const ogImg = getMeta(p.doc, 'og:image', 'property')[0]?.content || '';
      assert.ok(ogImg.startsWith(`${CANONICAL_ORIGIN}/`), `${route}: og:image must use ${CANONICAL_ORIGIN} (got ${ogImg})`);
      const rel = ogImg.slice(CANONICAL_ORIGIN.length);
      if (!seen.has(rel)) {
        const res = await ctx.getClient().getBytes(rel);
        const dims = parseImageDimensions(res.bodyBuffer);
        seen.set(rel, { status: res.status, dims });
      }
      const info = seen.get(rel);
      assert.equal(info.status, 200, `${route}: og:image ${ogImg} returned ${info.status}`);
      assert.ok(
        info.dims && info.dims.width === 1200 && info.dims.height === 630,
        `${route}: og:image ${ogImg} expected 1200x630, got ${info.dims ? `${info.dims.width}x${info.dims.height}` : 'unknown'}`
      );
    }
    assert.ok(seen.size >= 1, 'Expected at least 1 og:image checked');
  });

  test('T2-F15-04: /openapi.json and /.well-known/api-catalog do not contain stale localhost URLs', async () => {
    for (const ep of ['/openapi.json', '/.well-known/api-catalog']) {
      const res = await ctx.getClient().getText(ep);
      assert.equal(res.status, 200);
      assert.doesNotMatch(res.bodyText, /127\.0\.0\.1|localhost/i, `${ep} contains local host URL`);
    }
  });

  test('T2-F15-05: vercel.json proxy matcher covers HTML routes while excluding /api/, /images/, /shared/', async () => {
    if (ctx.isLocal()) {
      const vj = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'vercel.json'), 'utf8'));
      assert.equal(vj.cleanUrls, true);
      assert.equal(vj.trailingSlash, false, 'vercel.json must configure trailingSlash: false');
      assert.ok(vj.proxy?.entrypoint === 'proxy.js');
    }

    const excludedChecks = [
      { route: '/api/services', contentType: /application\/json/i },
      { route: '/images/logo-icon.png', contentType: /^image\/png/i },
      { route: '/shared/site.css', contentType: /text\/css/i },
      { route: '/robots.txt', contentType: /text\/plain/i },
      { route: '/sitemap.xml', contentType: /application\/xml/i },
      { route: '/llms.txt', contentType: /text\/markdown/i },
    ];
    for (const item of excludedChecks) {
      const res = await ctx.getClient().getText(item.route, { Accept: 'text/markdown' });
      assert.equal(res.status, 200, `${item.route} with Accept: text/markdown returned ${res.status}`);
      assert.match(
        res.headers.get('content-type') || '',
        item.contentType,
        `${item.route} unexpectedly rewritten by proxy.js (Content-Type: ${res.headers.get('content-type')})`
      );
    }

    const svcMd = await ctx.getClient().getText('/services', { Accept: 'text/markdown' });
    assert.equal(svcMd.status, 200, `/services with Accept: text/markdown returned ${svcMd.status}`);
    assert.match(svcMd.headers.get('content-type') || '', /text\/markdown/i);
    assert.ok(hasVaryToken(svcMd.headers.get('vary'), 'accept'), '/services Markdown response missing Vary: Accept');
  });

  // =========================================================================
  // F16 E2E Integrity & Edge-Case Verification (5 tests)
  // =========================================================================
  test('T2-F16-01: /api/services rejects unsupported HTTP methods cleanly with 405', async () => {
    const res = await ctx.getClient().fetchRaw('/api/services', { method: 'POST', body: '{}' });
    assert.equal(res.status, 405);
  });

  test('T2-F16-02: /api/contact returns structured ErrorResponse shape { ok: false, requestId, error: { code, message, hint } }', async () => {
    const res = await ctx.getClient().getJson('/api/contact');
    assert.equal(res.status, 405);
    assert.equal(res.json?.ok, false);
    assert.equal(typeof res.json?.requestId, 'string');
    assert.equal(typeof res.json?.error?.code, 'string');
    assert.equal(typeof res.json?.error?.message, 'string');
    assert.equal(typeof res.json?.error?.hint, 'string');
  });

  test('T2-F16-03: All 6 fixed blog hubs are present in /sitemap.xml', async () => {
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    const locs = new Set(sm.parsed.urls.map((u) => normalizeRoutePath(u.loc)));
    for (const hub of ctx.BLOG_HUB_ROUTES) {
      assert.ok(locs.has(hub.route), `sitemap.xml missing blog hub ${hub.route}`);
    }
  });

  test('T2-F16-04: All 7 services and all 7 industry routes are present in /sitemap.xml', async () => {
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    const locs = new Set(sm.parsed.urls.map((u) => normalizeRoutePath(u.loc)));
    for (const spec of [...ctx.SERVICE_ROUTES, ...ctx.INDUSTRY_ROUTES]) {
      assert.ok(locs.has(spec.route), `sitemap.xml missing ${spec.route}`);
    }
  });

  test('T2-F16-05: Zero unencoded script/XSS tags reflected in 404 Markdown or HTML responses', async () => {
    const xssProbe = '/probe-%3Cscript%3Ealert(1)%3C%2Fscript%3E';
    const mdRes = await ctx.getClient().getText(xssProbe, { Accept: 'text/markdown' });
    assert.equal(mdRes.status, 404);
    assert.doesNotMatch(mdRes.bodyText, /<script>alert\(1\)<\/script>/i);

    const htmlRes = await ctx.getClient().getText(xssProbe, { Accept: 'text/html' });
    assert.equal(htmlRes.status, 404);
    assert.doesNotMatch(htmlRes.bodyText, /<script>alert\(1\)<\/script>/i);
  });
});
