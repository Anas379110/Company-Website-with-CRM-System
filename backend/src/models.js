import mongoose from 'mongoose';

export const STAGES = ['new', 'contacted', 'qualified', 'won', 'lost'];

const timelineEntry = new mongoose.Schema({
  at: { type: Date, default: Date.now },
  kind: { type: String, enum: ['created', 'stage', 'email', 'note'], required: true },
  detail: String,
}, { _id: false });

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, index: true },
  company: String,
  message: String,
  stage: { type: String, enum: STAGES, default: 'new', index: true },
  source: { type: String, default: 'website' },
  timeline: [timelineEntry],
}, { timestamps: true });

const eventSchema = new mongoose.Schema({
  visitor: { type: String, required: true, index: true },
  name: { type: String, required: true, index: true },
  at: { type: Date, default: Date.now },
  meta: Object,
});

export const Lead = mongoose.model('Lead', leadSchema);
export const AnalyticsEvent = mongoose.model('AnalyticsEvent', eventSchema);
