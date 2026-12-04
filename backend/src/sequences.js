import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTBOX = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'outbox');

export const SEQUENCE_TEMPLATES = {
  new: { subject: 'Thanks for reaching out, {{name}}', body: 'We received your message about Qamar Digital services and will reply within one business day.' },
  contacted: { subject: 'Your consultation with Qamar Digital', body: 'Following up on our conversation, {{name}} — here are the next steps for {{company}}.' },
  qualified: { subject: 'Proposal for {{company}}', body: 'Your tailored proposal is ready, {{name}}. Reply to this email to schedule a review call.' },
};

// Sender adapter: SendGrid when SENDGRID_API_KEY is set (production wiring,
// not exercised in this build), otherwise a file outbox (verified locally).
export async function sendEmail({ to, subject, body }) {
  if (process.env.SENDGRID_API_KEY) {
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: process.env.SENDGRID_FROM || 'hello@qamar-digital.example' },
        subject,
        content: [{ type: 'text/plain', value: body }],
      }),
    });
    if (!res.ok) throw new Error(`SendGrid ${res.status}`);
    return { transport: 'sendgrid' };
  }
  fs.mkdirSync(OUTBOX, { recursive: true });
  const file = path.join(OUTBOX, `${Date.now()}-${to.replace(/[^a-z0-9]/gi, '_')}.txt`);
  fs.writeFileSync(file, `To: ${to}\nSubject: ${subject}\n\n${body}\n`);
  return { transport: 'file-outbox', file: path.basename(file) };
}

export function renderTemplate(tpl, lead) {
  return tpl.replaceAll('{{name}}', lead.name).replaceAll('{{company}}', lead.company || 'your company');
}

// Fire the sequence step for a stage the lead just entered.
export async function fireSequenceStep(lead, stage) {
  const tpl = SEQUENCE_TEMPLATES[stage];
  if (!tpl) return null;
  const subject = renderTemplate(tpl.subject, lead);
  const body = renderTemplate(tpl.body, lead);
  return sendEmail({ to: lead.email, subject, body });
}
