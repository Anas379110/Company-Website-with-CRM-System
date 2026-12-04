import { Lead, AnalyticsEvent } from './models.js';

const SAMPLE_LEADS = [
  { name: 'Rania Khaled', email: 'rania@nordlys.example', company: 'Nordlys Retail', stage: 'new' },
  { name: 'Omar Sayed', email: 'omar@cedarworks.example', company: 'Cedarworks', stage: 'contacted' },
  { name: 'Lina Farah', email: 'lina@atlaspress.example', company: 'Atlas Press', stage: 'qualified' },
  { name: 'Jonas Weber', email: 'jonas@weberlogistik.example', company: 'Weber Logistik', stage: 'won' },
  { name: 'Sara Haddad', email: 'sara@deltalabs.example', company: 'Delta Labs', stage: 'lost' },
  { name: 'Karim Nasser', email: 'karim@falconair.example', company: 'Falcon Air', stage: 'contacted' },
];

export async function seed() {
  if (await Lead.countDocuments() > 0) return;
  for (const f of SAMPLE_LEADS) {
    await Lead.create({ ...f, message: 'Website inquiry', timeline: [{ kind: 'created', detail: 'Seeded sample lead' }] });
  }
  const visitors = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'];
  const flows = [
    ['page_view'], ['page_view', 'service_view'], ['page_view', 'service_view', 'contact_start'],
    ['page_view', 'service_view', 'contact_start', 'lead_submitted'],
    ['page_view', 'service_view'], ['page_view', 'service_view', 'contact_start', 'lead_submitted'],
    ['page_view'], ['page_view', 'service_view', 'contact_start'],
  ];
  for (let i = 0; i < visitors.length; i++) {
    for (const name of flows[i]) await AnalyticsEvent.create({ visitor: visitors[i], name });
  }
  console.log('[seed] sample leads + analytics events ready');
}
