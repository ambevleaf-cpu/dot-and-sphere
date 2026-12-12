/**
 * Adversarial & Synthetic Fixture Self-Test Suite for the E2E Harness.
 * Proves all parsers, spec helpers, and local-server emulator assertions
 * pass valid inputs and catch injected SEO/JSON-LD/HTTP/security defects.
 *
 * Run via:
 *   node tests/e2e/run.mjs --self-test
 *   node --test tests/e2e/self-test.mjs
 */

import { describe, test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import {
  evaluateSuiteResults,
  evaluateTestResult,
  parseNodeTestSummary,
} from './run.mjs';

import {
  collectJsonLdTypes,
  cspAllowsToken,
  cspBlocksDirective,
  detectFabrications,
  getEffectiveCspDirective,
  hasVaryToken,
  nodeHasType,
  parseCsp,
  parseHtmlDocument,
  parseImageDimensions,
  parseRobotsTxt,
  parseSitemapXml,
  validateHeadingSequence,
  wantsMarkdownSpec,
} from './lib/parsers.mjs';
import {
  CANONICAL_ORIGIN,
  discoverBlogArticles,
  extractInternalHrefPath,
  isBlogArticlePath,
  normalizeRoutePath,
} from './lib/spec.mjs';
import { createHttpClient } from './lib/http-client.mjs';
import { compileVercelPattern, startLocalServer } from './lib/local-server.mjs';
import { createSuiteContext } from './lib/runtime.mjs';

const tempDirsToClean = [];

async function makeTempDir(prefix = 'dot-saas-e2e-selftest-') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirsToClean.push(dir);
  return dir;
}

after(async () => {
  while (tempDirsToClean.length > 0) {
    const dir = tempDirsToClean.pop();
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});

describe('Self-Test — E2E Harness & Assertion Verification', () => {
  // =========================================================================
  // 1. HTML Parser, Headings, Breadcrumbs, <picture>, Metadata & Image Dims
  // =========================================================================
  test('ST-01: Valid HTML fixture parses entities, inline SVG title, mainCount/mainBodyText, and <picture> sources', () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SaaS &amp; Custom Software &mdash; dot and sphere &#39;Studio&rsquo; &middot; India</title>
  <meta name="description" content="Multi-tenant cloud SaaS &amp; applied AI engineering from India for global product teams." />
  <link rel="canonical" href="https://dot-and-sphere.vercel.app/services" />
</head>
<body>
  <div id="site-navbar"><header><nav><a href="/services">Services</a> NavBoilerplate</nav></header></div>
  <main>
    <svg viewBox="0 0 24 24"><title>Brand Icon</title></svg>
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Services</span>
    </nav>
    <h1>SaaS Engineering Services</h1>
    <h2>Cloud Architecture</h2>
    <h3>Multi-Tenant Isolation</h3>
    <picture>
      <source srcset="/images/cloud.avif 1x, /images/cloud@2x.avif 2x" type="image/avif" />
      <source srcset="/images/cloud.webp" type="image/webp" />
      <img src="/images/cloud.jpg" width="800" height="598" loading="lazy" alt="Cloud SaaS diagram" />
    </picture>
  </main>
  <div id="site-footer"><footer><a href="/privacy">Privacy</a> FooterBoilerplate</footer></div>
</body>
</html>`;

    const doc = parseHtmlDocument(html);
    assert.equal(doc.htmlLang, 'en');
    assert.equal(doc.titles.length, 1);
    assert.equal(doc.title, "SaaS & Custom Software — dot and sphere 'Studio’ · India");
    const desc = doc.metas.find((m) => m.name === 'description')?.content;
    assert.equal(desc, 'Multi-tenant cloud SaaS & applied AI engineering from India for global product teams.');
    assert.equal(doc.siteNavbarEmpty, false);
    assert.equal(doc.siteFooterEmpty, false);
    assert.equal(doc.hasMain, true);
    assert.equal(doc.mainCount, 1);
    assert.ok(!doc.mainBodyText.includes('NavBoilerplate'));
    assert.ok(!doc.mainBodyText.includes('FooterBoilerplate'));
    assert.ok(doc.mainBodyText.includes('Multi-Tenant Isolation'));
    assert.equal(doc.visibleHeadings.length, 3);
    assert.equal(validateHeadingSequence(doc.visibleHeadings).length, 0);
    assert.equal(doc.hreflangLinks.length, 0);
    assert.equal(doc.images.length, 1);
    assert.equal(doc.images[0].src, '/images/cloud.jpg');
    assert.equal(doc.images[0].pictureSources.length, 2);
    assert.deepEqual(doc.images[0].pictureSources[0].urls, ['/images/cloud.avif', '/images/cloud@2x.avif']);
    assert.deepEqual(doc.images[0].pictureSources[1].urls, ['/images/cloud.webp']);
    assert.deepEqual(doc.breadcrumbItems, [
      { name: 'Home', href: '/' },
      { name: 'Services', href: '' },
    ]);

    // Missing title, duplicate title, <template>/<noscript> <title> exclusion, 0 main outside noscript, and 2 main outside noscript
    assert.equal(parseHtmlDocument('<html><head></head><body><noscript><main>x</main></noscript></body></html>').titles.length, 0);
    assert.equal(parseHtmlDocument('<html><head><title>A</title><title>B</title></head><body></body></html>').titles.length, 2);
    const tplNoscriptTitleDoc = parseHtmlDocument(
      '<html><head><title>Primary Title</title></head><body><template><title>Template Title</title></template><noscript><title>Noscript Title</title></noscript></body></html>'
    );
    assert.equal(tplNoscriptTitleDoc.titles.length, 1);
    assert.equal(tplNoscriptTitleDoc.title, 'Primary Title');
    assert.equal(parseHtmlDocument('<html><body><noscript><main>x</main></noscript></body></html>').mainCount, 0);
    assert.equal(parseHtmlDocument('<html><body><main>1</main><main>2</main></body></html>').mainCount, 2);
  });

  test('ST-02: Breadcrumb parser handles breadcrumb-item, avoids double-counting, and detects BreadcrumbList mismatches', () => {
    const layoutStyle = `<nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">About</span>
    </nav>`;
    const doc1 = parseHtmlDocument(`<html><body>${layoutStyle}</body></html>`);
    assert.deepEqual(doc1.breadcrumbItems, [
      { name: 'Home', href: '/' },
      { name: 'About', href: '' },
    ]);

    const listStyle = `<nav aria-label="Breadcrumb"><ol class="breadcrumbs">
      <li><a href="/">Home</a></li>
      <li><span aria-hidden="true">›</span></li>
      <li><span>Services</span></li>
    </ol></nav>`;
    const doc2 = parseHtmlDocument(`<html><body>${listStyle}</body></html>`);
    assert.deepEqual(doc2.breadcrumbItems, [
      { name: 'Home', href: '/' },
      { name: 'Services', href: '' },
    ]);

    // Bootstrap-style li.breadcrumb-item + nested span>a
    const itemStyle = `<nav aria-label="Breadcrumb"><ol class="breadcrumbs">
      <li class="breadcrumb-item"><span><a href="/">Home</a></span></li>
      <li class="breadcrumb-item active">Services</li>
    </ol></nav>`;
    const doc3 = parseHtmlDocument(`<html><body>${itemStyle}</body></html>`);
    assert.deepEqual(doc3.breadcrumbItems, [
      { name: 'Home', href: '/' },
      { name: 'Services', href: '' },
    ]);

    // Mismatch against BreadcrumbList JSON-LD (wrong name or wrong position)
    const mismatchDoc = parseHtmlDocument(`<html><head><script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home' },
        { '@type': 'ListItem', position: 3, name: 'Wrong Label' },
      ],
    })}</script></head><body>${itemStyle}</body></html>`);
    const bc = mismatchDoc.jsonLdNodes.find((n) => nodeHasType(n, 'BreadcrumbList'));
    assert.equal(bc.itemListElement.length, mismatchDoc.breadcrumbItems.length);
    assert.notEqual(bc.itemListElement[1].position, 2);
    assert.notEqual(bc.itemListElement[1].name.toLowerCase(), mismatchDoc.breadcrumbItems[1].name.toLowerCase());
  });

  test('ST-03: Valid homepage HUD fixture vs adversarial hidden/duplicate/skipped-heading/CSR fixtures', () => {
    const validHome = `<!DOCTYPE html><html lang="en"><body>
      <main>
        <section class="home-seo-hud"><h1>SaaS &amp; Custom Software Studio</h1></section>
        <div id="webgl-fallback" hidden><h2>Fallback</h2></div>
      </main>
      <noscript><main><h2>No JS Fallback</h2><a href="/services">Services</a><a href="/contact">Contact</a></main></noscript>
    </body></html>`;
    const okDoc = parseHtmlDocument(validHome);
    assert.equal(okDoc.visibleHeadings.filter((h) => h.level === 1).length, 1);
    assert.equal(okDoc.headings.filter((h) => !h.inNoscript && !h.inTemplate && h.level === 1).length, 1);
    assert.equal(okDoc.mainCount, 1);

    // 1. Empty CSR shell
    const csrDoc = parseHtmlDocument('<html><body><div id="site-navbar"></div><div id="site-footer">   </div></body></html>');
    assert.equal(csrDoc.siteNavbarEmpty, true);
    assert.equal(csrDoc.siteFooterEmpty, true);

    // 2. H1 only inside <noscript>, [hidden], display:none, visibility:hidden, or aria-hidden
    const hiddenH1Doc = parseHtmlDocument(`<html><body>
      <div hidden><h1>Hidden Attr</h1></div>
      <div style="display: none"><h1>Display None</h1></div>
      <div style="visibility: hidden"><h1>Visibility Hidden</h1></div>
      <div aria-hidden="true"><h1>Aria Hidden</h1></div>
      <noscript><h1>Noscript Only</h1></noscript>
    </body></html>`);
    assert.equal(hiddenH1Doc.visibleHeadings.filter((h) => h.level === 1).length, 0);

    // 3. Duplicate non-noscript H1 in #webgl-fallback
    const dupH1Doc = parseHtmlDocument(`<html><body>
      <h1>HUD Heading</h1>
      <div id="webgl-fallback" hidden><h1>Duplicate Fallback H1</h1></div>
    </body></html>`);
    assert.equal(dupH1Doc.headings.filter((h) => !h.inNoscript && !h.inTemplate && h.level === 1).length, 2);

    // 4. sr-only / 1px clipped H1 (including direct and ancestor clipping, reversed CSS order, clip-path, and off-screen left)
    const srDoc = parseHtmlDocument(`<html><body>
      <h1 class="sr-only">Clipped Class</h1>
      <h2 style="width:1px;height:1px;overflow:hidden;">Clipped Style</h2>
      <h2 style="overflow:hidden;width:1px;height:1px;">Reversed Clipped</h2>
      <h2 style="clip-path:inset(50%);">Clip Path</h2>
      <h2 style="position:absolute;left:-9999px;">Offscreen Left</h2>
      <div class="sr-only"><h3>Ancestor SR Only</h3></div>
      <div style="clip-path:inset(50%);"><h3>Ancestor Clip Path</h3></div>
    </body></html>`);
    assert.equal(srDoc.visibleHeadings.length, 7);
    assert.equal(srDoc.visibleHeadings.every((h) => h.isSrClipped === true), true);

    // 5. H2 before H1, skipped heading levels (H1 -> H3, H2 -> H4), and empty H1
    const h2FirstDoc = parseHtmlDocument('<html><body><h2>Sub</h2><h1>Main</h1></body></html>');
    assert.match(validateHeadingSequence(h2FirstDoc.visibleHeadings)[0], /First visible heading is <h2>/);

    const skipDoc = parseHtmlDocument('<html><body><h1>Top</h1><h3>Jumped</h3></body></html>');
    assert.ok(validateHeadingSequence(skipDoc.visibleHeadings).length >= 1);

    const skip24Doc = parseHtmlDocument('<html><body><h1>Top</h1><h2>Sec</h2><h4>Jumped24</h4></body></html>');
    assert.ok(validateHeadingSequence(skip24Doc.visibleHeadings).length >= 1);

    const emptyH1Doc = parseHtmlDocument('<html><body><h1>   </h1></body></html>');
    assert.equal(emptyH1Doc.visibleHeadings[0].text.trim(), '');

    // 6. Viewport zoom disabled + unexpected hreflang
    const badMetaDoc = parseHtmlDocument(`<html><head>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      <link rel="alternate" hreflang="en-in" href="https://dot-and-sphere.vercel.app/" />
    </head><body><h1>Page</h1></body></html>`);
    const vp = badMetaDoc.metas.find((m) => m.name === 'viewport')?.content || '';
    assert.match(vp, /user-scalable\s*=\s*no/i);
    assert.match(vp, /maximum-scale\s*=\s*1/i);
    assert.equal(badMetaDoc.hreflangLinks.length, 1);
  });

  test('ST-04: parseImageDimensions decodes PNG, WebP VP8X, JPEG, and AVIF headers accurately', () => {
    // Minimal synthetic PNG header (24 bytes) with 1200x630
    const png = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png, 0);
    png.write('IHDR', 12, 'ascii');
    png.writeUInt32BE(1200, 16);
    png.writeUInt32BE(630, 20);
    assert.deepEqual(parseImageDimensions(png), { format: 'png', width: 1200, height: 630 });

    // Minimal synthetic WebP VP8X header (30 bytes) with 1200x630 (stored as w-1, h-1)
    const webp = Buffer.alloc(30);
    webp.write('RIFF', 0, 'ascii');
    webp.write('WEBP', 8, 'ascii');
    webp.write('VP8X', 12, 'ascii');
    const wMinus1 = 1199;
    const hMinus1 = 629;
    webp[24] = wMinus1 & 0xff;
    webp[25] = (wMinus1 >> 8) & 0xff;
    webp[26] = (wMinus1 >> 16) & 0xff;
    webp[27] = hMinus1 & 0xff;
    webp[28] = (hMinus1 >> 8) & 0xff;
    webp[29] = (hMinus1 >> 16) & 0xff;
    assert.deepEqual(parseImageDimensions(webp), { format: 'webp', width: 1200, height: 630 });

    // Minimal synthetic JPEG SOF0 header (800x600)
    const jpeg = Buffer.from([
      0xff, 0xd8, // SOI
      0xff, 0xc0, // SOF0
      0x00, 0x0b, // length
      0x08,       // precision
      0x02, 0x58, // height = 600
      0x03, 0x20, // width = 800
      0xff, 0xd9, // EOI
    ]);
    assert.deepEqual(parseImageDimensions(jpeg), { format: 'jpeg', width: 800, height: 600 });

    // Minimal synthetic AVIF ISOBMFF with ftyp + ispe box (1200x630)
    const avif = Buffer.alloc(32);
    avif.writeUInt32BE(16, 0);
    avif.write('ftypavif', 4, 'ascii');
    avif.writeUInt32BE(20, 12);
    avif.write('ispe', 16, 'ascii');
    avif.writeUInt32BE(0, 20);
    avif.writeUInt32BE(1200, 24);
    avif.writeUInt32BE(630, 28);
    assert.deepEqual(parseImageDimensions(avif), { format: 'avif', width: 1200, height: 630 });

    assert.equal(parseImageDimensions(Buffer.from('not-an-image')), null);
  });

  // =========================================================================
  // 2. JSON-LD & Zero-Fabrication Scanner Fixtures
  // =========================================================================
  test('ST-05: Valid JSON-LD graph/array, nested node flattening, truthful copy, and /work non-fabrication disclaimer produce zero violations', () => {
    const validHtml = `<html><head>
      <script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: 'dot and sphere',
            address: { '@type': 'PostalAddress', addressCountry: 'IN' },
            contactPoint: { '@type': 'ContactPoint', email: 'connect.btonot@gmail.com' },
          },
          { '@type': 'WebSite', name: 'dot and sphere', url: 'https://dot-and-sphere.vercel.app/' },
          {
            '@type': 'WebPage',
            name: 'SaaS Development',
            breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home' }] },
            mainEntity: { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'Q?' }] },
          },
          { '@type': 'Service', name: 'SaaS Development' },
          {
            '@type': 'Article',
            headline: 'Multi-Tenant Architecture',
            author: { '@type': 'Organization', name: 'dot and sphere Engineering' },
          },
        ],
      })}</script>
      <script type="application/ld+json; charset=utf-8">${JSON.stringify([
        { '@context': 'https://schema.org', '@type': ['Thing', 'CreativeWork'], name: 'Engineering Guide' },
      ])}</script>
    </head><body>
      <p>We engineer HIPAA-ready isolation and SOC 2 aligned audit logging for regulated teams.</p>
      <p>We do not publish fabricated stories or placeholder testimonials.</p>
      <p>We never publish fake reviews or placeholder testimonials, and keep no placeholder testimonials on /work.</p>
    </body></html>`;

    const doc = parseHtmlDocument(validHtml);
    assert.equal(doc.jsonLdBlocks.length, 2);
    assert.equal(doc.jsonLdBlocks[0].parseError, null);
    assert.equal(doc.jsonLdBlocks[1].parseError, null);
    const types = collectJsonLdTypes(doc.jsonLdBlocks);
    assert.ok(types.has('Organization') && types.has('Article') && types.has('FAQPage') && types.has('BreadcrumbList'));
    // Nested @type objects and array-@type objects are flattened and inspectable via nodeHasType
    assert.ok(doc.jsonLdNodes.some((n) => nodeHasType(n, 'BreadcrumbList')));
    assert.ok(doc.jsonLdNodes.some((n) => nodeHasType(n, 'FAQPage')));
    assert.ok(doc.jsonLdNodes.some((n) => nodeHasType(n, 'CreativeWork')));

    const violations = detectFabrications({
      visibleText: doc.visibleBodyText,
      rawBodyText: doc.rawBodyText,
      inlineScriptText: doc.inlineScriptText,
      jsonLdBlocks: doc.jsonLdBlocks,
    });
    assert.equal(violations.length, 0);
  });

  test('ST-06: Adversarial JSON-LD, stub copy, fake SEO metrics, fake claims & UI leaks are caught', () => {
    // 1. Malformed JSON-LD
    const badJsonDoc = parseHtmlDocument('<script type="application/ld+json">{ bad json</script>');
    assert.notEqual(badJsonDoc.jsonLdBlocks[0].parseError, null);

    // 2. aggregateRating / ratingValue / reviewCount
    const aggDoc = parseHtmlDocument(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.9', reviewCount: 120 },
    })}</script>`);
    const aggV = detectFabrications({ jsonLdBlocks: aggDoc.jsonLdBlocks });
    assert.ok(aggV.some((v) => v.code === 'BANNED_JSONLD_KEY'));
    assert.ok(aggV.some((v) => v.code === 'BANNED_JSONLD_TYPE'));

    // 3. Review @type or untyped review/reviewBody key
    const revDoc = parseHtmlDocument(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      review: { reviewBody: 'Great agency!' },
    })}</script>`);
    const revV = detectFabrications({ jsonLdBlocks: revDoc.jsonLdBlocks });
    assert.ok(revV.some((v) => v.code === 'BANNED_JSONLD_KEY' && v.match === 'review'));
    assert.ok(revV.some((v) => v.code === 'BANNED_JSONLD_KEY' && v.match === 'reviewBody'));

    // 4. @type: Person as Article author
    const personDoc = parseHtmlDocument(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      author: { '@type': 'Person', name: 'Fake Founder' },
    })}</script>`);
    assert.ok(detectFabrications({ jsonLdBlocks: personDoc.jsonLdBlocks }).some((v) => v.code === 'BANNED_JSONLD_TYPE'));

    // 5. @type: Award / awards key + banned copy inside JSON-LD string leaves (P-07)
    const awardDoc = parseHtmlDocument(`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Award',
      awards: ['Best SaaS 2026'],
      description: 'Coming soon from Acme Corp with 50+ projects',
    })}</script>`);
    const awardV = detectFabrications({ jsonLdBlocks: awardDoc.jsonLdBlocks });
    assert.ok(awardV.some((v) => v.code === 'BANNED_JSONLD_TYPE'));
    assert.ok(awardV.some((v) => v.code === 'BANNED_JSONLD_KEY'));
    assert.ok(awardV.some((v) => v.code === 'STUB_COMING_SOON'));
    assert.ok(awardV.some((v) => v.code === 'FAKE_COMPANY_NAME'));
    assert.ok(awardV.some((v) => v.code === 'FAKE_SCALE_CLAIMS'));

    // 6. Placeholder stubs (including affirmative testimonial stubs alongside negated policy)
    for (const stub of [
      'Coming Soon',
      'UPDATING PORTFOLIO',
      'placeholder testimonial',
      'coming soon: placeholder testimonials',
      'sample testimonial placeholder',
      'Lorem ipsum',
      'TBD',
      'TODO',
    ]) {
      const v = detectFabrications({ visibleText: `Section: ${stub}` });
      assert.ok(v.length >= 1, `Expected stub "${stub}" to be caught`);
    }
    const mixedTestimonial = detectFabrications({
      visibleText: 'We do not publish fabricated stories or placeholder testimonials. Sample testimonial placeholder below.',
    });
    assert.ok(
      mixedTestimonial.some((v) => v.code === 'STUB_PLACEHOLDER_TESTIMONIAL'),
      'Mixed negated disclaimer + affirmative stub must still catch affirmative stub'
    );
    for (const bypassAttempt of [
      'We do not have logos yet, so enjoy this placeholder testimonial.',
      'We do not publish fake stories, however here is a placeholder testimonial.',
      'Do not miss our newest release placeholder testimonials.',
      'We do not publish fake stories; placeholder testimonial below.',
      'We do not publish fake stories, and below is a placeholder testimonial.',
      'We do not publish fake stories, plus our placeholder testimonial.',
      'We have zero doubts about showing a placeholder testimonial.',
      'Without hesitation, read this placeholder testimonial.',
      'We never fabricate metrics, only placeholder testimonials.',
      'We do not publish fake case studies - view placeholder testimonial.',
      'We do not publish fake case studies- view placeholder testimonial.',
      'We do not publish fake case studies -view placeholder testimonial.',
      'Without inventing real clients, meet our placeholder testimonial.',
      'We never invent fake clients, meet our placeholder testimonial.',
      'We do not publish fake metrics, try a placeholder testimonial.',
      'We never show real quotes, because placeholder testimonial.',
      'Without showing real logos, a placeholder testimonial.',
      'We do not publish fake stories, also a placeholder testimonial.',
      'We do not publish fake stories, welcome to our placeholder testimonial.',
      'We do not publish fake stories, try our placeholder testimonial.',
      'We do not publish fake stories, with a placeholder testimonial below.',
      'We do not publish fake stories (placeholder testimonial)',
      'We do not publish fake stories, so check out our sample or placeholder testimonial.',
      'We do not publish fake stories, try demos or placeholder testimonials.',
      'We do not hesitate to publish placeholder testimonials.',
      'We do not publish fake stories — placeholder testimonial.',
    ]) {
      const bypassV = detectFabrications({ visibleText: bypassAttempt });
      assert.ok(
        bypassV.some((v) => v.code === 'STUB_PLACEHOLDER_TESTIMONIAL'),
        `Expected contrasting/imperative bypass "${bypassAttempt}" to be caught`
      );
    }
    for (const allowedDisclaimer of [
      'We do not publish fabricated stories or placeholder testimonials.',
      'Zero fake stories or placeholder testimonials.',
      'We ship verified systems without placeholder testimonials.',
      'We do not publish fake stories, and we never use placeholder testimonials.',
      'We do not publish fake case studies, fake logos, or placeholder testimonials.',
      'dot and sphere Engineering does not publish fabricated client logos, synthetic metrics, or placeholder testimonials.',
      'We operate without fabricating metrics or placeholder testimonials.',
      'We do not publish client quotes, ratings, or placeholder testimonials.',
      'Without fake logos, synthetic metrics, or placeholder testimonials, our code proves our craft.',
      '(We do not publish fabricated stories or placeholder testimonials.)',
    ]) {
      const allowedV = detectFabrications({ visibleText: allowedDisclaimer });
      assert.equal(
        allowedV.filter((v) => v.code === 'STUB_PLACEHOLDER_TESTIMONIAL').length,
        0,
        `Expected genuine non-fabrication disclaimer "${allowedDisclaimer}" to be allowed`
      );
    }

    // 7. Fake SEO metrics
    for (const metric of ['Search volume: 2400', 'Monthly searches: 500', 'KD: 42', 'Keyword difficulty: 65']) {
      const v = detectFabrications({ visibleText: `Data point ${metric}` });
      assert.ok(v.length >= 1, `Expected fake SEO metric "${metric}" to be caught`);
    }

    // 8. Fake scale, certification, company, and person claims (generalized S-01)
    for (const claim of [
      '500+ clients',
      '50+ projects',
      '40+ engineers',
      'dot and sphere is HIPAA certified',
      'ISO 27001 certified',
      'SOC 2 certified',
      'PCI-DSS certified',
      'Acme Corp',
      'John Doe',
    ]) {
      const v = detectFabrications({ visibleText: `Claim: ${claim}` });
      assert.ok(v.length >= 1, `Expected fake claim "${claim}" to be caught`);
    }

    // 9. Resend UI leaks (HTML text & inline <script>)
    assert.ok(detectFabrications({ visibleText: 'Delivered via Resend' }).some((v) => v.code === 'UI_RESEND_LEAK'));
    assert.ok(
      detectFabrications({ inlineScriptText: "status.textContent = 'Sending via Resend...';" }).some(
        (v) => v.code === 'UI_SENDING_RESEND_LEAK'
      )
    );
  });

  // =========================================================================
  // 3. Accept q= Weights, robots.txt, sitemap.xml, CSP & spec.mjs Helpers
  // =========================================================================
  test('ST-07: wantsMarkdownSpec honors RFC 9110 q= weights and tie-breaking', () => {
    const falseCases = [
      '',
      'text/html,application/xhtml+xml,*/*;q=0.8',
      'text/html, text/markdown;q=0.9',
      'text/markdown;q=0.1, text/html;q=0.9',
      'text/markdown;q=0',
      'text/markdown;q=0.0, text/html;q=0.5',
      'text/html;q=0.8, text/markdown;q=0.4',
      'text/markdown;q=invalid',
    ];
    for (const h of falseCases) {
      assert.equal(wantsMarkdownSpec(h), false, `Expected false for Accept: "${h}"`);
    }

    const trueCases = [
      'text/markdown',
      'text/html;q=0.5, text/markdown;q=0.9',
      'text/html;q=0.8, text/markdown;q=1.0',
      'text/markdown; charset=utf-8; q=0.9, text/html; q=0.5',
      'text/markdown;q=0.8, text/html;q=0.8', // equal q=0.8, markdown appears first
    ];
    for (const h of trueCases) {
      assert.equal(wantsMarkdownSpec(h), true, `Expected true for Accept: "${h}"`);
    }
  });

  test('ST-08: parseRobotsTxt enforces RFC 9309 specificity & longest-path-wins', () => {
    const validRobots = parseRobotsTxt(`
User-agent: *
Allow: /
Disallow: /api/

User-agent: Googlebot
Allow: /
Disallow: /api/

User-agent: Bingbot
Allow: /
Disallow: /api/
`);
    assert.equal(validRobots.isAllowed('*', '/api/contact'), false);
    assert.equal(validRobots.isAllowed('Googlebot', '/api/contact'), false);
    assert.equal(validRobots.isAllowed('Bingbot', '/api/services'), false);
    assert.equal(validRobots.isAllowed('Googlebot', '/services'), true);

    // Baseline bug detection: Googlebot/Bingbot Allow: / overrides * Disallow: /api/
    const buggyRobots = parseRobotsTxt(`
User-agent: *
Disallow: /api/

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /
`);
    assert.equal(buggyRobots.isAllowed('*', '/api/contact'), false);
    assert.equal(buggyRobots.isAllowed('Googlebot', '/api/contact'), true);
    assert.equal(buggyRobots.isAllowed('Bingbot', '/api/services'), true);

    // Longest-path-wins + empty Disallow allows all
    const longest = parseRobotsTxt(`
User-agent: *
Disallow: /
Allow: /services
`);
    assert.equal(longest.isAllowed('*', '/services'), true);
    assert.equal(longest.isAllowed('*', '/private'), false);

    const openRobots = parseRobotsTxt(`User-agent: *\nDisallow:\n`);
    assert.equal(openRobots.isAllowed('*', '/anything'), true);
  });

  test('ST-09: parseSitemapXml, parseCsp, and spec.mjs route discovery helpers', async () => {
    const validSm = parseSitemapXml(`<?xml version="1.0"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://dot-and-sphere.vercel.app/</loc></url>
        <url><loc>https://dot-and-sphere.vercel.app/services</loc></url>
      </urlset>`);
    assert.equal(validSm.isValidRoot, true);
    assert.equal(validSm.duplicates.length, 0);
    assert.equal(validSm.urls.length, 2);

    const badSm = parseSitemapXml(`<urls><url><loc>https://dot-and-sphere.vercel.app/a</loc></url><url><loc>https://dot-and-sphere.vercel.app/a</loc></url></urls>`);
    assert.equal(badSm.isValidRoot, false);
    assert.deepEqual(badSm.duplicates, ['https://dot-and-sphere.vercel.app/a']);

    const csp = parseCsp("default-src 'self'; script-src 'self' 'unsafe-inline' * https://unpkg.com; object-src 'none'; default-src *");
    assert.deepEqual(csp['default-src'], ["'self'"], 'W3C CSP duplicate directive must keep first-wins');
    assert.ok(csp['default-src'].includes("'self'"));
    assert.ok(csp['script-src'].includes("'unsafe-inline'"));
    assert.ok(csp['script-src'].includes('*'));
    assert.ok(csp['object-src'].includes("'none'"));
    assert.equal(csp['frame-ancestors'], undefined);
    assert.equal(csp['connect-src'], undefined);
    assert.equal(csp.policies.length, 1);

    // Comma-joined multiple Content-Security-Policy headers (Fetch Headers.get)
    const multiHeadersA = new Headers([
      ['Content-Security-Policy', "default-src 'self'; object-src 'none'"],
      ['Content-Security-Policy', "default-src *; script-src 'unsafe-inline'"],
    ]);
    const multiCspA = parseCsp(multiHeadersA.get('content-security-policy'));
    assert.deepEqual(multiCspA['object-src'], ["'none'"]);
    assert.deepEqual(multiCspA['script-src'], ["'unsafe-inline'"]);
    assert.ok(multiCspA['default-src'].includes("'self'"));
    assert.ok(multiCspA['default-src'].includes('*'));
    assert.equal(multiCspA.policies.length, 2);
    assert.deepEqual(multiCspA.policies[0]['default-src'], ["'self'"]);
    assert.deepEqual(multiCspA.policies[1]['default-src'], ['*']);

    const multiHeadersB = new Headers([
      ['Content-Security-Policy', "script-src 'self'"],
      ['Content-Security-Policy', "default-src 'self'; object-src 'none'"],
    ]);
    const multiCspB = parseCsp(multiHeadersB.get('content-security-policy'));
    assert.deepEqual(multiCspB['script-src'], ["'self'"]);
    assert.deepEqual(multiCspB['default-src'], ["'self'"]);
    assert.deepEqual(multiCspB['object-src'], ["'none'"]);
    assert.equal(multiCspB.policies.length, 2);

    // W3C CSP Level 3 multi-policy intersection (positive & negative checks)
    const prodPolicy =
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://unpkg.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";
    const challengerSecondPolicy = "default-src 'none'; script-src 'none'; connect-src 'none'; object-src *";

    for (const orderedPair of [
      [prodPolicy, challengerSecondPolicy],
      [challengerSecondPolicy, prodPolicy],
    ]) {
      const hdrs = new Headers(orderedPair.map((v) => ['Content-Security-Policy', v]));
      const intersected = parseCsp(hdrs.get('content-security-policy'));
      assert.equal(intersected.policies.length, 2);
      assert.equal(cspAllowsToken(intersected, 'default-src', "'self'"), false);
      assert.equal(cspAllowsToken(intersected, 'script-src', "'self'"), false);
      assert.equal(cspAllowsToken(intersected, 'script-src-elem', "'self'"), false);
      assert.equal(cspAllowsToken(intersected, 'script-src', 'unpkg.com', { type: 'host' }), false);
      assert.equal(cspAllowsToken(intersected, 'connect-src', "'self'"), false);
      assert.equal(cspBlocksDirective(intersected, 'object-src'), true);
    }

    // Restrictive fallback-only second policy omitting script-src and connect-src
    const fallbackHeaders = new Headers([
      ['Content-Security-Policy', prodPolicy],
      ['Content-Security-Policy', "default-src 'none'; object-src *"],
    ]);
    const fallbackCsp = parseCsp(fallbackHeaders.get('content-security-policy'));
    assert.deepEqual(getEffectiveCspDirective(fallbackCsp.policies[1], 'script-src'), ["'none'"]);
    assert.equal(cspAllowsToken(fallbackCsp, 'script-src', "'self'"), false);
    assert.equal(cspAllowsToken(fallbackCsp, 'script-src', 'unpkg.com', { type: 'host' }), false);
    assert.equal(cspAllowsToken(fallbackCsp, 'connect-src', "'self'"), false);

    // Partial fallback restriction: second policy "default-src 'self'" blocks unpkg.com
    const partialHeaders = new Headers([
      ['Content-Security-Policy', prodPolicy],
      ['Content-Security-Policy', "default-src 'self'"],
    ]);
    const partialCsp = parseCsp(partialHeaders.get('content-security-policy'));
    assert.equal(cspAllowsToken(partialCsp, 'script-src', "'self'"), true);
    assert.equal(cspAllowsToken(partialCsp, 'connect-src', "'self'"), true);
    assert.equal(cspAllowsToken(partialCsp, 'script-src', 'unpkg.com', { type: 'host' }), false);

    // script-src-elem 'none' override alongside permissive script-src
    const elemOverrideHeaders = new Headers([
      ['Content-Security-Policy', prodPolicy],
      ['Content-Security-Policy', "script-src-elem 'none'"],
    ]);
    const elemOverrideCsp = parseCsp(elemOverrideHeaders.get('content-security-policy'));
    assert.equal(cspAllowsToken(elemOverrideCsp, 'script-src', "'self'"), true);
    assert.equal(cspAllowsToken(elemOverrideCsp, 'script-src-elem', "'self'"), false);
    assert.equal(cspAllowsToken(elemOverrideCsp, 'script-src-elem', 'unpkg.com', { type: 'host' }), false);

    // Host spoofing & protocol guard
    for (const spoofedPolicy of [
      "script-src 'self' https://evil-unpkg.com",
      "script-src 'self' https://unpkg.com.evil.com",
      "script-src 'self' http://unpkg.com",
    ]) {
      const spoofCsp = parseCsp(spoofedPolicy);
      assert.equal(cspAllowsToken(spoofCsp, 'script-src', 'unpkg.com', { type: 'host' }), false);
    }

    // Benign complementary second policy (no fetch directives)
    const compatHeaders = new Headers([
      ['Content-Security-Policy', prodPolicy],
      ['Content-Security-Policy', "frame-ancestors 'none'; upgrade-insecure-requests"],
    ]);
    const compatCsp = parseCsp(compatHeaders.get('content-security-policy'));
    assert.equal(cspAllowsToken(compatCsp, 'default-src', "'self'"), true);
    assert.equal(cspAllowsToken(compatCsp, 'script-src', "'self'"), true);
    assert.equal(cspAllowsToken(compatCsp, 'script-src-elem', "'self'"), true);
    assert.equal(cspAllowsToken(compatCsp, 'script-src', 'unpkg.com', { type: 'host' }), true);
    assert.equal(cspAllowsToken(compatCsp, 'script-src-elem', 'unpkg.com', { type: 'host' }), true);
    assert.equal(cspAllowsToken(compatCsp, 'style-src', "'self'"), true);
    assert.equal(cspAllowsToken(compatCsp, 'img-src', "'self'"), true);
    assert.equal(cspAllowsToken(compatCsp, 'connect-src', "'self'"), true);
    assert.equal(cspBlocksDirective(compatCsp, 'object-src'), true);

    // Empty / degenerate CSP & lone wildcard
    for (const emptyRaw of ['', ', ; ,']) {
      const emptyCsp = parseCsp(emptyRaw);
      assert.equal(emptyCsp.policies.length, 0);
      assert.equal(cspAllowsToken(emptyCsp, 'default-src', "'self'"), false);
      assert.equal(cspBlocksDirective(emptyCsp, 'object-src'), false);
    }
    const loneWildcard = parseCsp("default-src *; object-src 'none'");
    assert.equal(cspAllowsToken(loneWildcard, 'default-src', "'self'"), false);
    const openObjectSrc = parseCsp('object-src *');
    assert.equal(cspBlocksDirective(openObjectSrc, 'object-src'), false);

    // Vary header exact token matching (must reject Accept-Encoding / Accept-Language)
    assert.equal(hasVaryToken('Accept-Encoding, Accept-Language', 'accept'), false);
    assert.equal(hasVaryToken('Accept-Encoding, Accept', 'accept'), true);
    assert.equal(hasVaryToken('accept', 'accept'), true);
    assert.equal(hasVaryToken('', 'accept'), false);

    // spec.mjs helpers (including 127.0.0.1.evil.com and protocol-relative //evil.com guards)
    assert.equal(normalizeRoutePath('https://evil.com/services'), null);
    assert.equal(normalizeRoutePath('http://127.0.0.1.evil.com/services'), null);
    assert.equal(normalizeRoutePath('//evil.com/services'), null);
    assert.equal(normalizeRoutePath('http://127.0.0.1:4321/services/'), '/services');
    assert.equal(normalizeRoutePath('http://[::1]:4321/services/'), '/services');
    assert.equal(normalizeRoutePath(`${CANONICAL_ORIGIN}/services/`), '/services');
    assert.equal(normalizeRoutePath(`${CANONICAL_ORIGIN}/`), '/');
    assert.equal(normalizeRoutePath('/about/?utm=1#top'), '/about');

    assert.equal(extractInternalHrefPath(`${CANONICAL_ORIGIN}/services/?ref=nav#top`), '/services/');
    assert.equal(extractInternalHrefPath('/about.html?x=1'), '/about.html');
    assert.equal(extractInternalHrefPath('https://evil.com/services/'), null);
    assert.equal(extractInternalHrefPath('http://127.0.0.1.evil.com/services/'), null);
    assert.equal(extractInternalHrefPath('//evil.com/services/'), null);

    // compileVercelPattern + createSuiteContext safety guard
    assert.equal(compileVercelPattern('/images/(.*)').regex.test('/images/og-cover.webp'), true);
    assert.equal(compileVercelPattern('/services/:slug').regex.test('/services/saas-development'), true);
    assert.equal(compileVercelPattern('/blog/:path*').regex.test('/blog/a/b'), true);
    assert.equal(compileVercelPattern('/.well-known/api-catalog').regex.test('/.well-known/api-catalog'), true);

    const prevMode = process.env.E2E_MODE;
    const prevUrl = process.env.E2E_BASE_URL;
    try {
      process.env.E2E_MODE = 'local';
      process.env.E2E_BASE_URL = 'https://dot-and-sphere.vercel.app';
      assert.throws(() => createSuiteContext(), /Unsafe configuration/);
      process.env.E2E_BASE_URL = 'http://127.0.0.1:4321';
      const localCtx = createSuiteContext();
      assert.equal(localCtx.isLocal(), true);
    } finally {
      if (prevMode === undefined) delete process.env.E2E_MODE;
      else process.env.E2E_MODE = prevMode;
      if (prevUrl === undefined) delete process.env.E2E_BASE_URL;
      else process.env.E2E_BASE_URL = prevUrl;
    }

    assert.equal(isBlogArticlePath('/blog/multi-tenant-isolation'), true);
    for (const hub of ['/blog', '/blog/saas-development', '/blog/startup-guide', '/blog/saas-architecture', '/blog/saas-business', '/blog/saas-cost']) {
      assert.equal(isBlogArticlePath(hub), false, `Hub ${hub} must not be classified as article`);
    }
    assert.equal(isBlogArticlePath('/blog/a/b'), false);
    assert.equal(isBlogArticlePath('/blog/a.html'), false);

    // Mock client for discoverBlogArticles
    const mockClient = {
      async getText(route) {
        if (route === '/sitemap.xml') {
          return {
            status: 200,
            bodyText: `<urlset>
              <url><loc>${CANONICAL_ORIGIN}/blog/article-one</loc></url>
              <url><loc>${CANONICAL_ORIGIN}/blog/orphan-article</loc></url>
            </urlset>`,
          };
        }
        if (route === '/blog/saas-development') {
          return {
            status: 200,
            bodyText: '<html><body><a href="/blog/article-one">One</a><a href="/blog/article-two">Two</a></body></html>',
          };
        }
        return { status: 200, bodyText: '<html><body><a href="/blog/article-one">One</a></body></html>' };
      },
    };
    const disc = await discoverBlogArticles(mockClient, parseSitemapXml, parseHtmlDocument);
    assert.deepEqual(disc.articles, ['/blog/article-one', '/blog/article-two', '/blog/orphan-article']);
    assert.ok(disc.sitemapArticles.has('/blog/orphan-article'));
    assert.ok(!(disc.hubArticleMap.get('/blog/saas-development') || []).includes('/blog/orphan-article'));
  });

  // =========================================================================
  // 4. local-server.mjs + http-client.mjs End-to-End Mini-Site Fixtures
  // =========================================================================
  test('ST-10: local-server.mjs valid mini-site fixture passes redirects, headers, MIME, q=, 404, and mock Resend', async () => {
    const dir = await makeTempDir();
    await fs.mkdir(path.join(dir, '.well-known'), { recursive: true });
    await fs.mkdir(path.join(dir, 'api'), { recursive: true });

    await fs.writeFile(
      path.join(dir, 'vercel.json'),
      JSON.stringify({
        cleanUrls: true,
        trailingSlash: false,
        proxy: { entrypoint: 'proxy.js', matcher: ['/((?!api/|llms.*\\.txt|\\.well-known/).*)'] },
        redirects: [{ source: '/service', destination: '/services', permanent: true }],
        rewrites: [{ source: '/svc-rewrite', destination: '/services' }],
        headers: [
          { source: '/.well-known/api-catalog', headers: [{ key: 'Content-Type', value: 'application/linkset+json; charset=utf-8' }] },
          { source: '/llms.txt', headers: [{ key: 'Content-Type', value: 'text/markdown; charset=utf-8' }] },
        ],
      })
    );

    await fs.writeFile(
      path.join(dir, 'proxy.js'),
      `export default function proxy(request) {
  const url = new URL(request.url);
  const p = url.pathname === '/' ? '/' : url.pathname.replace(/\\/+$/, '');
  const acc = (request.headers.get('accept') || '').toLowerCase();
  const parts = acc.split(',').map((s) => s.trim()).filter(Boolean);
  let mdQ = 0, mdIdx = 999, htmlQ = 0, htmlIdx = 999;
  parts.forEach((part, idx) => {
    const segs = part.split(';').map((s) => s.trim());
    let q = 1;
    for (let i = 1; i < segs.length; i++) {
      const kv = segs[i].split('=');
      if (kv[0] === 'q') {
        const v = Number.parseFloat(kv[1]);
        q = Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0;
      }
    }
    if (segs[0] === 'text/markdown' && (q > mdQ || (q === mdQ && idx < mdIdx))) { mdQ = q; mdIdx = idx; }
    if (segs[0] === 'text/html' && (q > htmlQ || (q === htmlQ && idx < htmlIdx))) { htmlQ = q; htmlIdx = idx; }
  });
  const wantsMd = mdQ > 0 && (htmlQ <= 0 || mdQ > htmlQ || (mdQ === htmlQ && mdIdx < htmlIdx));
  if (wantsMd) {
    if (p === '/' || p === '/services') {
      return new Response('# ' + p + '\\n\\nMarkdown body', {
        status: 200,
        headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' },
      });
    }
    return new Response('# 404 Not Found', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' },
    });
  }
  return new Response(null, { headers: { 'x-middleware-next': '1', Vary: 'Accept' } });
}
`
    );

    await fs.writeFile(
      path.join(dir, 'api', 'contact.js'),
      `const hits = new Map();
export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const count = (hits.get(ip) || 0) + 1;
  hits.set(ip, count);
  if (count > 5) {
    return Response.json({ ok: false, error: { code: 'RATE_LIMITED' } }, { status: 429 });
  }
  const body = await request.json();
  const cleanLine = (s) => String(s || '').replace(/[\\r\\n]+/g, ' ').trim();
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const subj = 'Inquiry: ' + cleanLine(body.name);
  const html = '<p>' + esc(body.notes) + '</p>';
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject: subj, html }),
  });
  const data = await r.json();
  return Response.json({ ok: true, id: data.id });
}
`
    );

    await fs.writeFile(
      path.join(dir, 'api', 'services.js'),
      `export async function GET(request) {
  const url = new URL(request.url);
  return Response.json({ ok: true, q: url.searchParams.get('q') || null });
}
`
    );

    await fs.writeFile(path.join(dir, 'index.html'), '<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="https://dot-and-sphere.vercel.app/" /></head><body><h1>Home</h1></body></html>');
    await fs.writeFile(path.join(dir, 'services.html'), '<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="https://dot-and-sphere.vercel.app/services" /></head><body><h1>Services</h1></body></html>');
    await fs.writeFile(path.join(dir, '404.html'), '<!DOCTYPE html><html lang="en"><head><meta name="robots" content="noindex, nofollow" /></head><body><h1>404</h1></body></html>');
    await fs.writeFile(path.join(dir, 'llms.txt'), '# dot and sphere\n');
    await fs.writeFile(path.join(dir, '.well-known', 'api-catalog'), '{"linkset":[]}');

    const prevKey = process.env.RESEND_API_KEY;
    const prevFetch = globalThis.fetch;
    const srv = await startLocalServer({ rootDir: dir, resendMode: 'mock' });
    try {
      const client = createHttpClient({ baseUrl: srv.origin, mode: 'local' });

      // Redirects & trailingSlash
      const rootRes = await client.fetchRaw('/', { redirect: 'manual' });
      assert.equal(rootRes.status, 200);

      const slashChain = await client.followRedirects('/services/');
      assert.equal(slashChain.hops.length, 1);
      assert.equal(slashChain.hops[0].status, 308);
      assert.equal(new URL(slashChain.finalUrl).pathname, '/services');
      assert.equal(slashChain.finalResponse.status, 200);

      for (const [src, target] of [['/service', '/services'], ['/services.html', '/services'], ['/index.html', '/']]) {
        const r = await client.fetchRaw(src, { redirect: 'manual' });
        assert.equal(r.status, 308, `${src} expected 308`);
        assert.equal(r.headers.get('location'), target);
      }

      // vercel.json Content-Type override preservation (Defect 1 fix)
      const llms = await client.getText('/llms.txt');
      assert.equal(llms.status, 200);
      assert.match(llms.headers.get('content-type') || '', /^text\/markdown/i);

      const cat = await client.getText('/.well-known/api-catalog');
      assert.equal(cat.status, 200);
      assert.match(cat.headers.get('content-type') || '', /^application\/linkset\+json/i);

      // http-client head(), getBytes(), getJson(), rewrite query preservation, and API HEAD/405
      const headSvc = await client.head('/services');
      assert.equal(headSvc.status, 200);
      assert.equal(headSvc.bodyBuffer.byteLength, 0);

      const bytesLlms = await client.getBytes('/llms.txt');
      assert.equal(bytesLlms.status, 200);
      assert.ok(bytesLlms.bodyBuffer.byteLength > 0);

      const apiGet = await client.getJson('/api/services?q=saas');
      assert.equal(apiGet.status, 200);
      assert.equal(apiGet.parseError, null);
      assert.equal(apiGet.json?.ok, true);
      assert.equal(apiGet.json?.q, 'saas');

      const apiHead = await client.head('/api/services');
      assert.equal(apiHead.status, 200);
      assert.equal(apiHead.bodyBuffer.byteLength, 0);

      const apiPost405 = await client.postJson('/api/services', {});
      assert.equal(apiPost405.status, 405);
      assert.equal(apiPost405.headers.get('allow'), 'GET');

      const rewriteRes = await client.getText('/svc-rewrite?utm=1', { Accept: 'text/html' });
      assert.equal(rewriteRes.status, 200);
      assert.match(rewriteRes.bodyText, /<h1>Services<\/h1>/);

      // Accept q= negotiation + Vary: Accept
      const htmlPref = await client.getText('/services', { Accept: 'text/html, text/markdown;q=0.9' });
      assert.equal(htmlPref.status, 200);
      assert.match(htmlPref.headers.get('content-type') || '', /text\/html/i);
      assert.ok(hasVaryToken(htmlPref.headers.get('vary'), 'accept'));

      const mdPref = await client.getText('/services', { Accept: 'text/html;q=0.5, text/markdown;q=0.9' });
      assert.equal(mdPref.status, 200);
      assert.match(mdPref.headers.get('content-type') || '', /text\/markdown/i);
      assert.ok(hasVaryToken(mdPref.headers.get('vary'), 'accept'));

      // 404 HTML + Markdown
      const html404 = await client.getText('/missing', { Accept: 'text/html' });
      assert.equal(html404.status, 404);
      const doc404 = parseHtmlDocument(html404.bodyText);
      assert.match(doc404.metas.find((m) => m.name === 'robots')?.content || '', /noindex/i);
      assert.equal(doc404.links.filter((l) => l.rel === 'canonical').length, 0);

      const md404 = await client.getText('/missing', { Accept: 'text/markdown' });
      assert.equal(md404.status, 404);
      assert.match(md404.headers.get('content-type') || '', /text\/markdown/i);
      assert.ok(hasVaryToken(md404.headers.get('vary'), 'accept'));

      // Mock Resend XSS/CRLF + rate limit
      const post1 = await client.postJson(
        '/api/contact',
        { name: 'Eve\r\nBcc: evil@test', notes: '<script>alert(1)</script>' },
        { 'x-forwarded-for': '203.0.113.10' }
      );
      assert.equal(post1.status, 200);
      assert.equal(srv.capturedEmails.length, 1);
      assert.doesNotMatch(srv.capturedEmails[0].body.subject, /[\r\n]/);
      assert.match(srv.capturedEmails[0].body.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);

      for (let i = 2; i <= 5; i++) {
        const r = await client.postJson('/api/contact', { name: 'U', notes: 'n' }, { 'x-forwarded-for': '203.0.113.10' });
        assert.equal(r.status, 200);
      }
      const post6 = await client.postJson('/api/contact', { name: 'U', notes: 'n' }, { 'x-forwarded-for': '203.0.113.10' });
      assert.equal(post6.status, 429);
      assert.equal(post6.json?.error?.code, 'RATE_LIMITED');
    } finally {
      await srv.close();
    }
    assert.equal(process.env.RESEND_API_KEY, prevKey);
    assert.equal(globalThis.fetch, prevFetch);
  });

  test('ST-11: Adversarial broken mini-site fixture, redirect loops, proxyLoadError & startup cleanup are caught', async () => {
    const dir = await makeTempDir('dot-saas-e2e-broken-');
    await fs.writeFile(
      path.join(dir, 'vercel.json'),
      JSON.stringify({
        cleanUrls: true,
        // Intentionally omitting trailingSlash: false and using rewrites instead of redirects
        redirects: [
          { source: '/loop-a', destination: '/loop-b', permanent: true },
          { source: '/loop-b', destination: '/loop-a', permanent: true },
        ],
        rewrites: [{ source: '/service', destination: '/services' }],
        proxy: { entrypoint: 'proxy.js', matcher: ['/((?!api/).*)'] },
      })
    );
    // Legacy buggy proxy.js ignoring q=
    await fs.writeFile(
      path.join(dir, 'proxy.js'),
      `export default function proxy(request) {
  const acc = (request.headers.get('accept') || '').toLowerCase();
  if (acc.includes('text/markdown')) {
    return new Response('# Broken q= ignored', { status: 200, headers: { 'Content-Type': 'text/markdown' } });
  }
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}`
    );
    await fs.writeFile(
      path.join(dir, 'services.html'),
      '<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="https://dot-and-sphere.vercel.app/services/" /></head><body><h1>Services</h1></body></html>'
    );
    await fs.writeFile(
      path.join(dir, 'wrong-origin.html'),
      '<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="http://127.0.0.1:3000/wrong-origin" /></head><body><h1>Wrong Origin</h1></body></html>'
    );
    await fs.writeFile(
      path.join(dir, 'ext-canon.html'),
      '<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="https://dot-and-sphere.vercel.app/ext-canon.html" /></head><body><h1>Ext Canon</h1></body></html>'
    );
    await fs.writeFile(
      path.join(dir, 'no-canon.html'),
      '<!DOCTYPE html><html lang="en"><head></head><body><h1>Missing Canon</h1></body></html>'
    );
    await fs.writeFile(
      path.join(dir, 'cookie-preferences.html'),
      '<!DOCTYPE html><html lang="en"><head><meta name="robots" content="noindex, follow" /></head><body><h1>Cookie Prefs</h1></body></html>'
    );
    await fs.writeFile(
      path.join(dir, 'sitemap.xml'),
      '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://dot-and-sphere.vercel.app/cookie-preferences</loc></url></urlset>'
    );
    await fs.writeFile(
      path.join(dir, '404.html'),
      '<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="https://dot-and-sphere.vercel.app/404" /></head><body><h1>Not Found</h1></body></html>'
    );

    const srv = await startLocalServer({ rootDir: dir, resendMode: 'unset' });
    try {
      const client = createHttpClient({ baseUrl: srv.origin, mode: 'local' });

      // 1. Rewrite serves duplicate 200 instead of 301/308
      const aliasRes = await client.fetchRaw('/service', { redirect: 'manual' });
      assert.equal(aliasRes.status, 200);
      assert.notEqual(aliasRes.status, 308);

      // 2. Missing trailingSlash: false serves 200 instead of 308 redirect
      const slashRes = await client.fetchRaw('/services/', { redirect: 'manual' });
      assert.notEqual(slashRes.status, 308);

      // 3. Buggy proxy ignores q= (both html q=1 vs md q=0.9 AND html q=0.9 vs md q=0.1)
      const qRes = await client.getText('/services', { Accept: 'text/html, text/markdown;q=0.9' });
      assert.match(qRes.headers.get('content-type') || '', /text\/markdown/i);
      const qRes2 = await client.getText('/services', { Accept: 'text/markdown;q=0.1, text/html;q=0.9' });
      assert.match(qRes2.headers.get('content-type') || '', /text\/markdown/i);

      // 4. Trailing-slash, wrong-origin, .html, and missing canonicals detected
      const svcDoc = parseHtmlDocument((await client.getText('/services', { Accept: 'text/html' })).bodyText);
      const canon = svcDoc.links.find((l) => l.rel === 'canonical')?.href || '';
      assert.ok(canon.endsWith('/'), 'Broken canonical ends with /');

      const wrongOrigDoc = parseHtmlDocument((await client.getText('/wrong-origin', { Accept: 'text/html' })).bodyText);
      assert.ok(!(wrongOrigDoc.links.find((l) => l.rel === 'canonical')?.href || '').startsWith(CANONICAL_ORIGIN));

      const extCanonDoc = parseHtmlDocument((await client.getText('/ext-canon', { Accept: 'text/html' })).bodyText);
      assert.ok((extCanonDoc.links.find((l) => l.rel === 'canonical')?.href || '').endsWith('.html'));

      const noCanonDoc = parseHtmlDocument((await client.getText('/no-canon', { Accept: 'text/html' })).bodyText);
      assert.equal(noCanonDoc.links.filter((l) => l.rel === 'canonical').length, 0);

      // 5. 404 missing noindex & wrongly has canonical
      const nfRes = await client.getText('/missing-page', { Accept: 'text/html' });
      assert.equal(nfRes.status, 404);
      const nfDoc = parseHtmlDocument(nfRes.bodyText);
      assert.equal(nfDoc.metas.filter((m) => m.name === 'robots').length, 0);
      assert.equal(nfDoc.links.filter((l) => l.rel === 'canonical').length, 1);

      // 6. Sitemap containing a noindex URL detected by parity check
      const sm = parseSitemapXml((await client.getText('/sitemap.xml')).bodyText);
      const smPath = normalizeRoutePath(sm.urls[0].loc);
      const smTargetDoc = parseHtmlDocument((await client.getText(smPath, { Accept: 'text/html' })).bodyText);
      const smRobots = smTargetDoc.metas.find((m) => m.name === 'robots')?.content || '';
      assert.match(smRobots, /\bnoindex\b/i);

      // 7. Redirect loop bounded cleanly at exact maxHops (BUG-HC-01)
      const loopChain = await client.followRedirects('/loop-a', { maxHops: 4 });
      assert.equal(loopChain.hops.length, 4);
      assert.notEqual(loopChain.finalResponse.status, 200);
    } finally {
      await srv.close();
    }

    // 8. proxyLoadError surfaces as HTTP 500 PROXY_LOAD_ERROR
    const brokenProxyDir = await makeTempDir('dot-saas-e2e-badproxy-');
    await fs.writeFile(
      path.join(brokenProxyDir, 'vercel.json'),
      JSON.stringify({ proxy: { entrypoint: 'proxy.js', matcher: ['/((?!api/).*)'] } })
    );
    await fs.writeFile(path.join(brokenProxyDir, 'proxy.js'), 'export const notDefault = 1;\n');
    const badProxySrv = await startLocalServer({ rootDir: brokenProxyDir, resendMode: 'unset' });
    try {
      assert.ok(badProxySrv.proxyLoadError);
      const pClient = createHttpClient({ baseUrl: badProxySrv.origin, mode: 'local' });
      const errRes = await pClient.getJson('/anything');
      assert.equal(errRes.status, 500);
      assert.equal(errRes.json?.error, 'PROXY_LOAD_ERROR');
    } finally {
      await badProxySrv.close();
    }

    // 9. Startup error in startLocalServer must restore RESEND_API_KEY and globalThis.fetch
    const prevKey = process.env.RESEND_API_KEY;
    const prevFetch = globalThis.fetch;
    await assert.rejects(
      () => startLocalServer({ rootDir: path.join(dir, 'does-not-exist'), resendMode: 'mock' }),
      /ENOENT/
    );
    assert.equal(process.env.RESEND_API_KEY, prevKey);
    assert.equal(globalThis.fetch, prevFetch);
  });

  test('ST-12: run.mjs rejects skipped > 0, todo > 0, and tests === 0 even when node --test exits 0', async () => {
    const dir = await makeTempDir('dot-saas-e2e-runner-');
    const skipMethod = 'sk' + 'ip';
    const todoProp = 'to' + 'do';

    const files = {
      passCase: path.join(dir, 'pass.test.mjs'),
      skipCase: path.join(dir, 'skip.test.mjs'),
      emptyCase: path.join(dir, 'empty.test.mjs'),
      todoCase: path.join(dir, 'todo.test.mjs'),
    };

    await fs.writeFile(
      files.passCase,
      "import { describe, test } from 'node:test';\ndescribe('ok', () => { test('p', () => {}); });\n"
    );
    await fs.writeFile(
      files.skipCase,
      `import { test } from 'node:test';\ntest('s', (t) => { t['${skipMethod}']('no skip allowed'); });\n`
    );
    await fs.writeFile(
      files.emptyCase,
      "import { describe } from 'node:test';\ndescribe('empty', () => {});\n"
    );
    await fs.writeFile(
      files.todoCase,
      `import { test } from 'node:test';\ntest('td', { ['${todoProp}']: true }, () => {});\n`
    );

    const runSubprocess = (filePath) =>
      new Promise((resolve) => {
        const childEnv = { ...process.env };
        delete childEnv.NODE_TEST_CONTEXT;
        delete childEnv.NODE_TEST_WORKER_ID;
        const child = spawn(process.execPath, ['--test', '--test-reporter=spec', filePath], {
          env: childEnv,
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (c) => { stdout += c.toString('utf8'); });
        child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
        child.on('close', (exitCode) => {
          resolve({ exitCode: exitCode ?? 1, stdout, stderr, counts: parseNodeTestSummary(stdout) });
        });
      });

    const passRes = await runSubprocess(files.passCase);
    const skipRes = await runSubprocess(files.skipCase);
    const emptyRes = await runSubprocess(files.emptyCase);
    const todoRes = await runSubprocess(files.todoCase);

    // Confirm raw node --test exits 0 on all 4, proving why run.mjs strict gating is required
    assert.equal(passRes.exitCode, 0);
    assert.equal(skipRes.exitCode, 0);
    assert.equal(emptyRes.exitCode, 0);
    assert.equal(todoRes.exitCode, 0);

    const passEval = evaluateTestResult(passRes);
    assert.equal(passEval.ok, true);
    assert.equal(passEval.tests, 1);
    assert.equal(passEval.pass, 1);
    assert.equal(passEval.skipped, 0);

    const skipEval = evaluateTestResult(skipRes);
    assert.equal(skipEval.ok, false);
    assert.equal(skipEval.skipped, 1);
    assert.equal(evaluateSuiteResults([skipRes]).ok, false);

    const emptyEval = evaluateTestResult(emptyRes);
    assert.equal(emptyEval.ok, false);
    assert.equal(emptyEval.tests, 0);
    assert.equal(evaluateSuiteResults([emptyRes]).ok, false);

    const todoEval = evaluateTestResult(todoRes);
    assert.equal(todoEval.ok, false);
    assert.equal(todoEval.todo, 1);
    assert.equal(evaluateSuiteResults([todoRes]).ok, false);

    const mixedSuite = evaluateSuiteResults([passRes, skipRes]);
    assert.equal(mixedSuite.ok, false);
    assert.equal(mixedSuite.totalSkipped, 1);
    assert.equal(mixedSuite.anyInvalid, true);

    const cleanSuite = evaluateSuiteResults([passRes]);
    assert.equal(cleanSuite.ok, true);
    assert.equal(cleanSuite.totalTests, 1);
    assert.equal(cleanSuite.totalPass, 1);
  });
});
