import { metric } from '@vercel/functions';
import { cleanSingleLine, getClientIp, jsonError, makeRequestId } from './_shared.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map();

function escapeHtml(value) {
  if (!value) return '—';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isRateLimited(ip) {
  const now = Date.now();
  const prev = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, prev);
    return true;
  }
  prev.push(now);
  ipHits.set(ip, prev);
  if (ipHits.size > 500) {
    const oldestKey = ipHits.keys().next().value;
    if (oldestKey) ipHits.delete(oldestKey);
  }
  return false;
}

export async function GET() {
  return jsonError(
    405,
    'METHOD_NOT_ALLOWED',
    'GET is not supported on /api/contact.',
    'Send a POST request with JSON body { "name", "email", "notes" }. See /openapi.json.'
  );
}

/**
 * Handles POST /api/contact submissions with validation, rate checks, and Resend delivery.
 */
export async function POST(request) {
  const startedAt = performance.now();
  const requestId = makeRequestId();
  let outcome = 'success';

  try {
    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      outcome = 'validation_error';
      return jsonError(
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'Content-Type must be application/json.',
        'Send a JSON body with Content-Type: application/json.',
        requestId
      );
    }

    if (isRateLimited(getClientIp(request))) {
      outcome = 'rate_limited';
      return jsonError(
        429,
        'RATE_LIMITED',
        'Too many inquiry requests received.',
        'Please wait one minute before submitting another scope inquiry.',
        requestId
      );
    }

    let data;
    try {
      data = await request.json();
    } catch {
      outcome = 'validation_error';
      return jsonError(
        400,
        'INVALID_JSON',
        'Request body must be valid JSON.',
        'Send Content-Type: application/json with name, email, and notes.',
        requestId
      );
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      outcome = 'validation_error';
      return jsonError(
        400,
        'INVALID_JSON',
        'Request body must be a JSON object.',
        'Send { "name", "email", "notes" } as a JSON object.',
        requestId
      );
    }

    // Silent honeypot reject if an automated bot fills hidden field
    if (cleanSingleLine(data._gotcha, 64)) {
      outcome = 'spam_blocked';
      return jsonError(
        400,
        'VALIDATION_ERROR',
        'Submission rejected by spam validation.',
        'Leave automated honeypot fields empty and resubmit.',
        requestId
      );
    }

    const rawName = cleanSingleLine(data.name, 120);
    const rawEmail = cleanSingleLine(data.email, 180);
    const rawCompany = cleanSingleLine(data.company, 140);
    const rawPhone = cleanSingleLine(data.phone, 40);
    const rawService = cleanSingleLine(data.service || 'General', 120);
    const rawEngagement = cleanSingleLine(data.engagement, 100);
    const rawTimeline = cleanSingleLine(data.timeline, 100);
    const rawNotes = String(data.notes ?? '').trim().slice(0, 4000);

    if (!rawName || rawName.length < 2 || !rawEmail || !rawNotes || rawNotes.length < 10) {
      outcome = 'validation_error';
      return jsonError(
        400,
        'VALIDATION_ERROR',
        'Missing or invalid required fields: name (2+ chars), email, and notes (10+ chars).',
        'Include non-empty name, valid work email, and project overview notes.',
        requestId
      );
    }

    if (!EMAIL_RE.test(rawEmail)) {
      outcome = 'validation_error';
      return jsonError(
        400,
        'INVALID_EMAIL',
        'Work email address appears invalid.',
        'Provide a valid email address such as founder@company.com.',
        requestId
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      outcome = 'config_error';
      console.error('[api/contact] Missing RESEND_API_KEY environment variable', requestId);
      return jsonError(
        500,
        'MISSING_EMAIL_CONFIG',
        'Email service not configured.',
        'Set RESEND_API_KEY in project environment variables.',
        requestId
      );
    }

    const name = escapeHtml(rawName);
    const email = escapeHtml(rawEmail);
    const company = escapeHtml(rawCompany);
    const phone = escapeHtml(rawPhone);
    const service = escapeHtml(rawService);
    const engagement = escapeHtml(rawEngagement);
    const timeline = escapeHtml(rawTimeline);
    const notes = escapeHtml(rawNotes).replace(/\n/g, '<br/>');
    const submittedAt = new Date().toISOString();

    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f7f7f7;padding:24px;color:#262626;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #b3b3b3;border-radius:12px;overflow:hidden;">
          <div style="background:#262626;color:#f7f7f7;padding:20px 24px;">
            <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#b3b3b3;">dot and sphere • New Project Inquiry (${escapeHtml(requestId)})</div>
            <h2 style="margin:6px 0 0;font-size:20px;">${service}</h2>
          </div>
          <div style="padding:24px;">
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:8px 0;color:#808080;width:160px;"><strong>Contact Name</strong></td><td style="padding:8px 0;">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Work Email</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${email}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Company</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${company}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Phone / WhatsApp</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${phone}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Primary Service</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${service}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Engagement Model</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${engagement}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Target Timeline</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${timeline}</td></tr>
              <tr><td style="padding:8px 0;color:#808080;border-top:1px solid #dedede;"><strong>Submitted At</strong></td><td style="padding:8px 0;border-top:1px solid #dedede;">${submittedAt}</td></tr>
            </table>
            <div style="margin-top:18px;padding:16px;background:#f7f7f7;border:1px solid #dedede;border-radius:8px;">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#808080;margin-bottom:8px;">Project Scope &amp; Details</div>
              <div style="font-size:14px;line-height:1.6;">${notes}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const fromAddress = cleanSingleLine(process.env.RESEND_FROM_EMAIL || 'dot and sphere <onboarding@resend.dev>', 180);

    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: ['connect.btonot@gmail.com'],
        cc: ['ambevleaf@gmail.com'],
        reply_to: rawEmail,
        subject: `New Scope Inquiry: ${rawService} — ${rawName}`,
        html,
      }),
    });

    const resendData = await resendResp.json().catch(() => ({}));
    if (!resendResp.ok) {
      outcome = 'upstream_error';
      console.error('[api/contact] Resend API failure:', requestId, resendResp.status, resendData);
      return jsonError(
        502,
        'UPSTREAM_EMAIL_FAILED',
        'Unable to deliver inquiry through email provider right now.',
        'Please try again shortly or email connect.btonot@gmail.com directly.',
        requestId
      );
    }

    return Response.json({ ok: true, requestId, id: resendData.id });
  } catch (err) {
    outcome = 'internal_error';
    console.error('[api/contact] Unexpected error:', requestId, err);
    return jsonError(
      500,
      'INTERNAL_ERROR',
      'Unexpected server error while processing inquiry.',
      'Retry the request shortly or email connect.btonot@gmail.com directly.',
      requestId
    );
  } finally {
    metric('contact.requests', 1, { outcome });
    metric('contact.duration_ms', performance.now() - startedAt, { outcome });
  }
}
