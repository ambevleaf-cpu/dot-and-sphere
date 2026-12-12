/**
 * Zero-dependency parsers for HTML, JSON-LD, XML sitemaps, RFC 9309 robots.txt,
 * RFC 9110 Accept q= negotiation, CSP headers, and zero-fabrication scanning.
 */

import {
  BANNED_COPY_PATTERNS,
  BANNED_JSONLD_KEYS,
  BANNED_JSONLD_TYPES,
  BANNED_UI_LEAK_PATTERNS,
} from './spec.mjs';

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  rarr: '→',
  larr: '←',
  bull: '•',
  copy: '©',
  reg: '®',
  trade: '™',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  middot: '·',
  times: '×',
  check: '✓',
};

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

/**
 * Decodes common named and numeric HTML entities so character counts reflect rendered text.
 */
export function decodeHtmlEntities(input) {
  if (!input) return '';
  return String(input).replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z0-9]+);/g, (full, code) => {
    if (code.startsWith('#x') || code.startsWith('#X')) {
      const cp = Number.parseInt(code.slice(2), 16);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    if (code.startsWith('#')) {
      const cp = Number.parseInt(code.slice(1), 10);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    const key = code.toLowerCase();
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key) ? NAMED_ENTITIES[key] : full;
  });
}

function collapseWhitespace(str) {
  return decodeHtmlEntities(str).replace(/\s+/g, ' ').trim();
}

/**
 * Parses HTML tag attributes into a lowercase key -> string|true map.
 */
export function parseAttributes(attrText) {
  const attrs = {};
  if (!attrText) return attrs;
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(attrText)) !== null) {
    const name = m[1].toLowerCase();
    if (m[2] !== undefined) attrs[name] = decodeHtmlEntities(m[2]);
    else if (m[3] !== undefined) attrs[name] = decodeHtmlEntities(m[3]);
    else if (m[4] !== undefined) attrs[name] = decodeHtmlEntities(m[4]);
    else attrs[name] = '';
  }
  return attrs;
}

function styleHidesElement(styleStr) {
  if (!styleStr) return false;
  return /display\s*:\s*none|visibility\s*:\s*hidden/i.test(styleStr);
}

function styleIsSrClipped(styleStr) {
  if (!styleStr) return false;
  const s = String(styleStr);
  return (
    (/(?:width|height)\s*:\s*1px/i.test(s) && /overflow\s*:\s*hidden/i.test(s)) ||
    /clip\s*:\s*rect\(/i.test(s) ||
    /clip-path\s*:\s*inset\(\s*50%/i.test(s) ||
    /left\s*:\s*-999\d*px/i.test(s)
  );
}

function isSrOnlyClass(classStr) {
  if (!classStr) return false;
  return /\b(?:sr-only|visually-hidden)\b/i.test(classStr);
}

export function nodeHasType(node, typeName) {
  if (!node || typeof node !== 'object') return false;
  const t = node['@type'];
  if (typeof t === 'string') return t === typeName;
  if (Array.isArray(t)) return t.includes(typeName);
  return false;
}

function flattenJsonLdNodeList(parsed) {
  const nodes = [];
  const seen = new Set();
  const rootContext = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? parsed['@context']
    : undefined;

  function walk(item, inheritedContext) {
    if (!item || typeof item !== 'object') return;
    if (Array.isArray(item)) {
      for (const el of item) walk(el, inheritedContext);
      return;
    }
    if (seen.has(item)) return;
    seen.add(item);

    const ctx = item['@context'] || inheritedContext;
    if (item['@type']) {
      nodes.push({ ...item, _context: ctx });
    }
    if (Array.isArray(item['@graph'])) {
      for (const g of item['@graph']) walk(g, ctx);
    }
    // Also inspect nested object properties (e.g., mainEntity, breadcrumb, author, publisher, itemListElement)
    for (const [k, v] of Object.entries(item)) {
      if (k === '@graph' || k === '@context') continue;
      if (v && typeof v === 'object') {
        walk(v, ctx);
      }
    }
  }

  walk(parsed, rootContext);
  return nodes;
}

/**
 * Stateful HTML document scanner tracking <noscript>, <script>, <style>, <template>,
 * comments, [hidden], aria-hidden="true", inline display:none/visibility:hidden,
 * landmarks (<header>, <nav>, <main>, <footer>), and #site-navbar/#site-footer shells.
 */
export function parseHtmlDocument(html) {
  const raw = String(html || '');
  const stack = [];

  let htmlLang = '';
  const titles = [];
  const metas = [];
  const links = [];
  const headings = [];
  const anchors = [];
  const images = [];
  const scripts = [];
  const styles = [];
  const inputs = [];
  const labels = [];
  const jsonLdBlocks = [];
  const jsonLdNodes = [];
  const breadcrumbItems = [];
  const nonScriptVisibleChunks = [];
  const nonScriptMainChunks = [];
  const nonScriptAllBodyChunks = [];
  const inlineScriptChunks = [];

  let siteNavbarEmpty = null;
  let siteFooterEmpty = null;
  let mainCount = 0;
  let hasMain = false;
  let hasHeader = false;
  let hasFooter = false;
  let hasNav = false;

  // Active capture buffers for elements whose inner text we collect
  let titleBuf = null;
  let rawTextElem = null; // { tag, attrs, buf } for script/style/textarea
  const headingStack = [];
  const anchorStack = [];
  const labelStack = [];
  const breadcrumbTrailStack = [];
  const pictureStack = [];
  let navbarHostDepth = -1;
  let navbarHasContent = false;
  let footerHostDepth = -1;
  let footerHasContent = false;

  const isIn = (tagName) => stack.some((f) => f.tag === tagName);
  const isHiddenNow = () => stack.some((f) => f.hidden);
  const isSrClippedNow = () => stack.some((f) => f.srClipped);
  const isBreadcrumbNow = () => stack.some((f) => f.isBreadcrumb);

  let i = 0;
  const len = raw.length;

  while (i < len) {
    // Inside raw text element (<script>, <style>, <textarea>)
    if (rawTextElem) {
      const closeTag = `</${rawTextElem.tag}`;
      const lowerRest = raw.slice(i).toLowerCase();
      const closeIdx = lowerRest.indexOf(closeTag);
      if (closeIdx === -1) {
        rawTextElem.buf += raw.slice(i);
        i = len;
        break;
      }
      const endGt = raw.indexOf('>', i + closeIdx);
      if (endGt === -1) {
        rawTextElem.buf += raw.slice(i);
        i = len;
        break;
      }
      rawTextElem.buf += raw.slice(i, i + closeIdx);
      const content = rawTextElem.buf;
      if (rawTextElem.tag === 'script') {
        const type = (rawTextElem.attrs.type || '').toLowerCase();
        scripts.push({
          src: rawTextElem.attrs.src || '',
          type,
          async: Object.prototype.hasOwnProperty.call(rawTextElem.attrs, 'async'),
          defer: Object.prototype.hasOwnProperty.call(rawTextElem.attrs, 'defer'),
          inlineContent: rawTextElem.attrs.src ? '' : content,
        });
        if (type.split(';')[0].trim() === 'application/ld+json') {
          const idx = jsonLdBlocks.length;
          try {
            const parsed = JSON.parse(content.trim());
            jsonLdBlocks.push({ index: idx, raw: content, parsed, parseError: null });
            jsonLdNodes.push(...flattenJsonLdNodeList(parsed));
          } catch (err) {
            jsonLdBlocks.push({ index: idx, raw: content, parsed: null, parseError: err.message });
          }
        } else if (!rawTextElem.attrs.src && content.trim()) {
          inlineScriptChunks.push(content);
        }
      } else if (rawTextElem.tag === 'style') {
        styles.push(content);
      }
      rawTextElem = null;
      i = endGt + 1;
      continue;
    }

    const lt = raw.indexOf('<', i);
    if (lt === -1) {
      const text = raw.slice(i);
      handleText(text);
      break;
    }
    if (lt > i) {
      handleText(raw.slice(i, lt));
    }

    // Comment <!-- ... -->
    if (raw.startsWith('<!--', lt)) {
      const endComment = raw.indexOf('-->', lt + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }

    // Doctype or processing instruction
    if (raw.startsWith('<!', lt) || raw.startsWith('<?', lt)) {
      const endDecl = raw.indexOf('>', lt + 2);
      i = endDecl === -1 ? len : endDecl + 1;
      continue;
    }

    // Find end of tag (respecting quotes)
    const tagEnd = findTagEnd(raw, lt + 1);
    if (tagEnd === -1) {
      break;
    }

    const inside = raw.slice(lt + 1, tagEnd).trim();
    i = tagEnd + 1;

    if (!inside) continue;

    // Closing tag
    if (inside.startsWith('/')) {
      const closeName = inside.slice(1).trim().split(/\s+/)[0].toLowerCase();
      if (closeName === 'title' && !isIn('svg') && !isIn('template') && !isIn('noscript') && titleBuf !== null) {
        titles.push(collapseWhitespace(titleBuf));
        titleBuf = null;
      }
      // Pop stack up to matching tag
      let popIdx = -1;
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === closeName) {
          popIdx = k;
          break;
        }
      }
      if (popIdx !== -1) {
        while (stack.length > popIdx) {
          const frame = stack.pop();
          if (navbarHostDepth === stack.length) {
            siteNavbarEmpty = !navbarHasContent;
            navbarHostDepth = -1;
          }
          if (footerHostDepth === stack.length) {
            siteFooterEmpty = !footerHasContent;
            footerHostDepth = -1;
          }
          if (/^h[1-6]$/.test(frame.tag) && headingStack.length) {
            const h = headingStack.pop();
            headings.push({
              level: h.level,
              text: collapseWhitespace(h.buf),
              id: h.attrs.id || '',
              className: h.attrs.class || '',
              inNoscript: h.inNoscript,
              inTemplate: h.inTemplate,
              isHidden: h.isHidden,
              isSrClipped: h.isSrClipped,
            });
          }
          if (frame.tag === 'a' && anchorStack.length) {
            const a = anchorStack.pop();
            anchors.push({
              href: a.attrs.href || '',
              text: collapseWhitespace(a.buf),
              ariaLabel: a.attrs['aria-label'] || '',
              rel: a.attrs.rel || '',
              inHeader: a.inHeader,
              inFooter: a.inFooter,
              inNav: a.inNav,
              inMain: a.inMain,
              inNoscript: a.inNoscript,
              inTemplate: a.inTemplate,
              isHidden: a.isHidden,
              isBreadcrumb: a.isBreadcrumb,
            });
          }
          if (frame.tag === 'label' && labelStack.length) {
            const l = labelStack.pop();
            labels.push({
              forAttr: l.attrs.for || '',
              text: collapseWhitespace(l.buf),
            });
          }
          if (frame.tag === 'picture' && pictureStack.length) {
            pictureStack.pop();
          }
          if (frame.isBreadcrumbItem && breadcrumbTrailStack.length) {
            const b = breadcrumbTrailStack.pop();
            const txt = collapseWhitespace(b.buf);
            if (!b.suppressed && txt && !/^[/›»>|•]+$/.test(txt)) {
              breadcrumbItems.push({
                name: txt,
                href: b.href || '',
              });
            }
          }
        }
      }
      continue;
    }

    // Opening or self-closing tag
    const selfClosing = inside.endsWith('/');
    const cleanInside = selfClosing ? inside.slice(0, -1).trim() : inside;
    const spaceIdx = cleanInside.search(/\s/);
    const tagName = (spaceIdx === -1 ? cleanInside : cleanInside.slice(0, spaceIdx)).toLowerCase();
    const attrStr = spaceIdx === -1 ? '' : cleanInside.slice(spaceIdx + 1);
    const attrs = parseAttributes(attrStr);

    if (navbarHostDepth !== -1 && stack.length > navbarHostDepth) navbarHasContent = true;
    if (footerHostDepth !== -1 && stack.length > footerHostDepth) footerHasContent = true;

    if (tagName === 'html' && attrs.lang && !htmlLang) {
      htmlLang = attrs.lang.trim();
    }
    if (tagName === 'meta') {
      metas.push({
        name: (attrs.name || '').toLowerCase(),
        property: (attrs.property || '').toLowerCase(),
        content: attrs.content ?? '',
        charset: attrs.charset || '',
        httpEquiv: (attrs['http-equiv'] || '').toLowerCase(),
      });
    }
    if (tagName === 'link') {
      links.push({
        rel: (attrs.rel || '').toLowerCase(),
        href: attrs.href || '',
        type: (attrs.type || '').toLowerCase(),
        title: attrs.title || '',
        sizes: attrs.sizes || '',
        as: attrs.as || '',
        hreflang: (attrs.hreflang || '').toLowerCase(),
      });
    }
    if (tagName === 'source' && pictureStack.length > 0) {
      const srcsetRaw = attrs.srcset || '';
      const urls = srcsetRaw
        .split(',')
        .map((part) => part.trim().split(/\s+/)[0])
        .filter(Boolean);
      if (urls.length) {
        pictureStack[pictureStack.length - 1].push({
          srcset: srcsetRaw,
          urls,
          type: (attrs.type || '').toLowerCase(),
        });
      }
    }
    if (tagName === 'img') {
      const ownHidden =
        Object.prototype.hasOwnProperty.call(attrs, 'hidden') ||
        (attrs['aria-hidden'] || '').toLowerCase() === 'true' ||
        styleHidesElement(attrs.style);
      const pictureSources = pictureStack.length > 0
        ? pictureStack[pictureStack.length - 1].map((s) => ({ ...s, urls: [...s.urls] }))
        : [];
      images.push({
        src: attrs.src || '',
        srcset: attrs.srcset || '',
        pictureSources,
        alt: attrs.alt ?? '',
        hasAltAttr: Object.prototype.hasOwnProperty.call(attrs, 'alt'),
        width: attrs.width || '',
        height: attrs.height || '',
        loading: (attrs.loading || '').toLowerCase(),
        decoding: (attrs.decoding || '').toLowerCase(),
        fetchpriority: (attrs.fetchpriority || '').toLowerCase(),
        inNoscript: isIn('noscript'),
        inTemplate: isIn('template'),
        isHidden: isHiddenNow() || ownHidden,
      });
    }
    if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
      inputs.push({
        tag: tagName,
        id: attrs.id || '',
        name: attrs.name || '',
        type: (attrs.type || '').toLowerCase(),
        required: Object.prototype.hasOwnProperty.call(attrs, 'required'),
        ariaHidden: (attrs['aria-hidden'] || '').toLowerCase() === 'true',
      });
    }

    if ((tagName === 'script' || tagName === 'style' || tagName === 'textarea') && !selfClosing) {
      rawTextElem = { tag: tagName, attrs, buf: '' };
      continue;
    }

    if (VOID_ELEMENTS.has(tagName) || selfClosing) {
      continue;
    }

    if (tagName === 'title' && !isIn('svg') && !isIn('template') && !isIn('noscript')) {
      titleBuf = '';
    }

    const ownHidden =
      Object.prototype.hasOwnProperty.call(attrs, 'hidden') ||
      (attrs['aria-hidden'] || '').toLowerCase() === 'true' ||
      styleHidesElement(attrs.style);
    const ownSrClipped = styleIsSrClipped(attrs.style) || isSrOnlyClass(attrs.class);
    const isBreadcrumbContainer =
      (tagName === 'nav' && /breadcrumb/i.test(attrs['aria-label'] || '')) ||
      (['nav', 'ol', 'ul', 'div'].includes(tagName) && /\bbreadcrumbs?\b/i.test(attrs.class || ''));

    const inBreadcrumbParent = isBreadcrumbNow();
    const isBreadcrumbEligibleTag =
      tagName === 'a' || tagName === 'span' || (tagName === 'li' && !isBreadcrumbContainer);
    const isBreadcrumbItem =
      inBreadcrumbParent && isBreadcrumbEligibleTag && !ownHidden && !isHiddenNow();

    if (tagName === 'main' && !isIn('noscript') && !isIn('template')) {
      mainCount++;
      hasMain = true;
    }
    if (tagName === 'header') hasHeader = true;
    if (tagName === 'footer') hasFooter = true;
    if (tagName === 'nav') hasNav = true;

    const frame = {
      tag: tagName,
      hidden: ownHidden,
      srClipped: ownSrClipped,
      isBreadcrumb: isBreadcrumbContainer,
      isBreadcrumbItem: false,
    };

    if (tagName === 'picture') {
      pictureStack.push([]);
    }

    if (attrs.id === 'site-navbar' && navbarHostDepth === -1) {
      navbarHostDepth = stack.length;
      navbarHasContent = false;
    }
    if (attrs.id === 'site-footer' && footerHostDepth === -1) {
      footerHostDepth = stack.length;
      footerHasContent = false;
    }

    stack.push(frame);

    if (/^h[1-6]$/.test(tagName)) {
      headingStack.push({
        level: Number(tagName[1]),
        attrs,
        buf: '',
        inNoscript: isIn('noscript'),
        inTemplate: isIn('template'),
        isHidden: isHiddenNow(),
        isSrClipped: isSrClippedNow(),
      });
    }
    if (tagName === 'a') {
      anchorStack.push({
        attrs,
        buf: '',
        inHeader: isIn('header'),
        inFooter: isIn('footer'),
        inNav: isIn('nav'),
        inMain: isIn('main'),
        inNoscript: isIn('noscript'),
        inTemplate: isIn('template'),
        isHidden: isHiddenNow(),
        isBreadcrumb: inBreadcrumbParent,
      });
      if (isBreadcrumbItem) {
        // Suppress enclosing <li> or <span> item so <li><a ...>Home</a></li> or <span><a ...>Home</a></span> is not double-counted
        for (const item of breadcrumbTrailStack) {
          if (item.tag === 'li' || item.tag === 'span') item.suppressed = true;
        }
        frame.isBreadcrumbItem = true;
        breadcrumbTrailStack.push({
          tag: 'a',
          href: attrs.href || '',
          buf: '',
          suppressed: false,
        });
      }
    }
    if (tagName === 'label') {
      labelStack.push({ attrs, buf: '' });
    }
    if (isBreadcrumbItem && tagName !== 'a') {
      // Handle current page breadcrumb <span> or <li> without nested <a>
      // Only push if not already inside an <a>; if inside <li> or <span>, suppress parent to avoid double-counting
      if (!isIn('a')) {
        if (tagName === 'span') {
          for (const item of breadcrumbTrailStack) {
            if (item.tag === 'li' || item.tag === 'span') item.suppressed = true;
          }
        }
        frame.isBreadcrumbItem = true;
        breadcrumbTrailStack.push({ tag: tagName, href: '', buf: '', suppressed: false });
      }
    }
  }

  function handleText(chunk) {
    if (!chunk) return;
    if (titleBuf !== null) titleBuf += chunk;
    for (const h of headingStack) h.buf += chunk;
    for (const a of anchorStack) a.buf += chunk;
    for (const l of labelStack) l.buf += chunk;
    if (!isHiddenNow()) {
      for (const b of breadcrumbTrailStack) b.buf += chunk;
    }

    const trimmed = chunk.trim();
    if (trimmed) {
      if (navbarHostDepth !== -1) navbarHasContent = true;
      if (footerHostDepth !== -1) footerHasContent = true;
    }

    if (isIn('body') && !isIn('noscript') && !isIn('template')) {
      nonScriptAllBodyChunks.push(chunk);
      if (!isHiddenNow()) {
        nonScriptVisibleChunks.push(chunk);
        if (isIn('main')) {
          nonScriptMainChunks.push(chunk);
        }
      }
    }
  }

  const visibleBodyText = collapseWhitespace(nonScriptVisibleChunks.join(' '));
  const mainBodyText = collapseWhitespace(nonScriptMainChunks.join(' '));
  const rawBodyText = collapseWhitespace(nonScriptAllBodyChunks.join(' '));
  const inlineScriptText = inlineScriptChunks.join('\n');
  const words = visibleBodyText ? visibleBodyText.split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w)) : [];

  const visibleHeadings = headings.filter((h) => !h.inNoscript && !h.inTemplate && !h.isHidden);
  const hreflangLinks = links.filter((l) => Boolean(l.hreflang));
  const externalScripts = scripts.filter((s) => Boolean(s.src));

  return {
    htmlLang,
    titles,
    title: titles[0] || '',
    metas,
    links,
    hreflangLinks,
    headings,
    visibleHeadings,
    anchors,
    breadcrumbItems,
    images,
    scripts,
    externalScripts,
    styles,
    inputs,
    labels,
    jsonLdBlocks,
    jsonLdNodes,
    visibleBodyText,
    mainBodyText,
    rawBodyText,
    inlineScriptText,
    wordCount: words.length,
    siteNavbarEmpty,
    siteFooterEmpty,
    mainCount,
    hasMain,
    hasHeader,
    hasFooter,
    hasNav,
  };
}

function findTagEnd(str, start) {
  let quote = null;
  for (let i = start; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') return i;
    }
  }
  return -1;
}

/**
 * Parses XML sitemap (<urlset>) entries.
 */
export function parseSitemapXml(xml) {
  const raw = String(xml || '');
  const isValidRoot = /<urlset\b[^>]*>/i.test(raw) && /<\/urlset>/i.test(raw);
  const urls = [];
  const seen = new Set();
  const duplicates = [];

  const urlBlockRe = /<url\b[^>]*>([\s\S]*?)<\/url>/gi;
  let m;
  while ((m = urlBlockRe.exec(raw)) !== null) {
    const block = m[1];
    const locMatch = block.match(/<loc\b[^>]*>([\s\S]*?)<\/loc>/i);
    const lastmodMatch = block.match(/<lastmod\b[^>]*>([\s\S]*?)<\/lastmod>/i);
    const changefreqMatch = block.match(/<changefreq\b[^>]*>([\s\S]*?)<\/changefreq>/i);
    const priorityMatch = block.match(/<priority\b[^>]*>([\s\S]*?)<\/priority>/i);
    const loc = locMatch ? decodeHtmlEntities(locMatch[1].trim()) : '';
    if (loc) {
      if (seen.has(loc)) duplicates.push(loc);
      seen.add(loc);
    }
    urls.push({
      loc,
      lastmod: lastmodMatch ? lastmodMatch[1].trim() : '',
      changefreq: changefreqMatch ? changefreqMatch[1].trim() : '',
      priority: priorityMatch ? priorityMatch[1].trim() : '',
    });
  }

  return { isValidRoot, urls, duplicates };
}

/**
 * Parses robots.txt per RFC 9309 (per-agent group matching, longest-path-wins).
 */
export function parseRobotsTxt(text) {
  const lines = String(text || '').split(/\r?\n/);
  const groups = [];
  const sitemaps = [];
  let currentGroup = null;
  let sawRuleInCurrentGroup = false;

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const directive = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (directive === 'sitemap') {
      if (value) sitemaps.push(value);
      continue;
    }

    if (directive === 'user-agent') {
      if (!currentGroup || sawRuleInCurrentGroup) {
        currentGroup = { agents: [], rules: [] };
        groups.push(currentGroup);
        sawRuleInCurrentGroup = false;
      }
      if (value) currentGroup.agents.push(value.toLowerCase());
      continue;
    }

    if ((directive === 'allow' || directive === 'disallow') && currentGroup) {
      sawRuleInCurrentGroup = true;
      currentGroup.rules.push({ type: directive, path: value });
    }
  }

  function matchPattern(pattern, targetPath) {
    if (!pattern) return false;
    // RFC 9309 wildcard * and $ end anchor
    let regexSrc = '^';
    for (let i = 0; i < pattern.length; i++) {
      const ch = pattern[i];
      if (ch === '*') {
        regexSrc += '.*';
      } else if (ch === '$' && i === pattern.length - 1) {
        regexSrc += '$';
      } else {
        regexSrc += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }
    }
    try {
      return new RegExp(regexSrc).test(targetPath);
    } catch {
      return targetPath.startsWith(pattern);
    }
  }

  function isAllowed(userAgent, targetPath) {
    const ua = String(userAgent || '*').toLowerCase();
    // Per RFC 9309: match specific product token groups first; only fall back to '*' if none match.
    const specificRules = [];
    const wildcardRules = [];
    for (const g of groups) {
      const hasWildcard = g.agents.includes('*');
      const hasSpecific = g.agents.some((a) => a !== '*' && (ua === a || ua.includes(a)));
      if (hasSpecific) specificRules.push(...g.rules);
      else if (hasWildcard) wildcardRules.push(...g.rules);
    }
    const activeRules = specificRules.length ? specificRules : wildcardRules;
    if (!activeRules.length) return true;

    let bestLen = -1;
    let bestAllow = true;
    for (const r of activeRules) {
      if (!r.path) continue; // Empty Disallow allows everything
      if (matchPattern(r.path, targetPath)) {
        const len = r.path.length;
        if (len > bestLen || (len === bestLen && r.type === 'allow')) {
          bestLen = len;
          bestAllow = r.type === 'allow';
        }
      }
    }
    return bestAllow;
  }

  return { groups, sitemaps, isAllowed };
}

/**
 * Evaluates HTTP Accept header per RFC 9110 q= quality weights.
 * Returns true iff text/markdown is explicitly requested with q > 0 and strictly/equally preferred over text/html.
 */
export function wantsMarkdownSpec(acceptHeader) {
  if (!acceptHeader) return false;
  const parts = String(acceptHeader).split(',').map((s) => s.trim()).filter(Boolean);
  let mdQ = 0;
  let mdOrder = Number.POSITIVE_INFINITY;
  let htmlQ = 0;
  let htmlOrder = Number.POSITIVE_INFINITY;

  parts.forEach((part, idx) => {
    const segments = part.split(';').map((s) => s.trim());
    const media = (segments[0] || '').toLowerCase();
    let q = 1.0;
    for (let j = 1; j < segments.length; j++) {
      const kv = segments[j].split('=');
      if (kv.length === 2 && kv[0].trim().toLowerCase() === 'q') {
        const parsed = Number.parseFloat(kv[1].trim());
        q = Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0;
      }
    }
    if (media === 'text/markdown') {
      if (q > mdQ || (q === mdQ && idx < mdOrder)) {
        mdQ = q;
        mdOrder = idx;
      }
    } else if (media === 'text/html') {
      if (q > htmlQ || (q === htmlQ && idx < htmlOrder)) {
        htmlQ = q;
        htmlOrder = idx;
      }
    }
  });

  if (mdQ <= 0) return false;
  if (htmlQ <= 0) return true;
  if (mdQ > htmlQ) return true;
  if (mdQ < htmlQ) return false;
  return mdOrder < htmlOrder;
}

/**
 * Parses Content-Security-Policy header(s) into { [directive]: string[] }.
 * Handles comma-joined multiple Content-Security-Policy headers (Fetch Headers.get)
 * by splitting policies on ',' first and applying W3C CSP Level 3 first-wins per policy.
 * Exposes non-enumerable `policies` array with each policy's own directive map.
 */
export function parseCsp(header) {
  const directives = {};
  const policies = [];
  if (header) {
    for (const rawPolicy of String(header).split(',')) {
      const policy = {};
      let hasDirective = false;
      for (const part of rawPolicy.split(';')) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        const tokens = trimmed.split(/\s+/);
        const name = tokens[0].toLowerCase();
        if (name === '__proto__' || name === 'constructor' || name === 'prototype') continue;
        hasDirective = true;
        if (!Object.prototype.hasOwnProperty.call(policy, name)) {
          policy[name] = tokens.slice(1);
        }
      }
      if (!hasDirective) continue;
      policies.push(policy);
      for (const [name, values] of Object.entries(policy)) {
        if (!Object.prototype.hasOwnProperty.call(directives, name)) {
          directives[name] = [...values];
        } else {
          for (const val of values) {
            if (!directives[name].includes(val)) {
              directives[name].push(val);
            }
          }
        }
      }
    }
  }
  Object.defineProperty(directives, 'policies', {
    value: policies,
    enumerable: false,
    configurable: true,
  });
  return directives;
}

const CSP_DIRECTIVE_FALLBACKS = {
  'script-src': ['default-src'],
  'script-src-elem': ['script-src', 'default-src'],
  'script-src-attr': ['script-src', 'default-src'],
  'style-src': ['default-src'],
  'style-src-elem': ['style-src', 'default-src'],
  'style-src-attr': ['style-src', 'default-src'],
  'connect-src': ['default-src'],
  'img-src': ['default-src'],
  'font-src': ['default-src'],
  'object-src': ['default-src'],
  'media-src': ['default-src'],
  'manifest-src': ['default-src'],
  'child-src': ['default-src'],
  'frame-src': ['child-src', 'default-src'],
  'worker-src': ['child-src', 'script-src', 'default-src'],
};

/**
 * Resolves the effective token list for `directive` within a single CSP policy
 * per W3C CSP Level 3 fetch-directive fallback rules.
 * Returns `null` if neither the directive nor its fallbacks are defined in `policy`.
 */
export function getEffectiveCspDirective(policy, directive) {
  if (!policy || typeof policy !== 'object') return null;
  const name = String(directive || '').toLowerCase();
  const chain = [name, ...(CSP_DIRECTIVE_FALLBACKS[name] || [])];
  for (const candidate of chain) {
    if (Object.prototype.hasOwnProperty.call(policy, candidate)) {
      return policy[candidate];
    }
  }
  return null;
}

function cspDirectiveBlocksAll(tokens) {
  if (!Array.isArray(tokens)) return false;
  if (tokens.length === 0) return true;
  return tokens.every((t) => String(t).toLowerCase() === "'none'");
}

function cspTokensAllowHost(tokens, targetHost, { targetProtocol = 'https:', allowWildcard = true } = {}) {
  if (!Array.isArray(tokens) || cspDirectiveBlocksAll(tokens)) return false;
  const wantHost = String(targetHost || '').toLowerCase();
  const wantProto = String(targetProtocol || 'https:').toLowerCase();
  return tokens.some((raw) => {
    const t = String(raw || '').trim().toLowerCase();
    if (!t || t.startsWith("'")) return false;
    if (allowWildcard && (t === '*' || t === wantProto)) return true;
    const schemeMatch = t.match(/^([a-z][a-z0-9+.-]*):\/\//);
    if (schemeMatch && `${schemeMatch[1]}:` !== wantProto) return false;
    const rest = schemeMatch ? t.slice(schemeMatch[0].length) : t;
    const host = rest.split('/')[0].split(':')[0];
    return host === wantHost;
  });
}

function cspTokensAllowKeyword(tokens, keyword, { allowWildcard = false } = {}) {
  if (!Array.isArray(tokens) || cspDirectiveBlocksAll(tokens)) return false;
  const want = String(keyword || '').toLowerCase();
  return tokens.some((raw) => {
    const t = String(raw || '').trim().toLowerCase();
    return t === want || (allowWildcard && t === '*');
  });
}

/**
 * Evaluates W3C CSP Level 3 multi-policy intersection for a required allowance.
 * Requires `csp.policies.length >= 1`, every constraining policy's effective directive
 * to allow the target, and at least one policy to explicitly grant the target.
 */
export function cspAllowsToken(csp, directive, tokenOrHost, { type = 'keyword', targetProtocol = 'https:' } = {}) {
  const policies = csp?.policies;
  if (!Array.isArray(policies) || policies.length === 0) return false;

  let sawConstrainingPolicy = false;
  let sawExplicitMatch = false;

  for (const policy of policies) {
    const effective = getEffectiveCspDirective(policy, directive);
    if (effective === null) continue;
    sawConstrainingPolicy = true;

    if (type === 'host') {
      if (!cspTokensAllowHost(effective, tokenOrHost, { targetProtocol, allowWildcard: true })) {
        return false;
      }
      if (cspTokensAllowHost(effective, tokenOrHost, { targetProtocol, allowWildcard: false })) {
        sawExplicitMatch = true;
      }
    } else {
      if (!cspTokensAllowKeyword(effective, tokenOrHost, { allowWildcard: true })) {
        return false;
      }
      if (cspTokensAllowKeyword(effective, tokenOrHost, { allowWildcard: false })) {
        sawExplicitMatch = true;
      }
    }
  }

  return sawConstrainingPolicy && sawExplicitMatch;
}

/**
 * Evaluates W3C CSP Level 3 multi-policy intersection for a `'none'` restriction.
 * Returns `true` iff at least one policy effectively blocks `directive`.
 */
export function cspBlocksDirective(csp, directive) {
  const policies = csp?.policies;
  if (!Array.isArray(policies) || policies.length === 0) return false;
  return policies.some((policy) => {
    const effective = getEffectiveCspDirective(policy, directive);
    return effective !== null && cspDirectiveBlocksAll(effective);
  });
}

/**
 * Checks whether a comma-separated HTTP `Vary` header includes `token` as an exact
 * case-insensitive header-name token (avoiding `\baccept\b` matching `Accept-Encoding`).
 */
export function hasVaryToken(varyHeader, token) {
  const want = String(token || '').trim().toLowerCase();
  if (!varyHeader || !want) return false;
  return String(varyHeader)
    .split(',')
    .some((part) => part.trim().toLowerCase() === want);
}

/**
 * Checks sequential heading hierarchy (must start with H1 and step down by at most 1 level).
 */
export function validateHeadingSequence(visibleHeadings) {
  const errors = [];
  if (!visibleHeadings.length) {
    errors.push('No visible headings found outside <noscript>/[hidden].');
    return errors;
  }
  if (visibleHeadings[0].level !== 1) {
    errors.push(`First visible heading is <h${visibleHeadings[0].level}> ("${visibleHeadings[0].text}"), expected <h1>.`);
  }
  for (let i = 1; i < visibleHeadings.length; i++) {
    const prev = visibleHeadings[i - 1].level;
    const curr = visibleHeadings[i].level;
    if (curr > prev + 1) {
      errors.push(`Skipped heading level: <h${prev}> ("${visibleHeadings[i - 1].text}") -> <h${curr}> ("${visibleHeadings[i].text}").`);
    }
  }
  return errors;
}

/**
 * Extracts all @type strings from a flattened JSON-LD node list (and nested objects).
 */
export function collectJsonLdTypes(jsonLdBlocks) {
  const types = new Set();
  function walk(obj) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (const el of obj) walk(el);
      return;
    }
    const t = obj['@type'];
    if (typeof t === 'string') types.add(t);
    else if (Array.isArray(t)) {
      for (const item of t) if (typeof item === 'string') types.add(item);
    }
    for (const v of Object.values(obj)) {
      if (v && typeof v === 'object') walk(v);
    }
  }
  for (const block of jsonLdBlocks) {
    if (block.parsed) walk(block.parsed);
  }
  return types;
}

/**
 * Scans HTML visible/raw body, inline UI scripts, JSON-LD, Markdown, or API JSON for banned fabrications & UI leaks.
 */
export function detectFabrications({
  visibleText = '',
  rawBodyText = '',
  inlineScriptText = '',
  jsonLdBlocks = [],
  markdownText = '',
  jsonText = '',
}) {
  const violations = [];

  // 1. JSON-LD deep inspection for banned keys and banned @types
  function inspectJsonLd(obj, path = '$') {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      obj.forEach((el, idx) => inspectJsonLd(el, `${path}[${idx}]`));
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      const lowerK = k.toLowerCase();
      if (BANNED_JSONLD_KEYS.has(lowerK)) {
        violations.push({
          code: 'BANNED_JSONLD_KEY',
          message: `Banned JSON-LD property "${k}" at ${path}`,
          match: k,
        });
      }
      if (k === '@type') {
        const list = Array.isArray(v) ? v : [v];
        for (const t of list) {
          if (typeof t === 'string' && BANNED_JSONLD_TYPES.has(t.toLowerCase())) {
            violations.push({
              code: 'BANNED_JSONLD_TYPE',
              message: `Banned JSON-LD @type "${t}" at ${path}`,
              match: t,
            });
          }
        }
      }
      if (v && typeof v === 'object') {
        inspectJsonLd(v, `${path}.${k}`);
      }
    }
  }

  for (const block of jsonLdBlocks) {
    if (block.parsed) inspectJsonLd(block.parsed, `jsonld[${block.index}]`);
  }

  function collectJsonLdStrings(obj, out = []) {
    if (typeof obj === 'string') {
      const trimmed = obj.trim();
      if (trimmed) out.push(trimmed);
      return out;
    }
    if (!obj || typeof obj !== 'object') return out;
    if (Array.isArray(obj)) {
      for (const el of obj) collectJsonLdStrings(el, out);
      return out;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (k === '@context' || k === '@id') continue;
      collectJsonLdStrings(v, out);
    }
    return out;
  }

  const jsonLdText = jsonLdBlocks
    .filter((b) => b && b.parsed)
    .flatMap((b) => collectJsonLdStrings(b.parsed))
    .join('\n');

  // 2. Copy fabrication checks across text surfaces
  const textSurfaces = [
    { name: 'visibleText', text: visibleText },
    { name: 'rawBodyText', text: rawBodyText },
    { name: 'jsonLdText', text: jsonLdText },
    { name: 'markdownText', text: markdownText },
    { name: 'jsonText', text: jsonText },
  ];

  const seenCopy = new Set();
  for (const surface of textSurfaces) {
    if (!surface.text) continue;
    for (const rule of BANNED_COPY_PATTERNS) {
      const flags = rule.regex.flags.includes('g') ? rule.regex.flags : `${rule.regex.flags}g`;
      const globalRe = new RegExp(rule.regex.source, flags);
      for (const m of surface.text.matchAll(globalRe)) {
        if (typeof rule.isAllowedMatch === 'function' && rule.isAllowedMatch(surface.text, m)) {
          continue;
        }
        const key = `${rule.code}:${m[0].toLowerCase()}`;
        if (!seenCopy.has(key)) {
          seenCopy.add(key);
          violations.push({
            code: rule.code,
            message: `${rule.label} detected in ${surface.name}: "${m[0]}"`,
            match: m[0],
          });
        }
      }
    }
  }

  // 3. UI vendor leak checks ("via Resend") in visible HTML, raw body, inline UI scripts, or Markdown
  const uiSurfaces = [
    { name: 'visibleText', text: visibleText },
    { name: 'rawBodyText', text: rawBodyText },
    { name: 'inlineScriptText', text: inlineScriptText },
    { name: 'markdownText', text: markdownText },
  ];
  const seenUi = new Set();
  for (const surface of uiSurfaces) {
    if (!surface.text) continue;
    for (const rule of BANNED_UI_LEAK_PATTERNS) {
      const m = surface.text.match(rule.regex);
      if (m) {
        const key = `${rule.code}:${m[0].toLowerCase()}`;
        if (!seenUi.has(key)) {
          seenUi.add(key);
          violations.push({
            code: rule.code,
            message: `${rule.label} detected in ${surface.name}: "${m[0]}"`,
            match: m[0],
          });
        }
      }
    }
  }

  return violations;
}

/**
 * Extracts pixel width and height from PNG, WebP (VP8/VP8L/VP8X), JPEG, or AVIF buffers.
 * Returns { width, height, format } or null if unrecognized.
 */
export function parseImageDimensions(buf) {
  if (!buf || buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return {
      format: 'png',
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }

  // WebP: RIFF....WEBP
  if (
    buf.length >= 30 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { format: 'webp', width: w, height: h };
    }
    if (chunk === 'VP8 ' && buf.length >= 30 && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      return {
        format: 'webp',
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
      };
    }
    if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
      const bits = buf.readUInt32LE(21);
      return {
        format: 'webp',
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
      };
    }
  }

  // JPEG: FF D8
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let pos = 2;
    while (pos + 4 < buf.length) {
      if (buf[pos] !== 0xff) {
        pos++;
        continue;
      }
      while (pos < buf.length && buf[pos] === 0xff) pos++;
      if (pos >= buf.length) break;
      const marker = buf[pos];
      pos++;
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (pos + 2 > buf.length) break;
      const segLen = buf.readUInt16BE(pos);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        if (pos + 7 <= buf.length) {
          return {
            format: 'jpeg',
            height: buf.readUInt16BE(pos + 3),
            width: buf.readUInt16BE(pos + 5),
          };
        }
      }
      if (segLen < 2) break;
      pos += segLen;
    }
  }

  // AVIF ISOBMFF: scan for 'ispe' box (size + 'ispe' + version/flags(4) + width(4) + height(4))
  if (buf.length >= 24 && buf.toString('ascii', 4, 8) === 'ftyp') {
    const idx = buf.indexOf('ispe');
    if (idx >= 4 && idx + 16 <= buf.length) {
      return {
        format: 'avif',
        width: buf.readUInt32BE(idx + 8),
        height: buf.readUInt32BE(idx + 12),
      };
    }
  }

  return null;
}
