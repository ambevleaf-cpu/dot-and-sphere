function escapeHtml(value) {
  if (!value) return '—';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonError(status, code, message, hint) {
  return Response.json({ ok: false, code, error: message, message, hint }, { status });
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
 * Handles POST /api/contact submissions and forwards formatted project inquiries via Resend.
 */
export async function POST(request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('[api/contact] Missing RESEND_API_KEY environment variable');
      return jsonError(500, 'MISSING_EMAIL_CONFIG', 'Email service not configured.', 'Set RESEND_API_KEY in project environment variables.');
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return jsonError(400, 'INVALID_JSON', 'Request body must be valid JSON.', 'Send Content-Type: application/json with name, email, and notes.');
    }

    if (!data?.name || !data?.email || !data?.notes) {
      return jsonError(
        400,
        'VALIDATION_ERROR',
        'Missing required fields: name, email, and notes.',
        'Include non-empty name, valid work email, and project overview notes.'
      );
    }

    const name = escapeHtml(data.name);
    const email = escapeHtml(data.email);
    const company = escapeHtml(data.company);
    const phone = escapeHtml(data.phone);
    const service = escapeHtml(data.service);
    const engagement = escapeHtml(data.engagement);
    const timeline = escapeHtml(data.timeline);
    const notes = escapeHtml(data.notes).replace(/\n/g, '<br/>');
    const submittedAt = new Date().toISOString();

    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f7f7f7;padding:24px;color:#262626;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #b3b3b3;border-radius:12px;overflow:hidden;">
          <div style="background:#262626;color:#f7f7f7;padding:20px 24px;">
            <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#b3b3b3;">dot and sphere • New Project Inquiry</div>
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

    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'dot and sphere <onboarding@resend.dev>',
        to: ['connect.btonot@gmail.com'],
        cc: ['ambevleaf@gmail.com'],
        reply_to: data.email,
        subject: `New Scope Inquiry: ${data?.service || 'General'} — ${data.name}`,
        html,
      }),
    });

    const resendData = await resendResp.json();
    if (!resendResp.ok) {
      console.error('[api/contact] Resend API failure:', resendResp.status, resendData);
      return jsonError(
        502,
        'UPSTREAM_EMAIL_FAILED',
        resendData?.message || 'Resend API rejected the request.',
        'Ensure your sender domain is verified in Resend or use a verified recipient.'
      );
    }

    return Response.json({ ok: true, id: resendData.id });
  } catch (err) {
    console.error('[api/contact] Unexpected error:', err);
    return jsonError(500, 'INTERNAL_ERROR', err?.message || 'Internal error', 'Retry the request shortly.');
  }
}
