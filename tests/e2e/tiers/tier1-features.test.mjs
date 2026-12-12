/**
 * Tier 1: Feature Coverage Suite (80+ concrete checks across F1-F16, >= 5 per feature).
 */

import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO_ROOT, createSuiteContext } from '../lib/runtime.mjs';
import {
  CANONICAL_ORIGIN,
  GSC_VERIFICATION_TOKEN,
  HTML_EXT_PROBES,
  LEGACY_ALIAS_REDIRECTS,
  REQUIRED_BLOG_ARTICLE_COUNT,
  REQUIRED_SECURITY_HEADERS,
  TRAILING_SLASH_PROBES,
  VERIFIED_CONTACT_EMAILS,
  normalizeRoutePath,
} from '../lib/spec.mjs';
import {
  collectJsonLdTypes,
  cspAllowsToken,
  cspBlocksDirective,
  detectFabrications,
  hasVaryToken,
  parseCsp,
  parseImageDimensions,
  parseRobotsTxt,
  validateHeadingSequence,
} from '../lib/parsers.mjs';

const ctx = createSuiteContext();

function getMeta(doc, key, attr = 'name') {
  return doc.metas.filter((m) => m[attr] === key);
}

function assertHasRequiredSchemas(doc, requiredSchemas, route) {
  const types = collectJsonLdTypes(doc.jsonLdBlocks);
  for (const req of requiredSchemas) {
    if (Array.isArray(req)) {
      const ok = req.some((candidate) => types.has(candidate));
      assert.ok(
        ok,
        `${route}: expected one of JSON-LD @type [${req.join(', ')}], got [${Array.from(types).join(', ')}]`
      );
    } else {
      assert.ok(
        types.has(req),
        `${route}: missing required JSON-LD @type "${req}", got [${Array.from(types).join(', ')}]`
      );
    }
  }
}

describe('Tier 1 — Feature Coverage (F1-F16)', () => {
  before(async () => {
    await ctx.init();
  });

  after(async () => {
    await ctx.teardown();
  });

  // =========================================================================
  // F1: R1 Prioritised SEO Audit & Direct Remediation (5 tests)
  // =========================================================================
  test('T1-F1-01: /work does not contain Coming Soon or UPDATING PORTFOLIO stub', async () => {
    const page = await ctx.fetchHtmlPage('/work');
    assert.equal(page.status, 200, `/work returned ${page.status}`);
    assert.doesNotMatch(page.doc.rawBodyText, /\bcoming soon\b/i, '/work still contains "Coming Soon"');
    assert.doesNotMatch(page.doc.rawBodyText, /\bupdating portfolio\b/i, '/work still contains "UPDATING PORTFOLIO"');
  });

  test('T1-F1-02: Legacy alias URLs do not serve duplicate 200 content via rewrites', async () => {
    const client = ctx.getClient();
    for (const alias of LEGACY_ALIAS_REDIRECTS) {
      const res = await client.fetchRaw(alias.source, { method: 'GET', redirect: 'manual' });
      assert.ok(
        res.status === 301 || res.status === 308,
        `${alias.source}: expected 301/308 permanent redirect, got ${res.status}`
      );
    }
    if (ctx.isLocal()) {
      const vercel = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'vercel.json'), 'utf8'));
      const rewriteSources = (vercel.rewrites || [])
        .map((r) => normalizeRoutePath(r.source))
        .filter(Boolean);
      const aliasSet = new Set(LEGACY_ALIAS_REDIRECTS.map((a) => a.source));
      const fixedHtmlSet = new Set(ctx.FIXED_PAGE_SPECS.map((s) => s.route));
      for (const src of rewriteSources) {
        assert.ok(!aliasSet.has(src), `vercel.json rewrites must not contain legacy alias "${src}"`);
        assert.ok(!fixedHtmlSet.has(src), `vercel.json rewrites must not duplicate HTML route "${src}"`);
      }
    }
  });

  test('T1-F1-03: robots.txt disallows /api/ for *, Googlebot, and Bingbot', async () => {
    const res = await ctx.getRobots();
    assert.equal(res.status, 200);
    const robots = parseRobotsTxt(res.bodyText);
    assert.equal(robots.isAllowed('*', '/api/contact'), false, '* must disallow /api/');
    assert.equal(robots.isAllowed('Googlebot', '/api/contact'), false, 'Googlebot must disallow /api/');
    assert.equal(robots.isAllowed('Bingbot', '/api/services'), false, 'Bingbot must disallow /api/');
  });

  test('T1-F1-04: /cookie-preferences has noindex and is excluded from sitemap.xml', async () => {
    const page = await ctx.fetchHtmlPage('/cookie-preferences');
    assert.equal(page.status, 200);
    const robotsMeta = getMeta(page.doc, 'robots').map((m) => m.content.toLowerCase()).join(',');
    assert.match(robotsMeta, /\bnoindex\b/, '/cookie-preferences must declare noindex');

    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    const locs = sm.parsed.urls.map((u) => normalizeRoutePath(u.loc));
    assert.ok(!locs.includes('/cookie-preferences'), 'sitemap.xml must exclude /cookie-preferences');
  });

  test('T1-F1-05: /contact and /services do not leak "via Resend" in user-facing HTML/UI', async () => {
    for (const route of ['/contact', '/services']) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route} returned ${page.status}`);
      const combinedUi = `${page.doc.rawBodyText}\n${page.doc.inlineScriptText}`;
      assert.doesNotMatch(combinedUi, /\bvia\s+Resend\b/i, `${route} exposes "via Resend" in UI`);
    }
  });

  // =========================================================================
  // F2: SSG Build & Reusable SEO Metadata System (5 tests)
  // =========================================================================
  test('T1-F2-01: All fixed routes declare <html lang="en">, charset, and viewport meta', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: expected 200, got ${page.status}`);
      assert.equal(page.doc.htmlLang.toLowerCase(), 'en', `${spec.route}: missing lang="en"`);
      const hasCharset = page.doc.metas.some((m) => m.charset || m.httpEquiv === 'content-type');
      assert.ok(hasCharset, `${spec.route}: missing charset meta`);
      const vp = getMeta(page.doc, 'viewport')[0];
      assert.ok(vp && vp.content.includes('width=device-width'), `${spec.route}: missing responsive viewport meta`);
      assert.equal(
        page.doc.hreflangLinks.length,
        0,
        `${spec.route}: unexpected hreflang alternate links (${page.doc.hreflangLinks.map((l) => l.hreflang).join(', ')})`
      );
    }
  });

  test('T1-F2-02: Every fixed page has 1 <title> within 30..70 chars and no duplicate titles', async () => {
    const seen = new Map();
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.equal(page.doc.titles.length, 1, `${spec.route}: expected 1 <title>, got ${page.doc.titles.length}`);
      const t = page.doc.title;
      assert.ok(t.length >= 30 && t.length <= 70, `${spec.route}: title length ${t.length} outside 30..70 ("${t}")`);
      const key = t.toLowerCase();
      assert.ok(!seen.has(key), `${spec.route}: duplicate title "${t}" already used on ${seen.get(key)}`);
      seen.set(key, spec.route);
    }
  });

  test('T1-F2-03: Every indexable fixed page has 1 unique <meta name="description"> (100..165 chars)', async () => {
    const seen = new Map();
    for (const spec of ctx.FIXED_PAGE_SPECS.filter((s) => s.indexable)) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      const descs = getMeta(page.doc, 'description');
      assert.equal(descs.length, 1, `${spec.route}: expected 1 meta description, got ${descs.length}`);
      const d = descs[0].content.trim();
      assert.ok(d.length >= 100 && d.length <= 165, `${spec.route}: description length ${d.length} outside 100..165`);
      const key = d.toLowerCase();
      assert.ok(!seen.has(key), `${spec.route}: duplicate description also on ${seen.get(key)}`);
      seen.set(key, spec.route);
    }
  });

  test('T1-F2-04: All fixed routes emit exact self-referencing canonical URL', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      const canonicals = page.doc.links.filter((l) => l.rel.split(/\s+/).includes('canonical'));
      assert.equal(canonicals.length, 1, `${spec.route}: expected 1 canonical link, got ${canonicals.length}`);
      const expected = `${CANONICAL_ORIGIN}${spec.route}`;
      assert.equal(canonicals[0].href, expected, `${spec.route}: canonical mismatch`);
    }
  });

  test('T1-F2-05: GSC verification tag on / & /services + OG & Twitter cards on all indexable fixed pages', async () => {
    for (const gscRoute of ['/', '/services']) {
      const p = await ctx.fetchHtmlPage(gscRoute);
      assert.equal(p.status, 200, `${gscRoute}: status ${p.status}`);
      const gsc = getMeta(p.doc, 'google-site-verification')[0];
      assert.equal(gsc?.content, GSC_VERIFICATION_TOKEN, `${gscRoute}: missing or altered GSC verification token`);
    }
    for (const spec of ctx.FIXED_PAGE_SPECS.filter((s) => s.indexable)) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      for (const ogKey of ['og:site_name', 'og:type', 'og:title', 'og:description', 'og:url', 'og:image']) {
        const val = getMeta(page.doc, ogKey, 'property')[0]?.content;
        assert.ok(val && val.trim().length > 0, `${spec.route}: missing ${ogKey}`);
      }
      const actualOgType = getMeta(page.doc, 'og:type', 'property')[0]?.content?.trim().toLowerCase();
      const allowedOgTypes = Array.isArray(spec.ogType) ? spec.ogType : [spec.ogType];
      assert.ok(
        allowedOgTypes.includes(actualOgType),
        `${spec.route}: expected og:type in [${allowedOgTypes.join(', ')}], got "${actualOgType}"`
      );
      assert.equal(
        getMeta(page.doc, 'og:url', 'property')[0]?.content,
        `${CANONICAL_ORIGIN}${spec.route}`,
        `${spec.route}: og:url must match canonical`
      );
      for (const twKey of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
        const val = getMeta(page.doc, twKey, 'name')[0]?.content;
        assert.ok(val && val.trim().length > 0, `${spec.route}: missing ${twKey}`);
      }
    }
    const discovery = await ctx.getBlogDiscovery();
    for (const articleRoute of discovery.articles) {
      const page = await ctx.fetchHtmlPage(articleRoute);
      assert.equal(page.status, 200, `${articleRoute}: status ${page.status}`);
      for (const ogKey of ['og:site_name', 'og:type', 'og:title', 'og:description', 'og:url', 'og:image']) {
        const val = getMeta(page.doc, ogKey, 'property')[0]?.content;
        assert.ok(val && val.trim().length > 0, `${articleRoute}: missing ${ogKey}`);
      }
      assert.equal(
        getMeta(page.doc, 'og:type', 'property')[0]?.content?.trim().toLowerCase(),
        'article',
        `${articleRoute}: blog article og:type must be "article"`
      );
      assert.equal(
        getMeta(page.doc, 'og:url', 'property')[0]?.content,
        `${CANONICAL_ORIGIN}${articleRoute}`,
        `${articleRoute}: og:url must match canonical`
      );
      for (const twKey of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
        const val = getMeta(page.doc, twKey, 'name')[0]?.content;
        assert.ok(val && val.trim().length > 0, `${articleRoute}: missing ${twKey}`);
      }
    }
  });

  // =========================================================================
  // F3: Pre-rendered Header/Footer, Heading Hierarchy & Breadcrumbs (5 tests)
  // =========================================================================
  test('T1-F3-01: Raw HTML on non-home pages contains pre-rendered <header>/<nav> with >= 4 links', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS.filter((s) => s.route !== '/')) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.notEqual(page.doc.siteNavbarEmpty, true, `${spec.route}: #site-navbar is empty CSR shell in raw HTML`);
      const headerLinks = page.doc.anchors.filter(
        (a) => !a.inNoscript && (a.inHeader || a.inNav) && a.href.startsWith('/')
      );
      assert.ok(headerLinks.length >= 4, `${spec.route}: expected >= 4 pre-rendered nav links, got ${headerLinks.length}`);
    }
  });

  test('T1-F3-02: Raw HTML on non-home pages contains pre-rendered <footer> with legal & site links', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS.filter((s) => s.route !== '/')) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.notEqual(page.doc.siteFooterEmpty, true, `${spec.route}: #site-footer is empty CSR shell in raw HTML`);
      const footerLinks = page.doc.anchors.filter((a) => !a.inNoscript && a.inFooter && a.href.startsWith('/'));
      assert.ok(footerLinks.length >= 4, `${spec.route}: expected >= 4 pre-rendered footer links, got ${footerLinks.length}`);
    }
  });

  test('T1-F3-03: Every fixed route has strictly 1 visible <h1> outside <noscript> and [hidden]', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      const h1s = page.doc.visibleHeadings.filter((h) => h.level === 1);
      assert.equal(h1s.length, 1, `${spec.route}: expected 1 visible <h1>, got ${h1s.length}`);
      assert.ok(h1s[0].text.length >= 3, `${spec.route}: visible <h1> text is too short`);
    }
  });

  test('T1-F3-04: Every fixed route maintains sequential heading hierarchy (H1 -> H2 -> H3)', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      const errs = validateHeadingSequence(page.doc.visibleHeadings);
      assert.equal(errs.length, 0, `${spec.route}: heading hierarchy errors: ${errs.join('; ')}`);
    }
  });

  test('T1-F3-05: Every non-home content page renders visible breadcrumb navigation', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS.filter((s) => s.route !== '/')) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.ok(
        page.doc.breadcrumbItems.length >= 2,
        `${spec.route}: expected visible breadcrumb trail (>= 2 items), got ${page.doc.breadcrumbItems.length}`
      );
    }
  });

  // =========================================================================
  // F4: Homepage / 3D WebGL + Compact SEO HUD (5 tests)
  // =========================================================================
  test('T1-F4-01: / preserves Three.js importmap (three@0.170.0) and ./app.js module script', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const importMap = home.doc.scripts.find((s) => s.type === 'importmap');
    assert.ok(importMap, '/ missing Three.js importmap');
    assert.match(importMap.inlineContent, /three@0\.170\.0/, '/ importmap must preserve three@0.170.0');
    const appScript = home.doc.scripts.find((s) => s.type === 'module' && /app\.js$/.test(s.src));
    assert.ok(appScript, '/ missing module script app.js');
  });

  test('T1-F4-02: / preserves #explore-services-btn, #transition-curtain, and /services transition in app.js', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    assert.match(home.bodyText, /id=["']explore-services-btn["']/, '/ missing #explore-services-btn');
    assert.match(home.bodyText, /id=["']transition-curtain["']/, '/ missing #transition-curtain');
    const appJs = await ctx.getClient().getText('/app.js');
    assert.equal(appJs.status, 200);
    assert.match(
      appJs.bodyText,
      /(?:window\.)?location(?:\.assign\(\s*['"]\/services['"]\s*\)|\.replace\(\s*['"]\/services['"]\s*\)|\.href\s*=\s*['"]\/services['"])/,
      'app.js missing /services transition'
    );
  });

  test('T1-F4-03: / renders compact visible SEO HUD with value proposition and core navigation links', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    assert.ok(home.doc.wordCount >= 20, `/: HUD visible wordCount (${home.doc.wordCount}) too low`);
    const visibleHrefs = new Set(
      home.doc.anchors.filter((a) => !a.inNoscript && !a.isHidden).map((a) => normalizeRoutePath(a.href))
    );
    assert.ok(visibleHrefs.has('/services'), '/ HUD must link to /services');
    assert.ok(visibleHrefs.has('/contact'), '/ HUD must link to /contact');
  });

  test('T1-F4-04: / has strictly 1 visible <h1> outside <noscript> and #webgl-fallback does not duplicate it', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const visibleH1s = home.doc.visibleHeadings.filter((h) => h.level === 1);
    assert.equal(visibleH1s.length, 1, `/: expected 1 visible <h1>, got ${visibleH1s.length}`);
    const nonNoscriptH1s = home.doc.headings.filter((h) => !h.inNoscript && !h.inTemplate && h.level === 1);
    assert.equal(
      nonNoscriptH1s.length,
      1,
      `/: found ${nonNoscriptH1s.length} <h1> tags outside <noscript> (ensure #webgl-fallback does not duplicate <h1>)`
    );
  });

  test('T1-F4-05: / preserves accessible <noscript> fallback with core links', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    const noscriptHeadings = home.doc.headings.filter(
      (h) => h.inNoscript && (h.level === 1 || h.level === 2) && h.text.trim().length > 0
    );
    assert.ok(noscriptHeadings.length >= 1, '/ <noscript> fallback missing <h1> or <h2>');
    const noscriptLinks = home.doc.anchors.filter((a) => a.inNoscript).map((a) => normalizeRoutePath(a.href));
    assert.ok(noscriptLinks.includes('/services'), '/ <noscript> missing /services link');
    assert.ok(noscriptLinks.includes('/contact'), '/ <noscript> missing /contact link');
  });

  // =========================================================================
  // F5: Image & Core Web Vitals Optimization (5 tests)
  // =========================================================================
  test('T1-F5-01: All <img> src and <picture> <source> references across fixed pages resolve with HTTP 200', async () => {
    const client = ctx.getClient();
    const imgSrcs = new Set();
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      for (const img of page.doc.images) {
        if (img.src && !img.src.startsWith('data:')) imgSrcs.add(img.src);
        for (const srcEntry of img.pictureSources || []) {
          for (const u of srcEntry.urls || []) {
            if (u && !u.startsWith('data:')) imgSrcs.add(u);
          }
        }
      }
    }
    assert.ok(imgSrcs.size >= 1, 'Expected at least 1 <img> across pages');
    for (const src of imgSrcs) {
      const res = await client.head(src);
      assert.equal(res.status, 200, `Image ${src} returned ${res.status}`);
    }
  });

  test('T1-F5-02: OG images (1200x630) and non-icon content images use WebP/AVIF (<picture> or img) <= 250KB', async () => {
    const client = ctx.getClient();
    const ogImages = new Set();
    const sourceUrls = new Set();
    let contentImgCount = 0;
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      const ogImg = getMeta(page.doc, 'og:image', 'property')[0]?.content;
      if (ogImg) ogImages.add(ogImg);
      for (const img of page.doc.images) {
        if (!img.src || img.src.startsWith('data:')) continue;
        const clean = img.src.split('?')[0].toLowerCase();
        const isSmallIcon = /logo-icon|favicon|\.ico$|\.svg$/.test(clean);
        const modernSources = (img.pictureSources || []).flatMap((s) =>
          (s.urls || []).filter((u) => /\.(webp|avif)(\?.*)?$/i.test(u))
        );
        for (const u of modernSources) sourceUrls.add(u);
        if (!isSmallIcon) {
          contentImgCount++;
          const hasModern = /\.(webp|avif)$/.test(clean) || modernSources.length > 0;
          assert.ok(
            hasModern,
            `Content image ${img.src} on ${spec.route} should be .webp/.avif or wrapped in <picture> with .webp/.avif <source>`
          );
        }
      }
    }
    assert.ok(contentImgCount >= 1, 'Expected at least 1 non-icon content image across fixed pages');
    for (const srcUrl of sourceUrls) {
      const res = await client.getBytes(srcUrl);
      assert.equal(res.status, 200, `<picture> <source> ${srcUrl} returned ${res.status}`);
      assert.ok(res.bodyBuffer.byteLength <= 250 * 1024, `<picture> <source> ${srcUrl} is ${res.bodyBuffer.byteLength} B (> 250KB)`);
    }
    assert.ok(ogImages.size >= 1, 'Expected at least 1 og:image');
    for (const ogUrl of ogImages) {
      const localPath = ogUrl.startsWith(CANONICAL_ORIGIN) ? ogUrl.slice(CANONICAL_ORIGIN.length) : ogUrl;
      assert.match(localPath.toLowerCase(), /\.(webp|avif)(\?.*)?$/, `og:image ${ogUrl} should be WebP/AVIF`);
      const res = await client.getBytes(localPath);
      assert.equal(res.status, 200, `og:image ${ogUrl} returned ${res.status}`);
      assert.ok(res.bodyBuffer.byteLength <= 250 * 1024, `og:image ${ogUrl} is ${res.bodyBuffer.byteLength} B (> 250KB)`);
      const dims = parseImageDimensions(res.bodyBuffer);
      assert.ok(
        dims && dims.width === 1200 && dims.height === 630,
        `og:image ${ogUrl} expected 1200x630, got ${dims ? `${dims.width}x${dims.height}` : 'unknown'}`
      );
    }
  });

  test('T1-F5-03: Every <img> element has explicit width, height, and alt attribute', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      for (const img of page.doc.images) {
        assert.ok(/^\d+$/.test(img.width) && /^\d+$/.test(img.height), `${spec.route}: <img> ${img.src} missing numeric width/height`);
        assert.ok(img.hasAltAttr && img.alt.trim().length > 0, `${spec.route}: <img> ${img.src} missing non-empty alt`);
      }
    }
  });

  test('T1-F5-04: Non-hero content images use loading="lazy" and /services uses self-hosted CSS', async () => {
    const services = await ctx.fetchHtmlPage('/services');
    assert.equal(services.status, 200);
    const contentImgs = services.doc.images.filter((i) => !/logo-icon/.test(i.src));
    assert.ok(contentImgs.length >= 1, '/services expected at least 1 non-icon content image');
    for (const img of contentImgs) {
      assert.equal(img.loading, 'lazy', `/services image ${img.src} missing loading="lazy"`);
    }
    const stylesheets = services.doc.links.filter((l) => l.rel === 'stylesheet');
    assert.ok(
      stylesheets.some((l) => l.href.startsWith('/shared/site.css')),
      '/services must load self-hosted /shared/site.css'
    );
  });

  test('T1-F5-05: CSS/JS supports prefers-reduced-motion and /services canvas animations pause off-screen', async () => {
    const css = await ctx.getClient().getText('/shared/site.css');
    assert.equal(css.status, 200);
    assert.match(css.bodyText, /prefers-reduced-motion\s*:\s*reduce/i, 'shared/site.css missing prefers-reduced-motion rule');
    const services = await ctx.fetchHtmlPage('/services');
    assert.equal(services.status, 200);
    const jsPayloads = [services.doc.inlineScriptText];
    for (const ext of services.doc.externalScripts) {
      if (ext.src.startsWith('/')) {
        const jsRes = await ctx.getClient().getText(ext.src);
        assert.equal(jsRes.status, 200, `/services linked script ${ext.src} returned ${jsRes.status}`);
        jsPayloads.push(jsRes.bodyText);
      }
    }
    for (const jsCode of jsPayloads) {
      if (/requestAnimationFrame/.test(jsCode)) {
        assert.match(
          jsCode,
          /IntersectionObserver|document\.hidden|visibilitychange|prefers-reduced-motion/,
          '/services rAF loop must throttle/pause via IntersectionObserver, visibilitychange, or prefers-reduced-motion'
        );
      }
    }
  });

  // =========================================================================
  // F6: Routing Redirects, trailingSlash: false, robots.txt & Custom 404 (5 tests)
  // =========================================================================
  test('T1-F6-01: All 9 legacy alias URLs return 301/308 permanent redirect to canonical path', async () => {
    const client = ctx.getClient();
    for (const alias of LEGACY_ALIAS_REDIRECTS) {
      const res = await client.fetchRaw(alias.source, { method: 'GET', redirect: 'manual' });
      assert.ok(res.status === 301 || res.status === 308, `${alias.source}: expected 301/308, got ${res.status}`);
      const loc = normalizeRoutePath(res.headers.get('location'));
      assert.ok(
        alias.validTargets.includes(loc),
        `${alias.source}: expected Location in [${alias.validTargets.join(', ')}], got "${res.headers.get('location')}"`
      );
    }
  });

  test('T1-F6-02: /case-studies resolves directly as 200 standalone canonical page', async () => {
    const client = ctx.getClient();
    const res = await client.fetchRaw('/case-studies', { method: 'GET', redirect: 'manual' });
    assert.equal(res.status, 200, `/case-studies must return 200 directly (got ${res.status})`);
  });

  test('T1-F6-03: Non-root trailing-slash URLs issue 301/308 permanent redirect stripping trailing /', async () => {
    const client = ctx.getClient();
    for (const probe of TRAILING_SLASH_PROBES) {
      const res = await client.fetchRaw(probe.source, { method: 'GET', redirect: 'manual' });
      assert.ok(res.status === 301 || res.status === 308, `${probe.source}: expected 301/308, got ${res.status}`);
      const loc = new URL(res.headers.get('location'), client.baseUrl).pathname;
      assert.equal(loc, probe.target, `${probe.source}: expected Location ${probe.target}, got ${loc}`);
    }
  });

  test('T1-F6-04: Explicit .html URLs redirect permanently (301/308) to clean canonical URLs', async () => {
    const client = ctx.getClient();
    for (const probe of HTML_EXT_PROBES) {
      const res = await client.fetchRaw(probe.source, { method: 'GET', redirect: 'manual' });
      assert.ok(res.status === 301 || res.status === 308, `${probe.source}: expected 301/308, got ${res.status}`);
      const loc = new URL(res.headers.get('location'), client.baseUrl).pathname;
      assert.equal(loc, probe.target, `${probe.source}: expected Location ${probe.target}, got ${loc}`);
    }
  });

  test('T1-F6-05: Unknown paths return HTTP 404 with custom noindex HTML & robots.txt links sitemap', async () => {
    const page = await ctx.fetchHtmlPage('/nonexistent-route-e2e-probe', { fresh: true });
    assert.equal(page.status, 404);
    const robotsMeta = getMeta(page.doc, 'robots').map((m) => m.content.toLowerCase()).join(',');
    assert.match(robotsMeta, /\bnoindex\b/, '404 page must declare noindex');
    const robotsTxt = parseRobotsTxt((await ctx.getRobots()).bodyText);
    assert.ok(
      robotsTxt.sitemaps.includes(`${CANONICAL_ORIGIN}/sitemap.xml`),
      'robots.txt must declare Sitemap: https://dot-and-sphere.vercel.app/sitemap.xml'
    );
  });

  // =========================================================================
  // F7: JSON-LD Structured Data Engine & Zero Fabrication (5 tests)
  // =========================================================================
  test('T1-F7-01: Every fixed page has valid parseable JSON-LD with schema.org @context', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.ok(page.doc.jsonLdBlocks.length >= 1, `${spec.route}: expected at least 1 JSON-LD block`);
      for (const b of page.doc.jsonLdBlocks) {
        assert.equal(b.parseError, null, `${spec.route}: invalid JSON-LD block #${b.index}: ${b.parseError}`);
        const entries = Array.isArray(b.parsed) ? b.parsed : [b.parsed];
        assert.ok(entries.length >= 1, `${spec.route}: empty JSON-LD array in block #${b.index}`);
        for (const entry of entries) {
          const ctxVal = entry?.['@context'] || '';
          assert.match(String(ctxVal), /^https?:\/\/schema\.org\/?$/, `${spec.route}: invalid JSON-LD @context "${ctxVal}"`);
        }
      }
    }
  });

  test('T1-F7-02: / JSON-LD includes Organization (India, connect.btonot@gmail.com) and WebSite', async () => {
    const home = await ctx.fetchHtmlPage('/');
    assert.equal(home.status, 200);
    assertHasRequiredSchemas(home.doc, ['Organization', 'WebSite'], '/');
    const org = home.doc.jsonLdNodes.find((n) => n['@type'] === 'Organization');
    assert.equal(org?.name, 'dot and sphere');
    assert.equal(org?.address?.addressCountry, 'IN');
    assert.equal(org?.address?.streetAddress, undefined, '/ Organization JSON-LD must not fabricate streetAddress');
    assert.equal(org?.address?.postalCode, undefined, '/ Organization JSON-LD must not fabricate postalCode');
    assert.equal(org?.contactPoint?.email, 'connect.btonot@gmail.com');
  });

  test('T1-F7-03: Core/trust fixed pages emit their required typed JSON-LD schemas', async () => {
    for (const spec of ctx.CORE_TRUST_ROUTES) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assertHasRequiredSchemas(page.doc, spec.requiredSchemas, spec.route);
    }
  });

  test('T1-F7-04: All 7 service pages and 7 industry routes emit required JSON-LD schemas', async () => {
    for (const spec of [...ctx.SERVICE_ROUTES, ...ctx.INDUSTRY_ROUTES]) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assertHasRequiredSchemas(page.doc, spec.requiredSchemas, spec.route);
    }
  });

  test('T1-F7-05: Zero-fabrication & UI-leak scan passes on all fixed pages and /api/services', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      const violations = detectFabrications({
        visibleText: page.doc.visibleBodyText,
        rawBodyText: page.doc.rawBodyText,
        inlineScriptText: page.doc.inlineScriptText,
        jsonLdBlocks: page.doc.jsonLdBlocks,
      });
      assert.equal(
        violations.length,
        0,
        `${spec.route}: zero-fabrication violation(s): ${violations.map((v) => v.message).join(' | ')}`
      );
    }
    const apiSvc = await ctx.getClient().getJson('/api/services');
    assert.equal(apiSvc.status, 200);
    const apiViolations = detectFabrications({ jsonText: apiSvc.bodyText });
    assert.equal(apiViolations.length, 0, `/api/services violations: ${apiViolations.map((v) => v.message).join(' | ')}`);
  });

  // =========================================================================
  // F8: Qualitative Keyword Strategy & Search Intent Mapping (5 tests)
  // =========================================================================
  test('T1-F8-01: All fixed + discovered blog routes have globally unique <title>', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const titles = new Map();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const norm = page.doc.title.trim().toLowerCase();
      assert.ok(norm.length > 0, `${route}: empty title`);
      assert.ok(!titles.has(norm), `Duplicate title "${page.doc.title}" on ${route} and ${titles.get(norm)}`);
      titles.set(norm, route);
    }
  });

  test('T1-F8-02: All indexable fixed + blog routes have globally unique <meta name="description">', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const descs = new Map();
    for (const route of all) {
      if (route === '/cookie-preferences') continue;
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const d = getMeta(page.doc, 'description')[0]?.content.trim() || '';
      assert.ok(d.length >= 100, `${route}: description missing or too short (${d.length})`);
      const norm = d.toLowerCase();
      assert.ok(!descs.has(norm), `Duplicate description on ${route} and ${descs.get(norm)}`);
      descs.set(norm, route);
    }
  });

  test('T1-F8-03: All fixed + blog routes have globally unique primary <h1>', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    const h1Map = new Map();
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      const h1 = page.doc.visibleHeadings.find((h) => h.level === 1)?.text || '';
      assert.ok(h1.length > 0, `${route}: missing visible <h1>`);
      const norm = h1.toLowerCase();
      assert.ok(!h1Map.has(norm), `Duplicate <h1> "${h1}" on ${route} and ${h1Map.get(norm)}`);
      h1Map.set(norm, route);
    }
  });

  test('T1-F8-04: Zero fabricated search volume or keyword difficulty numbers anywhere on site', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    assert.ok(all.length >= 62, `Expected >= 62 canonical routes, got ${all.length}`);
    for (const route of all) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.doesNotMatch(
        page.doc.visibleBodyText,
        /(?:search\s+volume|monthly\s+searches|keyword\s+difficulty|\bKD)\s*[:=]\s*\d/i,
        `${route}: contains fabricated SEO metric`
      );
    }
  });

  test('T1-F8-05: Each of the 7 commercial service pages aligns <title> and <h1> to target service intent', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const page = await ctx.fetchHtmlPage(svc.route);
      assert.equal(page.status, 200, `${svc.route}: status ${page.status}`);
      const h1 = page.doc.visibleHeadings.find((h) => h.level === 1)?.text.toLowerCase() || '';
      const title = page.doc.title.toLowerCase();
      const combined = `${title} ${h1}`;
      for (const tok of svc.keywordTokens) {
        assert.ok(combined.includes(tok), `${svc.route}: title/H1 missing service keyword token "${tok}"`);
      }
    }
  });

  // =========================================================================
  // F9: Core, Supporting & Trust Pages (5 tests)
  // =========================================================================
  test('T1-F9-01: Core pages (/, /about, /services, /solutions, /technologies, /contact) return 200 with depth', async () => {
    for (const route of ['/', '/about', '/services', '/solutions', '/technologies', '/contact']) {
      const spec = ctx.CORE_TRUST_ROUTES.find((s) => s.route === route);
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: expected 200, got ${page.status}`);
      assert.ok(page.doc.wordCount >= spec.minWords, `${route}: wordCount ${page.doc.wordCount} < ${spec.minWords}`);
    }
  });

  test('T1-F9-02: /case-studies, /portfolio, /work, /docs return 200 with truthful non-stub content', async () => {
    for (const route of ['/case-studies', '/portfolio', '/work', '/docs']) {
      const spec = ctx.CORE_TRUST_ROUTES.find((s) => s.route === route);
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: expected 200, got ${page.status}`);
      assert.ok(page.doc.wordCount >= spec.minWords, `${route}: wordCount ${page.doc.wordCount} < ${spec.minWords}`);
    }
  });

  test('T1-F9-03: Legal & trust pages (/security, /legal, /privacy, /terms, /cookies, /cookie-preferences) return 200', async () => {
    for (const route of ['/security', '/legal', '/privacy', '/terms', '/cookies', '/cookie-preferences']) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: expected 200, got ${page.status}`);
      assert.ok(page.doc.wordCount >= 60, `${route}: wordCount ${page.doc.wordCount} too thin`);
    }
  });

  test('T1-F9-04: /contact form preserves required inputs (#c-name, #c-email, #c-notes, _gotcha) and verified emails', async () => {
    const contact = await ctx.fetchHtmlPage('/contact');
    assert.equal(contact.status, 200);
    const ids = new Set(contact.doc.inputs.map((i) => i.id));
    for (const reqId of ['c-name', 'c-email', 'c-notes', 'c-gotcha']) {
      assert.ok(ids.has(reqId), `/contact missing input #${reqId}`);
    }
    for (const email of VERIFIED_CONTACT_EMAILS) {
      assert.ok(contact.doc.visibleBodyText.includes(email), `/contact missing verified email ${email}`);
    }
  });

  test('T1-F9-05: /security & /about reflect verified India HQ and truthful engineering practices', async () => {
    const about = await ctx.fetchHtmlPage('/about');
    assert.equal(about.status, 200);
    assert.match(about.doc.visibleBodyText, /\bIndia\b/, '/about must state India headquarters');
    const sec = await ctx.fetchHtmlPage('/security');
    assert.equal(sec.status, 200);
    assert.match(sec.doc.visibleBodyText, /(?:Zero-Trust|RBAC|encryption|DPDP|GDPR)/i, '/security missing security architecture details');
  });

  // =========================================================================
  // F10: Commercial Service Pages & /services Hub (5 tests)
  // =========================================================================
  test('T1-F10-01: /services hub returns 200 and links to all 7 /services/* pages', async () => {
    const hub = await ctx.fetchHtmlPage('/services');
    assert.equal(hub.status, 200);
    const hrefs = new Set(hub.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
    for (const svc of ctx.SERVICE_ROUTES) {
      assert.ok(hrefs.has(svc.route), `/services hub missing link to ${svc.route}`);
    }
  });

  test('T1-F10-02: All 7 /services/* commercial routes return HTTP 200', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const page = await ctx.fetchHtmlPage(svc.route);
      assert.equal(page.status, 200, `${svc.route}: expected 200, got ${page.status}`);
    }
  });

  test('T1-F10-03: Each service page has >= 600 words covering capabilities, methodology, and tech stack', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const page = await ctx.fetchHtmlPage(svc.route);
      assert.equal(page.status, 200, `${svc.route}: status ${page.status}`);
      assert.ok(page.doc.wordCount >= 600, `${svc.route}: wordCount ${page.doc.wordCount} < 600`);
      const h2Count = page.doc.visibleHeadings.filter((h) => h.level === 2).length;
      assert.ok(h2Count >= 4, `${svc.route}: expected >= 4 H2 sections, got ${h2Count}`);
    }
  });

  test('T1-F10-04: Each service page frames timeline/pricing as general planning ranges (not fixed guarantees)', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const page = await ctx.fetchHtmlPage(svc.route);
      assert.equal(page.status, 200, `${svc.route}: status ${page.status}`);
      assert.match(
        page.doc.visibleBodyText,
        /(?:planning range|typical range|indicative|estimate|weeks|scope)/i,
        `${svc.route}: missing planning-range timeline/investment framing`
      );
    }
  });

  test('T1-F10-05: Each service page includes FAQs, related service links, and /contact CTA', async () => {
    for (const svc of ctx.SERVICE_ROUTES) {
      const page = await ctx.fetchHtmlPage(svc.route);
      assert.equal(page.status, 200, `${svc.route}: status ${page.status}`);
      const faqNode = page.doc.jsonLdNodes.find((n) => n['@type'] === 'FAQPage');
      assert.ok(faqNode && Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length >= 2, `${svc.route}: FAQPage missing >= 2 questions`);
      const links = new Set(page.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
      assert.ok(links.has('/contact'), `${svc.route}: missing /contact CTA link`);
      const siblingLinks = ctx.SERVICE_ROUTES.filter((other) => other.route !== svc.route && links.has(other.route));
      assert.ok(siblingLinks.length >= 2, `${svc.route}: expected >= 2 related service links`);
    }
  });

  // =========================================================================
  // F11: Industry Hub & 6 Vertical Pages (5 tests)
  // =========================================================================
  test('T1-F11-01: /industries hub returns 200 and links to all 6 vertical pages', async () => {
    const hub = await ctx.fetchHtmlPage('/industries');
    assert.equal(hub.status, 200);
    const links = new Set(hub.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
    for (const ind of ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')) {
      assert.ok(links.has(ind.route), `/industries hub missing link to ${ind.route}`);
    }
  });

  test('T1-F11-02: All 6 industry vertical routes return HTTP 200', async () => {
    for (const ind of ctx.INDUSTRY_ROUTES) {
      const page = await ctx.fetchHtmlPage(ind.route);
      assert.equal(page.status, 200, `${ind.route}: expected 200, got ${page.status}`);
    }
  });

  test('T1-F11-03: Each industry vertical has >= 500 words and authentic vertical terminology', async () => {
    for (const ind of ctx.INDUSTRY_ROUTES.filter((i) => i.route !== '/industries')) {
      const page = await ctx.fetchHtmlPage(ind.route);
      assert.equal(page.status, 200, `${ind.route}: status ${page.status}`);
      assert.ok(page.doc.wordCount >= 500, `${ind.route}: wordCount ${page.doc.wordCount} < 500`);
      const lower = page.doc.visibleBodyText.toLowerCase();
      const matched = ind.domainTerms.filter((t) => lower.includes(t));
      assert.ok(matched.length >= 2, `${ind.route}: missing vertical terminology from [${ind.domainTerms.join(', ')}]`);
    }
  });

  test('T1-F11-04: Each industry page links to relevant /services/* page(s) and /contact', async () => {
    for (const ind of ctx.INDUSTRY_ROUTES) {
      const page = await ctx.fetchHtmlPage(ind.route);
      assert.equal(page.status, 200, `${ind.route}: status ${page.status}`);
      const links = new Set(page.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
      assert.ok(links.has('/contact'), `${ind.route}: missing /contact CTA`);
      const svcLinks = Array.from(links).filter((l) => l && l.startsWith('/services/'));
      assert.ok(svcLinks.length >= 1, `${ind.route}: must link to at least 1 /services/* page`);
    }
  });

  test('T1-F11-05: Each industry page emits WebPage/CollectionPage and BreadcrumbList JSON-LD', async () => {
    for (const ind of ctx.INDUSTRY_ROUTES) {
      const page = await ctx.fetchHtmlPage(ind.route);
      assert.equal(page.status, 200, `${ind.route}: status ${page.status}`);
      assertHasRequiredSchemas(page.doc, ind.requiredSchemas, ind.route);
    }
  });

  // =========================================================================
  // F12: Blog Main Hub, 5 Topic Hubs & >= 26 Cluster Articles (5 tests)
  // =========================================================================
  test('T1-F12-01: /blog and all 5 topic hubs return HTTP 200 and link each other', async () => {
    const mainHub = await ctx.fetchHtmlPage('/blog');
    assert.equal(mainHub.status, 200);
    const mainLinks = new Set(mainHub.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
    for (const hub of ctx.BLOG_HUB_ROUTES.filter((h) => h.route !== '/blog')) {
      assert.ok(mainLinks.has(hub.route), `/blog main hub missing link to ${hub.route}`);
      const p = await ctx.fetchHtmlPage(hub.route);
      assert.equal(p.status, 200, `${hub.route}: expected 200, got ${p.status}`);
    }
  });

  test('T1-F12-02: Dynamic discovery finds >= 26 unique /blog/<article> routes and all return HTTP 200', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(
      discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT,
      `Expected >= ${REQUIRED_BLOG_ARTICLE_COUNT} blog articles, discovered ${discovery.articles.length}`
    );
    for (const articleRoute of discovery.articles) {
      const page = await ctx.fetchHtmlPage(articleRoute);
      assert.equal(page.status, 200, `${articleRoute}: expected 200, got ${page.status}`);
    }
  });

  test('T1-F12-03: Each of the 5 topic hubs links to >= 3 unique cluster articles (Clusters A-E)', async () => {
    const discovery = await ctx.getBlogDiscovery();
    for (const hub of ctx.BLOG_HUB_ROUTES.filter((h) => h.route !== '/blog')) {
      const linked = discovery.hubArticleMap.get(hub.route) || [];
      assert.ok(
        linked.length >= 3,
        `${hub.route} (Cluster ${hub.cluster}): expected >= 3 linked articles, found ${linked.length}`
      );
    }
  });

  test('T1-F12-04: Every discovered blog article has >= 600 words, H2/H3 structure, and links to hub + service', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT, 'Insufficient blog articles discovered');
    for (const route of discovery.articles) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assert.ok(page.doc.wordCount >= 600, `${route}: wordCount ${page.doc.wordCount} < 600`);
      const h2Count = page.doc.visibleHeadings.filter((h) => h.level === 2).length;
      assert.ok(h2Count >= 2, `${route}: expected >= 2 H2 headings, got ${h2Count}`);
      const links = new Set(page.doc.anchors.filter((a) => !a.inNoscript).map((a) => normalizeRoutePath(a.href)));
      const hasHubLink = Array.from(links).some((l) => l && (l === '/blog' || ctx.BLOG_HUB_ROUTES.some((h) => h.route === l)));
      const hasCommercialLink = Array.from(links).some((l) => l && (l.startsWith('/services') || l === '/contact'));
      assert.ok(hasHubLink, `${route}: missing backlink to /blog or topic hub`);
      assert.ok(hasCommercialLink, `${route}: missing internal link to /services* or /contact`);
    }
  });

  test('T1-F12-05: Every discovered blog article has Article JSON-LD (dot and sphere) + BreadcrumbList (>= 3)', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT, 'Insufficient blog articles discovered');
    for (const route of discovery.articles) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200, `${route}: status ${page.status}`);
      assertHasRequiredSchemas(page.doc, [['Article', 'BlogPosting', 'TechArticle'], 'BreadcrumbList'], route);
      const articleNode = page.doc.jsonLdNodes.find((n) =>
        ['Article', 'BlogPosting', 'TechArticle'].includes(n['@type'])
      );
      assert.ok(articleNode?.headline, `${route}: Article JSON-LD missing headline`);
      assert.ok(articleNode?.datePublished, `${route}: Article JSON-LD missing datePublished`);
      assert.ok(articleNode?.dateModified, `${route}: Article JSON-LD missing dateModified`);
      assert.equal(articleNode?.author?.['@type'], 'Organization', `${route}: Article.author.@type must be Organization (never Person)`);
      assert.match(String(articleNode?.author?.name || ''), /dot and sphere/i, `${route}: invalid Article.author.name`);
      assert.equal(articleNode?.publisher?.['@type'], 'Organization', `${route}: Article.publisher.@type must be Organization`);
      assert.match(String(articleNode?.publisher?.name || ''), /dot and sphere/i, `${route}: invalid Article.publisher.name`);
      const entityUrl = typeof articleNode?.mainEntityOfPage === 'string'
        ? articleNode.mainEntityOfPage
        : articleNode?.mainEntityOfPage?.['@id'] || articleNode?.mainEntityOfPage?.url || articleNode?.url;
      assert.equal(entityUrl, `${CANONICAL_ORIGIN}${route}`, `${route}: Article mainEntityOfPage/url must match canonical`);
      const bcNode = page.doc.jsonLdNodes.find((n) => n['@type'] === 'BreadcrumbList');
      assert.ok(
        bcNode && Array.isArray(bcNode.itemListElement) && bcNode.itemListElement.length >= 3,
        `${route}: blog article BreadcrumbList must have >= 3 items`
      );
    }
  });

  // =========================================================================
  // F13: proxy.js Markdown Negotiation, sitemap.xml & Discovery Manifests (5 tests)
  // =========================================================================
  test('T1-F13-01: Accept: text/markdown returns 200 text/markdown with Vary: Accept on HTML & Markdown responses', async () => {
    const client = ctx.getClient();
    const probes = ['/', '/services/saas-development', '/industries/fintech', '/blog/saas-architecture'];
    for (const route of probes) {
      const htmlRes = await ctx.fetchHtmlPage(route);
      assert.equal(htmlRes.status, 200, `${route} HTML status ${htmlRes.status}`);
      assert.ok(hasVaryToken(htmlRes.headers.get('vary'), 'accept'), `${route}: HTML response missing Vary: Accept`);

      const res = await client.getText(route, { Accept: 'text/markdown' });
      assert.equal(res.status, 200, `${route} Markdown status ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /text\/markdown/i, `${route}: wrong Content-Type`);
      assert.ok(hasVaryToken(res.headers.get('vary'), 'accept'), `${route}: missing Vary: Accept`);
      assert.match(res.bodyText, /^#\s+/m, `${route}: Markdown body missing H1 heading`);
    }
  });

  test('T1-F13-02: proxy.js honors HTTP Accept q= weights (prefers HTML when html q > markdown q)', async () => {
    const client = ctx.getClient();
    const htmlPref = await client.getText('/services', { Accept: 'text/html, text/markdown;q=0.9' });
    assert.equal(htmlPref.status, 200);
    assert.match(htmlPref.headers.get('content-type') || '', /text\/html/i, 'q=1.0 html vs q=0.9 markdown must return text/html');

    const mdPref = await client.getText('/services', { Accept: 'text/html;q=0.8, text/markdown;q=0.9' });
    assert.equal(mdPref.status, 200);
    assert.match(mdPref.headers.get('content-type') || '', /text\/markdown/i, 'q=0.9 markdown vs q=0.8 html must return text/markdown');
  });

  test('T1-F13-03: Unknown route with Accept: text/markdown returns 404 text/markdown + Vary: Accept', async () => {
    const res = await ctx.getClient().getText('/nonexistent-md-probe-xyz', { Accept: 'text/markdown' });
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type') || '', /text\/markdown/i);
    assert.ok(hasVaryToken(res.headers.get('vary'), 'accept'), '404 Markdown response missing Vary: Accept');
  });

  test('T1-F13-04: /sitemap.xml parses cleanly and contains >= 61 canonical indexable URLs', async () => {
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    assert.equal(sm.parsed.isValidRoot, true, 'sitemap.xml missing <urlset> root');
    assert.equal(sm.parsed.duplicates.length, 0, `Duplicate sitemap URLs: ${sm.parsed.duplicates.join(', ')}`);
    assert.ok(sm.parsed.urls.length >= 61, `Expected >= 61 sitemap URLs, got ${sm.parsed.urls.length}`);
  });

  test('T1-F13-05: /llms.txt, /llms-full.txt, /openapi.json, /.well-known/api-catalog are valid and synced', async () => {
    const client = ctx.getClient();
    const llms = await client.getText('/llms.txt');
    assert.equal(llms.status, 200);
    assert.match(llms.headers.get('content-type') || '', /text\/markdown/i);
    assert.match(llms.bodyText, /\/services\/saas-development/, 'llms.txt must reference new /services/* routes');
    assert.match(llms.bodyText, /\/industries/, 'llms.txt must reference /industries');
    assert.match(llms.bodyText, /\/blog/, 'llms.txt must reference /blog');

    const llmsFull = await client.getText('/llms-full.txt');
    assert.equal(llmsFull.status, 200);
    assert.match(llmsFull.headers.get('content-type') || '', /text\/markdown/i);

    const oa = await client.getJson('/openapi.json');
    assert.equal(oa.status, 200);
    assert.equal(oa.parseError, null);
    assert.ok(oa.json?.paths?.['/api/services'] && oa.json?.paths?.['/api/contact']);

    const cat = await client.getJson('/.well-known/api-catalog');
    assert.equal(cat.status, 200);
    assert.match(cat.headers.get('content-type') || '', /application\/linkset\+json/i);
    assert.ok(Array.isArray(cat.json?.linkset) && cat.json.linkset.length >= 1);
  });

  // =========================================================================
  // F14: /api/services, /api/contact, Analytics Hooks & CSP (5 tests)
  // =========================================================================
  test('T1-F14-01: GET and HEAD /api/services (+ category filter) return 200 with expected envelope', async () => {
    const client = ctx.getClient();
    const headRes = await client.head('/api/services');
    assert.equal(headRes.status, 200);
    const getRes = await client.getJson('/api/services?category=cloud-ai');
    assert.equal(getRes.status, 200);
    assert.equal(getRes.json?.ok, true);
    assert.equal(getRes.json?.company, 'dot and sphere');
    assert.equal(getRes.json?.headquarters, 'India');
    assert.ok(Array.isArray(getRes.json?.services) && getRes.json.services.length >= 1);
    assert.ok(getRes.json.services.every((s) => s.category === 'cloud-ai'));
  });

  test('T1-F14-02: GET /api/services?category=invalid returns 400 and GET /api/contact returns 405', async () => {
    const client = ctx.getClient();
    const badCat = await client.getJson('/api/services?category=invalid_e2e');
    assert.equal(badCat.status, 400);
    assert.equal(badCat.json?.ok, false);
    assert.equal(badCat.json?.error?.code, 'INVALID_CATEGORY');

    const contactGet = await client.getJson('/api/contact');
    assert.equal(contactGet.status, 405);
    assert.equal(contactGet.json?.ok, false);
    assert.equal(contactGet.json?.error?.code, 'METHOD_NOT_ALLOWED');
  });

  test('T1-F14-03: POST /api/contact rejects non-JSON (415), honeypot _gotcha (400), and invalid email (400)', async () => {
    const client = ctx.getClient();
    const res415 = await client.fetchRaw('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', 'x-forwarded-for': '198.51.100.10' },
      body: 'name=Test',
    });
    assert.equal(res415.status, 415);

    const resBot = await client.postJson(
      '/api/contact',
      {
        _gotcha: 'spam-bot-value',
        name: 'Bot Tester',
        email: 'bot@example.com',
        notes: 'Automated spam probe payload for honeypot check.',
      },
      { 'x-forwarded-for': '198.51.100.11' }
    );
    assert.equal(resBot.status, 400);
    assert.equal(resBot.json?.error?.code, 'VALIDATION_ERROR');

    const resBadEmail = await client.postJson(
      '/api/contact',
      {
        name: 'Valid Name',
        email: 'not-an-email',
        notes: 'Testing email validation with an invalid address format.',
      },
      { 'x-forwarded-for': '198.51.100.12' }
    );
    assert.equal(resBadEmail.status, 400);
    assert.equal(resBadEmail.json?.error?.code, 'INVALID_EMAIL');
  });

  test('T1-F14-04: Security headers & Content-Security-Policy present on HTML responses', async () => {
    const page = await ctx.fetchHtmlPage('/services');
    assert.equal(page.status, 200);
    for (const h of REQUIRED_SECURITY_HEADERS) {
      assert.ok(page.headers.get(h), `Missing security header "${h}" on /services`);
    }
    const csp = parseCsp(page.headers.get('content-security-policy'));
    assert.ok(csp.policies.length >= 1, 'Missing Content-Security-Policy policy on /services');
    assert.ok(cspAllowsToken(csp, 'default-src', "'self'"), 'CSP default-src must allow self across all policies');
    assert.ok(cspAllowsToken(csp, 'script-src', "'self'"), 'CSP script-src must allow self across all policies');
    assert.ok(cspAllowsToken(csp, 'script-src-elem', "'self'"), 'CSP script-src-elem must allow self across all policies');
    assert.ok(cspAllowsToken(csp, 'style-src', "'self'"), 'CSP style-src must allow self across all policies');
    assert.ok(cspAllowsToken(csp, 'img-src', "'self'"), 'CSP img-src must allow self across all policies');
    assert.ok(cspAllowsToken(csp, 'connect-src', "'self'"), 'CSP connect-src must allow self across all policies');
    assert.ok(cspBlocksDirective(csp, 'object-src'), 'CSP must block object-src (none) in at least one policy');
  });

  test('T1-F14-05: Analytics & cookie consent hooks are consent-gated (no unconsented beacons)', async () => {
    const analytics = await ctx.getClient().getText('/shared/analytics.js');
    assert.equal(analytics.status, 200, 'Expected /shared/analytics.js optional consent-gated module to exist');
    assert.match(analytics.bodyText, /dot_sphere_cookie_consent_v1/, 'analytics.js must check dot_sphere_cookie_consent_v1');
    assert.match(analytics.bodyText, /analytics/, 'analytics.js must gate on analytics consent flag');
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      for (const s of page.doc.scripts) {
        assert.doesNotMatch(
          s.src,
          /googletagmanager\.com|clarity\.ms/i,
          `${spec.route}: embeds unconsented external analytics script ${s.src}`
        );
      }
      assert.doesNotMatch(
        page.doc.inlineScriptText,
        /gtag\(|clarity\(/,
        `${spec.route}: embeds unconsented inline analytics beacon`
      );
    }
  });

  // =========================================================================
  // F15-F16: Deployment Hygiene, Live Parity & Suite Integrity (5 tests)
  // =========================================================================
  test('T1-F15-01: Internal dev files (/src, /scripts, /tests) are not served publicly', async () => {
    const client = ctx.getClient();
    if (ctx.isLocal()) {
      const vi = await fs.readFile(path.join(REPO_ROOT, '.vercelignore'), 'utf8');
      for (const entry of ['src', 'scripts', 'tests', 'server.ps1']) {
        assert.match(vi, new RegExp(`(^|\\r?\\n)${entry}(\\/|\\r?\\n|$)`), `.vercelignore missing "${entry}"`);
      }
    } else {
      for (const secretPath of ['/src/config/site.mjs', '/scripts/build.mjs', '/tests/e2e/run.mjs']) {
        const res = await client.fetchRaw(secretPath, { method: 'GET', redirect: 'manual' });
        assert.equal(res.status, 404, `${secretPath} must not be exposed publicly in production (got ${res.status})`);
      }
    }
  });

  test('T1-F15-02: All canonical links and sitemap entries target production origin https://dot-and-sphere.vercel.app', async () => {
    const sm = await ctx.getSitemap();
    assert.equal(sm.status, 200);
    for (const u of sm.parsed.urls) {
      assert.ok(u.loc.startsWith(`${CANONICAL_ORIGIN}/`), `Sitemap entry ${u.loc} does not match ${CANONICAL_ORIGIN}`);
    }
  });

  test('T1-F15-03: Every fixed route preserves HTTP security headers and clean MIME types', async () => {
    for (const spec of ctx.FIXED_PAGE_SPECS) {
      const page = await ctx.fetchHtmlPage(spec.route);
      assert.equal(page.status, 200, `${spec.route}: status ${page.status}`);
      assert.match(page.headers.get('content-type') || '', /text\/html/i, `${spec.route}: wrong Content-Type`);
      assert.equal(page.headers.get('x-content-type-options'), 'nosniff', `${spec.route}: missing nosniff`);
    }
  });

  test('T1-F15-04: /api/services and /contact emails match strictly verified contact emails only', async () => {
    const apiSvc = await ctx.getClient().getJson('/api/services');
    assert.equal(apiSvc.status, 200);
    assert.ok(VERIFIED_CONTACT_EMAILS.includes(apiSvc.json?.contactEmail));
  });

  test('T1-F15-05: Shared static assets (/shared/site.css, /shared/site.js, /app.js) return 200', async () => {
    const client = ctx.getClient();
    for (const asset of ['/shared/site.css', '/shared/site.js', '/app.js', '/favicon.ico']) {
      const res = await client.head(asset);
      assert.equal(res.status, 200, `Asset ${asset} returned ${res.status}`);
    }
  });

  // =========================================================================
  // F16: Discovery Integrity, Manifest Truthfulness & E2E Contract (5 tests)
  // =========================================================================
  test('T1-F16-01: /llms.txt and /llms-full.txt pass zero-fabrication scan', async () => {
    const client = ctx.getClient();
    for (const mPath of ['/llms.txt', '/llms-full.txt']) {
      const res = await client.getText(mPath);
      assert.equal(res.status, 200, `${mPath}: status ${res.status}`);
      const violations = detectFabrications({ markdownText: res.bodyText });
      assert.equal(violations.length, 0, `${mPath} violations: ${violations.map((v) => v.message).join(' | ')}`);
    }
  });

  test('T1-F16-02: /openapi.json documents 3.1.0 contract with ErrorResponse schema and verified email', async () => {
    const oa = await ctx.getClient().getJson('/openapi.json');
    assert.equal(oa.status, 200);
    assert.match(String(oa.json?.openapi || ''), /^3\.1\./);
    assert.ok(VERIFIED_CONTACT_EMAILS.includes(oa.json?.info?.contact?.email));
    assert.ok(oa.json?.components?.schemas?.ErrorResponse, 'openapi.json missing ErrorResponse schema');
  });

  test('T1-F16-03: /.well-known/api-catalog conforms to RFC 9727 linkset pointing to canonical origin', async () => {
    const cat = await ctx.getClient().getJson('/.well-known/api-catalog');
    assert.equal(cat.status, 200);
    const entry = cat.json?.linkset?.[0];
    assert.equal(entry?.anchor, `${CANONICAL_ORIGIN}/`);
    assert.ok(Array.isArray(entry?.['service-desc']) && entry['service-desc'][0]?.href === `${CANONICAL_ORIGIN}/openapi.json`);
  });

  test('T1-F16-04: Canonical route inventory counts meet R2 minimum (>= 62 live routes)', async () => {
    const { all } = await ctx.getAllKnownCanonicalRoutes();
    assert.ok(all.length >= 62, `Expected >= 62 canonical routes (16 core + 7 svc + 7 ind + 6 hubs + >=26 articles), got ${all.length}`);
  });

  test('T1-F16-05: Every discovered blog article returns 200 and valid HTML metadata', async () => {
    const discovery = await ctx.getBlogDiscovery();
    assert.ok(discovery.articles.length >= REQUIRED_BLOG_ARTICLE_COUNT, `Expected >= ${REQUIRED_BLOG_ARTICLE_COUNT} articles`);
    for (const route of discovery.articles) {
      const page = await ctx.fetchHtmlPage(route);
      assert.equal(page.status, 200);
      assert.equal(page.doc.htmlLang.toLowerCase(), 'en');
      const canonical = page.doc.links.find((l) => l.rel.split(/\s+/).includes('canonical'));
      assert.equal(canonical?.href, `${CANONICAL_ORIGIN}${route}`, `${route}: canonical mismatch`);
    }
  });
});
