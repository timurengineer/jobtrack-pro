/**
 * Provider-agnostic email sender.
 * - RESEND_API_KEY set  -> Resend
 * - SENDGRID_API_KEY set -> SendGrid
 * - neither             -> no-op (in-app notifications still work)
 */
export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export type EmailResult = { sent: boolean; provider: 'resend' | 'sendgrid' | 'none'; error?: string };

export async function sendEmail(msg: EmailMessage): Promise<EmailResult> {
  // Tolerate values pasted with surrounding quotes/whitespace in the dashboard
  const from = (Deno.env.get('EMAIL_FROM') ?? 'JobTrack Pro <onboarding@resend.dev>').trim().replace(/^["']|["']$/g, '').trim();
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const sendgridKey = Deno.env.get('SENDGRID_API_KEY');

  try {
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text }),
      });
      if (!res.ok) return { sent: false, provider: 'resend', error: await res.text() };
      return { sent: true, provider: 'resend' };
    }

    if (sendgridKey) {
      const match = from.match(/^(.*)<(.+)>$/);
      const fromObj = match ? { name: match[1].trim(), email: match[2].trim() } : { email: from };
      const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sendgridKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: msg.to }] }],
          from: fromObj,
          subject: msg.subject,
          content: [
            ...(msg.text ? [{ type: 'text/plain', value: msg.text }] : []),
            { type: 'text/html', value: msg.html },
          ],
        }),
      });
      if (!res.ok) return { sent: false, provider: 'sendgrid', error: await res.text() };
      return { sent: true, provider: 'sendgrid' };
    }
  } catch (err) {
    return { sent: false, provider: resendKey ? 'resend' : 'sendgrid', error: String(err) };
  }

  return { sent: false, provider: 'none' };
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function layout(title: string, bodyHtml: string): string {
  const appUrl = Deno.env.get('APP_URL') ?? '';
  return `<!doctype html><html><body style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#F9FAFB;padding:24px;color:#111827">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:24px;border:1px solid #E5E7EB">
    <h2 style="margin:0 0 16px;color:#3B82F6">${escapeHtml(title)}</h2>
    ${bodyHtml}
    ${appUrl ? `<p style="margin-top:24px"><a href="${appUrl}/dashboard" style="background:#3B82F6;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Open JobTrack Pro</a></p>` : ''}
    <p style="margin-top:24px;font-size:12px;color:#6B7280">You can turn off email notifications in Settings → Preferences.</p>
  </div></body></html>`;
}
