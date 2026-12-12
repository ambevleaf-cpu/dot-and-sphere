/**
 * Ephemeral local HTTP server emulating Vercel static + Routing Middleware (proxy.js)
 * + Web Request/Response Serverless Functions (api/*.js) + vercel.json config.
 *
 * Dynamically reads vercel.json on startup (never hardcodes future M1/M4 rules)
 * so mid-project gaps fail authentically instead of producing false passes.
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

let serverCounter = 0;

/**
 * Compiles Vercel source route pattern (e.g. "/(.*)", "/images/(.*)", "/services/:slug",
 * "/blog/:path*", "/.well-known/api-catalog") into { regex, paramNames }.
 */
export function compileVercelPattern(pattern) {
  const paramNames = [];
  let regexStr = '^';
  let i = 0;

  while (i < pattern.length) {
    if (pattern.startsWith('(.*)', i)) {
      paramNames.push('0');
      regexStr += '(.*)';
      i += 4;
      continue;
    }
    if (pattern[i] === ':') {
      const m = pattern.slice(i).match(/^:([a-zA-Z0-9_]+)(\*)?/);
      if (m) {
        paramNames.push(m[1]);
        regexStr += m[2] ? '(.*)' : '([^/]+)';
        i += m[0].length;
        continue;
      }
    }
    if (pattern[i] === '(') {
      // Preserve explicit regex group like ((?!api/).*)
      let depth = 0;
      let j = i;
      while (j < pattern.length) {
        if (pattern[j] === '\\') {
          j += 2;
          continue;
        }
        if (pattern[j] === '(') depth++;
        else if (pattern[j] === ')') {
          depth--;
          if (depth === 0) {
            j++;
            break;
          }
        }
        j++;
      }
      regexStr += pattern.slice(i, j);
      i = j;
      continue;
    }
    const ch = pattern[i];
    regexStr += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    i++;
  }
  regexStr += '$';
  return { regex: new RegExp(regexStr), paramNames };
}

function applyDestination(destination, match, paramNames) {
  let out = destination;
  paramNames.forEach((name, idx) => {
    const val = match[idx + 1] ?? '';
    out = out.replaceAll(`:${name}*`, val).replaceAll(`:${name}`, val);
  });
  return out;
}

async function fileExists(absPath) {
  try {
    const st = await fs.stat(absPath);
    return st.isFile();
  } catch {
    return false;
  }
}

async function readFileWithRetry(absPath, encoding, { retries = 2, delayMs = 20, nonEmpty = false } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const data = encoding ? await fs.readFile(absPath, encoding) : await fs.readFile(absPath);
      if (nonEmpty && data.length === 0 && attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      return data;
    } catch (err) {
      lastErr = err;
      if ((err?.code === 'EBUSY' || err?.code === 'EAGAIN' || err?.code === 'EPERM') && attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

function safeResolveUnderRoot(rootDir, relPath) {
  const cleaned = relPath.replace(/^\/+/, '');
  const abs = path.resolve(rootDir, cleaned);
  const normRoot = path.resolve(rootDir);
  if (abs !== normRoot && !abs.startsWith(normRoot + path.sep)) {
    return null;
  }
  return abs;
}

async function toWebRequest(req, origin) {
  const url = new URL(req.url || '/', origin);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) {
      for (const item of v) headers.append(k, item);
    } else if (v !== undefined) {
      headers.set(k, v);
    }
  }
  if (!headers.has('x-forwarded-for') && req.socket?.remoteAddress) {
    headers.set('x-forwarded-for', req.socket.remoteAddress);
  }
  const method = (req.method || 'GET').toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const chunks = [];
  if (hasBody) {
    for await (const chunk of req) chunks.push(chunk);
  }
  const body = hasBody && chunks.length ? Buffer.concat(chunks) : undefined;
  return new Request(url, { method, headers, body });
}

function getVercelHeadersForPath(vercelConfig, pathname) {
  const out = new Headers();
  const rules = Array.isArray(vercelConfig?.headers) ? vercelConfig.headers : [];
  for (const rule of rules) {
    if (!rule?.source || !Array.isArray(rule.headers)) continue;
    const { regex } = compileVercelPattern(rule.source);
    if (regex.test(pathname)) {
      for (const h of rule.headers) {
        if (h?.key && h?.value !== undefined) {
          out.set(h.key, h.value);
        }
      }
    }
  }
  return out;
}

function mergeFinalHeaders({ vercelHeaders, middlewareHeaders, responseHeaders, preserveResponseContentType = false }) {
  const merged = new Headers();
  for (const [k, v] of vercelHeaders.entries()) {
    merged.set(k, v);
  }
  const mergeVary = (val) => {
    const existing = merged.get('vary');
    if (!existing) {
      merged.set('vary', val);
      return;
    }
    const existingTokens = existing.toLowerCase().split(/\s*,\s*/).filter(Boolean);
    const nextTokens = String(val).split(/\s*,\s*/).map((s) => s.trim()).filter(Boolean);
    const combined = [existing];
    for (const tok of nextTokens) {
      if (!existingTokens.includes(tok.toLowerCase())) {
        combined.push(tok);
        existingTokens.push(tok.toLowerCase());
      }
    }
    merged.set('vary', combined.join(', '));
  };
  if (middlewareHeaders) {
    for (const [k, v] of middlewareHeaders.entries()) {
      if (k.toLowerCase() === 'vary') {
        mergeVary(v);
      } else {
        merged.set(k, v);
      }
    }
  }
  if (responseHeaders) {
    for (const [k, v] of responseHeaders.entries()) {
      if (k.toLowerCase().startsWith('x-middleware-')) continue;
      if (k.toLowerCase() === 'content-type') {
        if (preserveResponseContentType || !merged.has('content-type')) {
          merged.set(k, v);
        }
      } else if (k.toLowerCase() === 'vary') {
        mergeVary(v);
      } else {
        merged.set(k, v);
      }
    }
  }
  return merged;
}

async function sendNodeResponse(res, status, headers, bodyBuffer, method = 'GET') {
  const headerObj = {};
  for (const [k, v] of headers.entries()) {
    headerObj[k] = v;
  }
  res.writeHead(status, headerObj);
  if (method === 'HEAD' || !bodyBuffer) {
    res.end();
  } else {
    res.end(bodyBuffer);
  }
}

/**
 * Starts the ephemeral local Vercel emulator server.
 */
export async function startLocalServer({
  rootDir = process.cwd(),
  resendMode = 'unset', // 'unset' | 'mock'
  mockResendStatus = 200,
  port = 0,
} = {}) {
  const instanceId = ++serverCounter;
  const resolvedRoot = path.resolve(rootDir);

  // Save and manage RESEND_API_KEY + globalThis.fetch safely
  const originalResendKey = process.env.RESEND_API_KEY;
  const originalFetch = globalThis.fetch;
  const capturedEmails = [];

  function restoreEnvAndFetch() {
    if (originalResendKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = originalResendKey;
    globalThis.fetch = originalFetch;
  }

  try {
    if (resendMode === 'unset') {
      delete process.env.RESEND_API_KEY;
    } else if (resendMode === 'mock') {
      process.env.RESEND_API_KEY = 're_e2e_local_mock_key';
      globalThis.fetch = async (input, init) => {
        const target =
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.href
              : input?.url || '';
        if (target === 'https://api.resend.com/emails') {
          let parsedBody = null;
          try {
            parsedBody = init?.body ? JSON.parse(String(init.body)) : null;
          } catch {
            parsedBody = String(init?.body || '');
          }
          capturedEmails.push({
            url: target,
            headers: init?.headers || {},
            body: parsedBody,
          });
          if (mockResendStatus >= 400) {
            return new Response(JSON.stringify({ message: 'Mock upstream error' }), {
              status: mockResendStatus,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          return new Response(
            JSON.stringify({ id: `email_mock_${instanceId}_${capturedEmails.length}` }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return originalFetch(input, init);
      };
    }

    // Load vercel.json dynamically
    const vercelRaw = await readFileWithRetry(path.join(resolvedRoot, 'vercel.json'), 'utf8', { nonEmpty: true });
    const vercelConfig = JSON.parse(vercelRaw);

    // Load proxy.js safely if configured
    let proxyFn = null;
    let proxyLoadError = null;
    let proxyMatchers = [];
    if (vercelConfig?.proxy?.entrypoint) {
      const matchList = Array.isArray(vercelConfig.proxy.matcher) ? vercelConfig.proxy.matcher : [];
      proxyMatchers = matchList.map((m) => new RegExp(`^${m}$`));
      const proxyAbs = path.join(resolvedRoot, vercelConfig.proxy.entrypoint);
      try {
        const mod = await import(`${pathToFileURL(proxyAbs).href}?v=${instanceId}`);
        proxyFn = mod.default;
        if (typeof proxyFn !== 'function') {
          proxyLoadError = `proxy entrypoint ${vercelConfig.proxy.entrypoint} does not export default function`;
        }
      } catch (err) {
        proxyLoadError = err?.message || String(err);
      }
    }

    const apiModuleCache = new Map();

    let origin = '';

    const server = http.createServer(async (req, res) => {
      const method = (req.method || 'GET').toUpperCase();
      try {
        const reqUrl = new URL(req.url || '/', origin);
        let pathname;
        try {
          pathname = decodeURIComponent(reqUrl.pathname);
        } catch {
          const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8' });
          await sendNodeResponse(res, 400, headers, Buffer.from('Bad Request: malformed URL encoding'), method);
          return;
        }

        // Guard against traversal
        if (pathname.includes('\0') || safeResolveUnderRoot(resolvedRoot, pathname) === null) {
          const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8' });
          await sendNodeResponse(res, 403, headers, Buffer.from('Forbidden'), method);
          return;
        }

        const vercelHeaders = getVercelHeadersForPath(vercelConfig, pathname);

        // 1. trailingSlash: false 308 redirect (only if explicitly configured in vercel.json)
        if (vercelConfig.trailingSlash === false && pathname.length > 1 && pathname.endsWith('/')) {
          const target = pathname.replace(/\/+$/, '') + reqUrl.search;
          const headers = mergeFinalHeaders({
            vercelHeaders,
            responseHeaders: new Headers({ Location: target, 'Content-Type': 'text/plain; charset=utf-8' }),
          });
          await sendNodeResponse(res, 308, headers, Buffer.from(`Redirecting to ${target}`), method);
          return;
        }

        // 2. vercel.json redirects
        if (Array.isArray(vercelConfig.redirects)) {
          for (const rule of vercelConfig.redirects) {
            if (!rule?.source || !rule?.destination) continue;
            const { regex, paramNames } = compileVercelPattern(rule.source);
            const m = pathname.match(regex);
            if (m) {
              let dest = applyDestination(rule.destination, m, paramNames);
              if (reqUrl.search && !dest.includes('?')) dest += reqUrl.search;
              const status = rule.statusCode || (rule.permanent === false ? 307 : 308);
              const headers = mergeFinalHeaders({
                vercelHeaders,
                responseHeaders: new Headers({ Location: dest, 'Content-Type': 'text/plain; charset=utf-8' }),
              });
              await sendNodeResponse(res, status, headers, Buffer.from(`Redirecting to ${dest}`), method);
              return;
            }
          }
        }

        // 3. Routing Middleware (proxy.js)
        let middlewareHeaders = null;
        const matchesProxy = proxyMatchers.some((re) => re.test(pathname));
        if (matchesProxy) {
          if (proxyLoadError) {
            const headers = mergeFinalHeaders({
              vercelHeaders,
              responseHeaders: new Headers({
                'Content-Type': 'application/json; charset=utf-8',
                'x-e2e-proxy-error': proxyLoadError,
              }),
              preserveResponseContentType: true,
            });
            await sendNodeResponse(
              res,
              500,
              headers,
              Buffer.from(JSON.stringify({ ok: false, error: 'PROXY_LOAD_ERROR', message: proxyLoadError })),
              method
            );
            return;
          }
          const webReq = await toWebRequest(req, origin);
          const mwRes = await proxyFn(webReq);
          const isNext = mwRes.headers.get('x-middleware-next') === '1';
          const rewriteTarget = mwRes.headers.get('x-middleware-rewrite');

          if (isNext) {
            middlewareHeaders = new Headers();
            for (const [k, v] of mwRes.headers.entries()) {
              if (!k.toLowerCase().startsWith('x-middleware-')) {
                middlewareHeaders.append(k, v);
              }
            }
          } else if (rewriteTarget) {
            const rwUrl = new URL(rewriteTarget, origin);
            pathname = decodeURIComponent(rwUrl.pathname);
            middlewareHeaders = new Headers();
            for (const [k, v] of mwRes.headers.entries()) {
              if (!k.toLowerCase().startsWith('x-middleware-')) {
                middlewareHeaders.append(k, v);
              }
            }
          } else {
            const buf = Buffer.from(await mwRes.arrayBuffer());
            const headers = mergeFinalHeaders({
              vercelHeaders,
              responseHeaders: mwRes.headers,
              preserveResponseContentType: true,
            });
            await sendNodeResponse(res, mwRes.status, headers, buf, method);
            return;
          }
        }

        // 4. vercel.json rewrites (preserving duplicate-content behavior if configured)
        if (Array.isArray(vercelConfig.rewrites)) {
          for (const rule of vercelConfig.rewrites) {
            if (!rule?.source || !rule?.destination) continue;
            const { regex, paramNames } = compileVercelPattern(rule.source);
            const m = pathname.match(regex);
            if (m) {
              const dest = applyDestination(rule.destination, m, paramNames);
              pathname = dest.split('?')[0];
              break;
            }
          }
        }

        // 5. Serverless API dispatch (/api/*)
        if (pathname.startsWith('/api/')) {
          const slug = pathname.slice('/api/'.length);
          if (!slug || slug.startsWith('_') || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
            const headers = mergeFinalHeaders({
              vercelHeaders,
              middlewareHeaders,
              responseHeaders: new Headers({ 'Content-Type': 'application/json; charset=utf-8' }),
              preserveResponseContentType: true,
            });
            await sendNodeResponse(
              res,
              404,
              headers,
              Buffer.from(JSON.stringify({ ok: false, error: 'NOT_FOUND' })),
              method
            );
            return;
          }
          const apiAbs = path.join(resolvedRoot, 'api', `${slug}.js`);
          if (!(await fileExists(apiAbs))) {
            const headers = mergeFinalHeaders({
              vercelHeaders,
              middlewareHeaders,
              responseHeaders: new Headers({ 'Content-Type': 'application/json; charset=utf-8' }),
              preserveResponseContentType: true,
            });
            await sendNodeResponse(
              res,
              404,
              headers,
              Buffer.from(JSON.stringify({ ok: false, error: 'API_NOT_FOUND' })),
              method
            );
            return;
          }
          let mod = apiModuleCache.get(apiAbs);
          if (!mod) {
            mod = await import(`${pathToFileURL(apiAbs).href}?v=${instanceId}`);
            apiModuleCache.set(apiAbs, mod);
          }
          let handler = mod[method];
          let headViaGet = false;
          if (!handler && method === 'HEAD' && typeof mod.GET === 'function') {
            handler = mod.GET;
            headViaGet = true;
          }
          if (typeof handler !== 'function') {
            const allowed = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
              .filter((m) => typeof mod[m] === 'function')
              .join(', ');
            const headers = mergeFinalHeaders({
              vercelHeaders,
              middlewareHeaders,
              responseHeaders: new Headers({
                'Content-Type': 'application/json; charset=utf-8',
                ...(allowed ? { Allow: allowed } : {}),
              }),
              preserveResponseContentType: true,
            });
            await sendNodeResponse(
              res,
              405,
              headers,
              Buffer.from(JSON.stringify({ ok: false, error: 'METHOD_NOT_ALLOWED' })),
              method
            );
            return;
          }

          const webReq = await toWebRequest(req, origin);
          const apiRes = await handler(webReq);
          const buf = headViaGet ? Buffer.alloc(0) : Buffer.from(await apiRes.arrayBuffer());
          const headers = mergeFinalHeaders({
            vercelHeaders: getVercelHeadersForPath(vercelConfig, pathname),
            middlewareHeaders,
            responseHeaders: apiRes.headers,
            preserveResponseContentType: true,
          });
          await sendNodeResponse(res, apiRes.status, headers, buf, method);
          return;
        }

        // 6. cleanUrls: true .html -> clean path redirects
        const cleanUrls = vercelConfig.cleanUrls === true;
        if (cleanUrls && pathname.endsWith('.html') && pathname !== '/404.html') {
          const htmlAbs = safeResolveUnderRoot(resolvedRoot, pathname);
          if (htmlAbs && (await fileExists(htmlAbs))) {
            let target;
            if (pathname === '/index.html') target = '/';
            else if (pathname.endsWith('/index.html')) target = pathname.slice(0, -'/index.html'.length) || '/';
            else target = pathname.slice(0, -'.html'.length);
            const loc = target + reqUrl.search;
            const headers = mergeFinalHeaders({
              vercelHeaders,
              middlewareHeaders,
              responseHeaders: new Headers({ Location: loc, 'Content-Type': 'text/plain; charset=utf-8' }),
            });
            await sendNodeResponse(res, 308, headers, Buffer.from(`Redirecting to ${loc}`), method);
            return;
          }
        }

        // 7. Static file resolution (+ cleanUrls extensionless lookup) + 404.html
        let resolvedFile = null;
        if (pathname === '/') {
          const idx = path.join(resolvedRoot, 'index.html');
          if (await fileExists(idx)) resolvedFile = idx;
        } else {
          const exact = safeResolveUnderRoot(resolvedRoot, pathname);
          if (exact && (await fileExists(exact))) {
            resolvedFile = exact;
          } else if (cleanUrls) {
            const cleanPath = pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
            const htmlCandidate = safeResolveUnderRoot(resolvedRoot, `${cleanPath}.html`);
            const dirIndexCandidate = safeResolveUnderRoot(resolvedRoot, `${cleanPath}/index.html`);
            if (htmlCandidate && (await fileExists(htmlCandidate))) {
              resolvedFile = htmlCandidate;
            } else if (dirIndexCandidate && (await fileExists(dirIndexCandidate))) {
              resolvedFile = dirIndexCandidate;
            }
          }
        }

        if (resolvedFile) {
          const ext = path.extname(resolvedFile).toLowerCase();
          const defaultMime = MIME_TYPES[ext] || 'application/octet-stream';
          const data = await readFileWithRetry(resolvedFile);
          const ruleHeaders = getVercelHeadersForPath(vercelConfig, pathname);
          const respHeaders = new Headers({ 'Content-Type': defaultMime });
          // Specific header rules (like /llms.txt or /.well-known/api-catalog) override default MIME
          const headers = mergeFinalHeaders({
            vercelHeaders: ruleHeaders,
            middlewareHeaders,
            responseHeaders: respHeaders,
            preserveResponseContentType: !ruleHeaders.has('content-type'),
          });
          await sendNodeResponse(res, 200, headers, data, method);
          return;
        }

        // 8. Custom 404.html fallback
        const notFoundPath = path.join(resolvedRoot, '404.html');
        let notFoundBuf = Buffer.from('404 Not Found');
        let notFoundMime = 'text/plain; charset=utf-8';
        if (await fileExists(notFoundPath)) {
          notFoundBuf = await readFileWithRetry(notFoundPath);
          notFoundMime = 'text/html; charset=utf-8';
        }
        const headers = mergeFinalHeaders({
          vercelHeaders,
          middlewareHeaders,
          responseHeaders: new Headers({ 'Content-Type': notFoundMime }),
          preserveResponseContentType: true,
        });
        await sendNodeResponse(res, 404, headers, notFoundBuf, method);
      } catch (err) {
        const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8' });
        await sendNodeResponse(res, 500, headers, Buffer.from(`Local server error: ${err?.message || err}`), method);
      }
    });

    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, '127.0.0.1', resolve);
    });

    const addr = server.address();
    origin = `http://127.0.0.1:${addr.port}`;

    return {
      origin,
      port: addr.port,
      vercelConfig,
      proxyLoadError,
      capturedEmails,
      async close() {
        await new Promise((resolve) => server.close(() => resolve()));
        restoreEnvAndFetch();
      },
    };
  } catch (err) {
    restoreEnvAndFetch();
    throw err;
  }
}
