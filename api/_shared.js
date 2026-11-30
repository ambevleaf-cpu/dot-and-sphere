import crypto from 'node:crypto';

/** Generates a short traceable request identifier for API envelopes. */
export function makeRequestId() {
  return `req_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

/** Builds a standardized JSON error response matching openapi.json ErrorResponse. */
export function jsonError(status, code, message, hint, requestId = makeRequestId()) {
  return Response.json(
    {
      ok: false,
      requestId,
      error: {
        code,
        message,
        hint,
      },
    },
    { status }
  );
}

/** Strips CR/LF control characters and truncates header-safe strings. */
export function cleanSingleLine(value, maxLen = 120) {
  return String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/** Extracts best-effort client IP from Vercel / proxy forwarding headers. */
export function getClientIp(request) {
  const fwd = request.headers.get('x-forwarded-for') || '';
  const first = fwd.split(',')[0]?.trim();
  return first || request.headers.get('x-real-ip') || 'unknown';
}
