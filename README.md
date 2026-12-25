# 162 CRM Dashboard

Customer relationship management: customers, a deal pipeline by stage, per-customer activities and pipeline stats.

Express REST API backend with a JSON file store (`data.json`, auto-created with seed data on first run). No external database required. The frontend in `public/` is served by the same server.

## Run

```bash
npm install
npm start
```

The server listens on `process.env.PORT` (default `3000`). Open `http://localhost:3000` for the frontend.

## API Endpoints

- `GET /health` - health check
- `GET /api/customers` - list customers (supports `?search=`)
- `POST /api/customers` - create customer (name, valid unique email required)
- `GET /api/customers/:id` - get one customer
- `PUT /api/customers/:id` - update customer
- `PATCH /api/customers/:id` - partially update customer
- `DELETE /api/customers/:id` - delete customer and its activities
- `GET /api/customers/:id/activities` - list activities for a customer
- `POST /api/customers/:id/activities` - add activity (type: note, call, email, meeting, task)
- `GET /api/deals` - list deals (supports `?stage=` and `?customerId=`)
- `POST /api/deals` - create deal (title, non-negative value, stage: lead, qualified, proposal, negotiation, won, lost)
- `GET /api/deals/:id` - get one deal
- `PUT /api/deals/:id` - update deal
- `PATCH /api/deals/:id` - partially update deal, for example move its stage
- `DELETE /api/deals/:id` - delete deal
- `GET /api/stats` - total customers, pipeline value, pipeline value and count by stage, won and lost totals

## Notes

- Deal values are plain numbers in INR.
- Responses use `{ "data": ... }` on success and `{ "error": "..." }` with a proper HTTP status code on failure.
- `data.json` and `node_modules` are gitignored. Delete `data.json` to reset to seed data.

Built by MITHAIGHAR TOUFIQ
