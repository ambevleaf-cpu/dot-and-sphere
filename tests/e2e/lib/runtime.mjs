/**
 * Shared runtime bootstrap & cached opaque-box HTTP loader for Tier 1-4 test files.
 * Works both when invoked by tests/e2e/run.mjs (E2E_BASE_URL set) and when invoked
 * directly via `node --test tests/e2e/tiers/*.test.mjs`.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHttpClient } from './http-client.mjs';
import { startLocalServer } from './local-server.mjs';
import { parseHtmlDocument, parseSitemapXml } from './parsers.mjs';
import {
  BLOG_HUB_ROUTES,
  CORE_TRUST_ROUTES,
  FIXED_PAGE_SPECS,
  INDUSTRY_ROUTES,
  SERVICE_ROUTES,
  discoverBlogArticles,
} from './spec.mjs';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

export function createSuiteContext() {
  let ownedServer = null;
  let client = null;
  const pageCache = new Map();
  let blogDiscoveryCache = null;
  let sitemapCache = null;
  let robotsCache = null;

  const envBaseUrl = process.env.E2E_BASE_URL || process.env.BASE_URL;
  const isLoopback = Boolean(
    envBaseUrl && /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/i.test(envBaseUrl)
  );
  const explicitMode = process.env.E2E_MODE;
  if (explicitMode === 'local' && envBaseUrl && !isLoopback) {
    throw new Error(`Unsafe configuration: E2E_MODE=local cannot target non-loopback URL "${envBaseUrl}"`);
  }
  const mode = explicitMode || (envBaseUrl && !isLoopback ? 'live' : 'local');

  async function init() {
    let baseUrl = envBaseUrl;
    if (!baseUrl) {
      ownedServer = await startLocalServer({ rootDir: REPO_ROOT, resendMode: 'unset' });
      baseUrl = ownedServer.origin;
    }
    client = createHttpClient({ baseUrl, mode });
  }

  async function teardown() {
    if (ownedServer) {
      await ownedServer.close();
      ownedServer = null;
    }
  }

  function getClient() {
    if (!client) throw new Error('Suite context not initialized');
    return client;
  }

  function isLocal() {
    return mode === 'local';
  }

  async function fetchHtmlPage(route, { fresh = false } = {}) {
    if (!fresh && pageCache.has(route)) {
      return pageCache.get(route);
    }
    const res = await getClient().getText(route, { Accept: 'text/html' });
    const doc = res.status === 200 || res.status === 404 ? parseHtmlDocument(res.bodyText) : null;
    const entry = { ...res, doc, route };
    if (!fresh) pageCache.set(route, entry);
    return entry;
  }

  async function getSitemap({ fresh = false } = {}) {
    if (!fresh && sitemapCache) return sitemapCache;
    const res = await getClient().getText('/sitemap.xml');
    const parsed = parseSitemapXml(res.bodyText);
    const out = { ...res, parsed };
    if (!fresh) sitemapCache = out;
    return out;
  }

  async function getRobots({ fresh = false } = {}) {
    if (!fresh && robotsCache) return robotsCache;
    const res = await getClient().getText('/robots.txt');
    if (!fresh) robotsCache = res;
    return res;
  }

  async function getBlogDiscovery({ fresh = false } = {}) {
    if (!fresh && blogDiscoveryCache) return blogDiscoveryCache;
    const out = await discoverBlogArticles(getClient(), parseSitemapXml, parseHtmlDocument);
    if (!fresh) blogDiscoveryCache = out;
    return out;
  }

  async function getAllKnownCanonicalRoutes() {
    const discovery = await getBlogDiscovery();
    const fixed = FIXED_PAGE_SPECS.map((s) => s.route);
    return {
      fixed,
      articles: discovery.articles,
      all: [...fixed, ...discovery.articles],
      discovery,
    };
  }

  return {
    init,
    teardown,
    getClient,
    isLocal,
    mode,
    fetchHtmlPage,
    getSitemap,
    getRobots,
    getBlogDiscovery,
    getAllKnownCanonicalRoutes,
    FIXED_PAGE_SPECS,
    CORE_TRUST_ROUTES,
    SERVICE_ROUTES,
    INDUSTRY_ROUTES,
    BLOG_HUB_ROUTES,
  };
}
