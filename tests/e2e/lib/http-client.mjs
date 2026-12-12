/**
 * Dual-mode HTTP client supporting --local and --live (BASE_URL),
 * manual redirect inspection, timeouts, and transient live GET/HEAD retries.
 */

export function createHttpClient({
  baseUrl,
  mode = 'local',
  timeoutMs = mode === 'live' ? 15_000 : 5_000,
} = {}) {
  if (!baseUrl) {
    throw new Error('createHttpClient requires baseUrl');
  }
  const normalizedBase = baseUrl.replace(/\/+$/, '');

  function resolveUrl(pathOrUrl) {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const p = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
    return `${normalizedBase}${p}`;
  }

  async function fetchRaw(pathOrUrl, options = {}) {
    const targetUrl = resolveUrl(pathOrUrl);
    const method = (options.method || 'GET').toUpperCase();
    const isIdempotent = method === 'GET' || method === 'HEAD';
    const maxAttempts = mode === 'live' && isIdempotent ? 2 : 1;

    let lastErr;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const started = performance.now();
      try {
        const resp = await fetch(targetUrl, {
          ...options,
          method,
          redirect: options.redirect ?? 'manual',
          signal: options.signal ?? AbortSignal.timeout(timeoutMs),
        });
        const buf = Buffer.from(await resp.arrayBuffer());
        return {
          url: targetUrl,
          status: resp.status,
          ok: resp.ok,
          headers: resp.headers,
          bodyBuffer: buf,
          bodyText: buf.toString('utf8'),
          elapsedMs: performance.now() - started,
        };
      } catch (err) {
        lastErr = err;
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 250));
        }
      }
    }
    throw lastErr;
  }

  async function getText(pathOrUrl, headers = {}) {
    return fetchRaw(pathOrUrl, { method: 'GET', headers });
  }

  async function head(pathOrUrl, headers = {}) {
    return fetchRaw(pathOrUrl, { method: 'HEAD', headers });
  }

  async function getBytes(pathOrUrl, headers = {}) {
    return fetchRaw(pathOrUrl, { method: 'GET', headers });
  }

  async function getJson(pathOrUrl, headers = {}) {
    const res = await fetchRaw(pathOrUrl, {
      method: 'GET',
      headers: { Accept: 'application/json', ...headers },
    });
    let json = null;
    let parseError = null;
    try {
      json = JSON.parse(res.bodyText);
    } catch (err) {
      parseError = err.message;
    }
    return { ...res, json, parseError };
  }

  async function postJson(pathOrUrl, payload, headers = {}) {
    const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const res = await fetchRaw(pathOrUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body,
    });
    let json = null;
    let parseError = null;
    try {
      json = JSON.parse(res.bodyText);
    } catch (err) {
      parseError = err.message;
    }
    return { ...res, json, parseError };
  }

  /**
   * Follows 3xx redirects manually up to maxHops, returning the full hop chain and final response.
   */
  async function followRedirects(pathOrUrl, { maxHops = 5, headers = {} } = {}) {
    const hops = [];
    let current = resolveUrl(pathOrUrl);
    let lastRes = null;

    for (let i = 0; i < maxHops; i++) {
      const res = await fetchRaw(current, { method: 'GET', headers, redirect: 'manual' });
      lastRes = res;
      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        hops.push({ url: current, status: res.status, location });
        if (!location) break;
        current = new URL(location, current).href;
      } else {
        return {
          hops,
          finalResponse: lastRes,
          finalUrl: current,
        };
      }
    }

    if (!lastRes || (lastRes.status >= 300 && lastRes.status < 400 && lastRes.headers.get('location'))) {
      lastRes = await fetchRaw(current, { method: 'GET', headers, redirect: 'manual' });
    }

    return {
      hops,
      finalResponse: lastRes,
      finalUrl: current,
    };
  }

  return {
    baseUrl: normalizedBase,
    mode,
    resolveUrl,
    fetchRaw,
    getText,
    head,
    getBytes,
    getJson,
    postJson,
    followRedirects,
  };
}
