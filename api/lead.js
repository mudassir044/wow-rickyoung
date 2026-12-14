// Vercel serverless function: POST /api/lead
// Sends the quote request to the team (and a copy to the visitor if they gave an email) through Resend.
// Env vars: RESEND_API_KEY (required), LEAD_TO (required, comma-separated), LEAD_FROM, LEAD_REPLY_TO

const FROM = process.env.LEAD_FROM || 'WoW Health <no-reply@healthshare.mywowhealth.com>';
const PHONE = '844-969-4325';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max = 200) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);

function startDate(now = new Date()) {
  const et = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const add = et.getDate() <= 25 ? 1 : 2;
  const d = new Date(et.getFullYear(), et.getMonth() + add, 1);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

async function send(payload) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
  return r.json();
}

function row(label, value) {
  return `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#5E5E5E;font-size:14px;white-space:nowrap">${label}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;color:#141414"><strong>${esc(value) || '-'}</strong></td></tr>`;
}

function shell(inner) {
  return `<!doctype html><html><body style="margin:0;background:#F7F5EF;font-family:Arial,Helvetica,sans-serif;color:#141414">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#fff;border-radius:16px;padding:28px;border:1px solid #E6E6E6">${inner}</div>
<p style="font-size:12px;color:#5E5E5E;line-height:1.5;margin:16px 4px 0">WoW Health is a simple, membership-based healthcare solution, not insurance. Offered through Rick Young Insurance Services.</p>
</div></body></html>`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  if (!process.env.RESEND_API_KEY || !process.env.LEAD_TO) return res.status(500).json({ error: 'Email is not configured' });

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }

  if (clean(b.company)) return res.status(200).json({ ok: true }); // honeypot: bots fill hidden field

  const lead = {
    name: clean(b.name, 100),
    phone: clean(b.phone, 30),
    zip: clean(b.zip, 10),
    email: clean(b.email, 254),
    coverage: clean(b.coverage, 50),
    plan: clean(b.plan, 50),
    agent: clean(b.agent_id, 64),
    page: clean(b.page, 500),
  };

  const digits = lead.phone.replace(/\D/g, '');
  if (!lead.name || digits.length < 10 || !/^\d{5}$/.test(lead.zip)) return res.status(400).json({ error: 'Name, a 10-digit phone and a 5-digit ZIP are required' });
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) lead.email = '';

  const when = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET';
  const start = startDate();

  const internal = shell(`
<p style="margin:0 0 4px;font-size:13px;color:#784978;font-weight:bold;letter-spacing:.04em">NEW QUOTE REQUEST</p>
<h1 style="margin:0 0 16px;font-size:22px">${esc(lead.name)}</h1>
<table style="width:100%;border-collapse:collapse">
${row('Agent ID', lead.agent || 'None (direct)')}
${row('Phone', lead.phone)}
${row('Email', lead.email)}
${row('ZIP', lead.zip)}
${row('Coverage for', lead.coverage)}
${row('Plan of interest', lead.plan)}
${row('Earliest start', start)}
${row('Received', when)}
</table>
<p style="margin:20px 0 0"><a href="tel:+1${digits.slice(-10)}" style="display:inline-block;background:#FB8F3F;color:#141414;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:999px">Call ${esc(lead.phone)}</a></p>
<p style="margin:16px 0 0;font-size:12px;color:#5E5E5E;word-break:break-all">Page: ${esc(lead.page)}</p>`);

  try {
    await send({
      from: FROM,
      to: process.env.LEAD_TO.split(',').map((s) => s.trim()).filter(Boolean),
      reply_to: lead.email || undefined,
      subject: `New quote request: ${lead.name}${lead.agent ? ` (Agent ${lead.agent})` : ''}`,
      html: internal,
      tags: [{ name: 'source', value: 'rick_young_lp' }],
    });

    if (lead.email) {
      const first = esc(lead.name.split(' ')[0]);
      const confirm = shell(`
<h1 style="margin:0 0 12px;font-size:22px">Thanks, ${first}. We got your request.</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6">A licensed agent will call you with your price during business hours, Monday to Friday, 9am to 5pm ET.</p>
<table style="width:100%;border-collapse:collapse">
${row('Coverage for', lead.coverage)}
${row('Plan of interest', lead.plan)}
${row('Earliest start', start)}
</table>
<p style="margin:20px 0 0;font-size:15px;line-height:1.6">Want to talk now? Call <a href="tel:+18449694325" style="color:#784978;font-weight:bold">${PHONE}</a>.</p>`);
      await send({
        from: FROM,
        to: [lead.email],
        reply_to: process.env.LEAD_REPLY_TO || process.env.LEAD_TO.split(',')[0].trim(),
        subject: 'We got your WoW Health price request',
        html: confirm,
        tags: [{ name: 'source', value: 'rick_young_lp_confirm' }],
      }).catch((e) => console.error('confirm email failed', e.message));
    }

    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    return res.status(502).json({ error: 'Could not send' });
  }
};
