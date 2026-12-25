'use strict';
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const STAGES = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const ACTIVITY_TYPES = ['note', 'call', 'email', 'meeting', 'task'];

function seed() {
  const now = new Date().toISOString();
  return {
    customers: [
      { id: 'cust-1', name: 'Aarav Mehta', email: 'aarav@novatech.example', phone: '+91-9000000001', company: 'NovaTech', status: 'active', createdAt: now, updatedAt: now },
      { id: 'cust-2', name: 'Priya Sharma', email: 'priya@brightretail.example', phone: '+91-9000000002', company: 'Bright Retail', status: 'active', createdAt: now, updatedAt: now },
      { id: 'cust-3', name: 'Daniel Cole', email: 'daniel@colelogistics.example', phone: '+1-555-0103', company: 'Cole Logistics', status: 'lead', createdAt: now, updatedAt: now }
    ],
    deals: [
      { id: 'deal-1', title: 'NovaTech annual platform licence', customerId: 'cust-1', value: 450000, stage: 'proposal', expectedCloseDate: null, createdAt: now, updatedAt: now },
      { id: 'deal-2', title: 'Bright Retail onboarding', customerId: 'cust-2', value: 180000, stage: 'qualified', expectedCloseDate: null, createdAt: now, updatedAt: now },
      { id: 'deal-3', title: 'Cole Logistics pilot', customerId: 'cust-3', value: 95000, stage: 'won', expectedCloseDate: null, createdAt: now, updatedAt: now },
      { id: 'deal-4', title: 'NovaTech support add-on', customerId: 'cust-1', value: 60000, stage: 'lost', expectedCloseDate: null, createdAt: now, updatedAt: now }
    ],
    activities: [
      { id: 'act-1', customerId: 'cust-1', type: 'call', note: 'Discussed licence pricing and rollout timeline.', createdAt: now }
    ]
  };
}
function load() {
  if (!fs.existsSync(DATA_FILE)) { const d = seed(); fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2)); return d; }
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { const d = seed(); fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2)); return d; }
}
let db = load();
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
const id = (p) => p + '-' + crypto.randomUUID().slice(0, 8);
const now = () => new Date().toISOString();
const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const bad = (res, msg) => res.status(400).json({ error: msg });
const notFound = (res, what) => res.status(404).json({ error: what + ' not found' });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => res.json({ status: 'ok', service: '162-crm-dashboard', timestamp: now() }));

// Customers
app.get('/api/customers', (req, res) => {
  const q = String(req.query.search || req.query.q || '').toLowerCase().trim();
  let list = db.customers;
  if (q) list = list.filter(c => [c.name, c.email, c.company, c.phone].join(' ').toLowerCase().includes(q));
  res.json({ data: list, count: list.length });
});
app.post('/api/customers', (req, res) => {
  const { name, email, phone = '', company = '', status = 'lead' } = req.body || {};
  if (!name || !String(name).trim()) return bad(res, 'name is required');
  if (!isEmail(email)) return bad(res, 'a valid email is required');
  if (db.customers.some(c => c.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'a customer with this email already exists' });
  const customer = { id: id('cust'), name: String(name).trim(), email, phone, company, status, createdAt: now(), updatedAt: now() };
  db.customers.push(customer); save();
  res.status(201).json({ data: customer });
});
app.get('/api/customers/:id', (req, res) => {
  const c = db.customers.find(x => x.id === req.params.id);
  if (!c) return notFound(res, 'customer');
  res.json({ data: c });
});
function updateCustomer(req, res) {
  const c = db.customers.find(x => x.id === req.params.id);
  if (!c) return notFound(res, 'customer');
  const { name, email, phone, company, status } = req.body || {};
  if (name !== undefined && !String(name).trim()) return bad(res, 'name cannot be empty');
  if (email !== undefined && !isEmail(email)) return bad(res, 'a valid email is required');
  if (email && db.customers.some(x => x.id !== c.id && x.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'a customer with this email already exists' });
  Object.assign(c, { ...(name !== undefined && { name: String(name).trim() }), ...(email !== undefined && { email }), ...(phone !== undefined && { phone }), ...(company !== undefined && { company }), ...(status !== undefined && { status }), updatedAt: now() });
  save(); res.json({ data: c });
}
app.put('/api/customers/:id', updateCustomer);
app.patch('/api/customers/:id', updateCustomer);
app.delete('/api/customers/:id', (req, res) => {
  const i = db.customers.findIndex(x => x.id === req.params.id);
  if (i === -1) return notFound(res, 'customer');
  const [removed] = db.customers.splice(i, 1);
  db.activities = db.activities.filter(a => a.customerId !== removed.id);
  save(); res.json({ data: removed, message: 'customer deleted' });
});

// Activities
app.get('/api/customers/:id/activities', (req, res) => {
  if (!db.customers.some(c => c.id === req.params.id)) return notFound(res, 'customer');
  const list = db.activities.filter(a => a.customerId === req.params.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ data: list, count: list.length });
});
app.post('/api/customers/:id/activities', (req, res) => {
  if (!db.customers.some(c => c.id === req.params.id)) return notFound(res, 'customer');
  const { type = 'note', note } = req.body || {};
  if (!ACTIVITY_TYPES.includes(type)) return bad(res, 'type must be one of: ' + ACTIVITY_TYPES.join(', '));
  if (!note || !String(note).trim()) return bad(res, 'note is required');
  const activity = { id: id('act'), customerId: req.params.id, type, note: String(note).trim(), createdAt: now() };
  db.activities.push(activity); save();
  res.status(201).json({ data: activity });
});

// Deals
function validateDeal(body, partial) {
  if (!partial || body.title !== undefined) { if (!body.title || !String(body.title).trim()) return 'title is required'; }
  if (body.value !== undefined && (typeof body.value !== 'number' || Number.isNaN(body.value) || body.value < 0)) return 'value must be a non-negative number';
  if (!partial && body.value === undefined) return 'value is required';
  if (body.stage !== undefined && !STAGES.includes(body.stage)) return 'stage must be one of: ' + STAGES.join(', ');
  if (body.customerId && !db.customers.some(c => c.id === body.customerId)) return 'customerId does not match an existing customer';
  return null;
}
app.get('/api/deals', (req, res) => {
  let list = db.deals;
  if (req.query.stage) list = list.filter(d => d.stage === req.query.stage);
  if (req.query.customerId) list = list.filter(d => d.customerId === req.query.customerId);
  res.json({ data: list, count: list.length });
});
app.post('/api/deals', (req, res) => {
  const err = validateDeal(req.body || {}, false);
  if (err) return bad(res, err);
  const { title, customerId = null, value, stage = 'lead', expectedCloseDate = null } = req.body;
  const deal = { id: id('deal'), title: String(title).trim(), customerId, value, stage, expectedCloseDate, createdAt: now(), updatedAt: now() };
  db.deals.push(deal); save();
  res.status(201).json({ data: deal });
});
app.get('/api/deals/:id', (req, res) => {
  const d = db.deals.find(x => x.id === req.params.id);
  if (!d) return notFound(res, 'deal');
  res.json({ data: d });
});
function updateDeal(req, res) {
  const d = db.deals.find(x => x.id === req.params.id);
  if (!d) return notFound(res, 'deal');
  const err = validateDeal(req.body || {}, true);
  if (err) return bad(res, err);
  for (const k of ['title', 'customerId', 'value', 'stage', 'expectedCloseDate']) if (req.body[k] !== undefined) d[k] = req.body[k];
  d.updatedAt = now(); save(); res.json({ data: d });
}
app.put('/api/deals/:id', updateDeal);
app.patch('/api/deals/:id', updateDeal);
app.delete('/api/deals/:id', (req, res) => {
  const i = db.deals.findIndex(x => x.id === req.params.id);
  if (i === -1) return notFound(res, 'deal');
  const [removed] = db.deals.splice(i, 1); save();
  res.json({ data: removed, message: 'deal deleted' });
});

// Stats
app.get('/api/stats', (req, res) => {
  const pipelineByStage = {};
  for (const s of STAGES) {
    const inStage = db.deals.filter(d => d.stage === s);
    pipelineByStage[s] = { count: inStage.length, value: inStage.reduce((sum, d) => sum + d.value, 0) };
  }
  const open = db.deals.filter(d => !['won', 'lost'].includes(d.stage));
  res.json({ data: {
    totalCustomers: db.customers.length,
    totalDeals: db.deals.length,
    totalActivities: db.activities.length,
    pipelineValue: open.reduce((sum, d) => sum + d.value, 0),
    pipelineByStage,
    won: pipelineByStage.won,
    lost: pipelineByStage.lost
  }});
});

app.use('/api', (req, res) => res.status(404).json({ error: 'route not found' }));
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid JSON body' });
  res.status(500).json({ error: 'internal server error' });
});
app.listen(PORT, () => console.log('162-crm-dashboard listening on port ' + PORT));
