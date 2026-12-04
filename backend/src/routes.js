import { Router } from 'express';
import { Lead, AnalyticsEvent, STAGES } from './models.js';
import { fireSequenceStep } from './sequences.js';

export const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

// --- Lead capture (public site form) ---
router.post('/leads', async (req, res) => {
  const { name, email, company, message, source } = req.body ?? {};
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });
  const lead = await Lead.create({
    name, email, company, message, source: source || 'website',
    timeline: [{ kind: 'created', detail: `Captured from ${source || 'website'}` }],
  });
  const sent = await fireSequenceStep(lead, 'new');
  if (sent) lead.timeline.push({ kind: 'email', detail: `Welcome email via ${sent.transport}` });
  await lead.save();
  res.status(201).json(lead);
});

// --- CRM pipeline ---
router.get('/leads', async (req, res) => {
  const filter = req.query.stage ? { stage: req.query.stage } : {};
  const leads = await Lead.find(filter).sort({ updatedAt: -1 });
  res.json(leads);
});

router.get('/leads/:id', async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'lead not found' });
  res.json(lead);
});

const FORWARD = { new: ['contacted', 'lost'], contacted: ['qualified', 'lost'], qualified: ['won', 'lost'], won: [], lost: [] };

router.post('/leads/:id/stage', async (req, res) => {
  const { stage } = req.body ?? {};
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: 'lead not found' });
  if (!STAGES.includes(stage)) return res.status(400).json({ error: `unknown stage ${stage}` });
  if (!FORWARD[lead.stage]?.includes(stage)) {
    return res.status(409).json({ error: `cannot move ${lead.stage} -> ${stage}` });
  }
  lead.stage = stage;
  lead.timeline.push({ kind: 'stage', detail: `Moved to ${stage}` });
  const sent = await fireSequenceStep(lead, stage);
  if (sent) lead.timeline.push({ kind: 'email', detail: `Sequence email for ${stage} via ${sent.transport}` });
  await lead.save();
  res.json(lead);
});

router.get('/pipeline', async (_req, res) => {
  const counts = await Lead.aggregate([{ $group: { _id: '$stage', count: { $sum: 1 } } }]);
  const byStage = Object.fromEntries(STAGES.map((s) => [s, 0]));
  for (const c of counts) byStage[c._id] = c.count;
  res.json(byStage);
});

// --- First-party analytics ---
router.post('/events', async (req, res) => {
  const { visitor, name, meta } = req.body ?? {};
  if (!visitor || !name) return res.status(400).json({ error: 'visitor and name are required' });
  const ev = await AnalyticsEvent.create({ visitor, name, meta });
  res.status(201).json({ id: ev._id });
});

router.get('/analytics/funnel', async (_req, res) => {
  const steps = ['page_view', 'service_view', 'contact_start', 'lead_submitted'];
  const out = [];
  for (const step of steps) {
    const visitors = await AnalyticsEvent.distinct('visitor', { name: step });
    out.push({ step, visitors: visitors.length });
  }
  res.json({ steps: out });
});
