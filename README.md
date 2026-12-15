# #162 CRM Dashboard — Advanced

Project #162 of the 280-project plan (Advanced 48, #153–200).

Built by MITHAIGHAR TOUFIQ

## What it is

An offline CRM for a small sales pipeline: contacts (leads/customers), companies,
deals moving through pipeline stages, and follow-up activities — with a dashboard
of conversion stats and charts. All money is in INR.

## Features

- **Dashboard** — open pipeline value, won revenue, win-rate %, average deal value,
  contact/company counts, overdue activity count; bar chart of pipeline value by
  stage and an SVG donut of deals by stage; top open deals and upcoming activities.
- **Pipeline board** — 6 stages (New Lead, Qualified, Proposal, Negotiation, Won,
  Lost) with per-stage totals; drag-and-drop cards between stages or use Move
  back / Move next buttons; sort deals by value, close date or title.
- **Contacts CRUD** — add/edit/delete (two-step confirm), status + source filters,
  name/newest sorting, email validation and duplicate-email check.
- **Companies CRUD** — industry, city, employee count, linked contact/deal counts
  and total deal value per company.
- **Activities/tasks** — call/email/meeting/task/demo with due dates, mark done,
  pending/done/overdue filters, overdue highlighting.
- **Global search** across contacts, deals, companies and activities.
- **Persistence** — everything is saved in `localStorage`; export the full CRM as
  JSON; reset back to the seed demo data.
- User text is HTML-escaped before rendering (XSS-safe).

## Honest limits

- Seed records are clearly labelled demo/sample data. There is no server, no
  account system, no email sending and no live sync — data lives only in this
  browser on this device.
- Win rate is won / (won + lost) closed deals; it is a simple local calculation,
  not a forecast.

## Run

Open `index.html` directly in a browser (works from `file://`). No build step,
no internet, no external assets.

Files: `index.html`, `style.css`, `script.js`, `README.md`.
