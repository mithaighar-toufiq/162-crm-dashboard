"use strict";
/* #162 CRM Dashboard - Advanced. Offline demo, localStorage only. */
var STAGES = ["New Lead", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
var STAGE_COLORS = ["#14b8a6", "#0ea5e9", "#f59e0b", "#ea580c", "#16a34a", "#dc2626"];
var KEY = "tousi162-crm-v1";

function uid() { return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function inr(n) { return "₹" + Number(n || 0).toLocaleString("en-IN"); }
function $(id) { return document.getElementById(id); }
function todayStr(offset) {
  var d = new Date(); d.setDate(d.getDate() + (offset || 0));
  return d.toISOString().slice(0, 10);
}

function seed() {
  var c1 = uid(), c2 = uid(), c3 = uid(), c4 = uid();
  var co1 = uid(), co2 = uid(), co3 = uid();
  return {
    companies: [
      { id: co1, name: "Sharma Retail Group", industry: "Retail", city: "Hyderabad", size: 45 },
      { id: co2, name: "Kaveri Logistics", industry: "Logistics", city: "Bengaluru", size: 120 },
      { id: co3, name: "Ananya Clinics", industry: "Healthcare", city: "Chennai", size: 18 }
    ],
    contacts: [
      { id: c1, name: "Priya Sharma", email: "priya@sharmaretail.example", phone: "+91 98111 22334", companyId: co1, status: "Qualified", source: "Referral", created: Date.now() - 86400000 * 9 },
      { id: c2, name: "Rohan Mehta", email: "rohan@kaverilogistics.example", phone: "+91 98222 33445", companyId: co2, status: "Customer", source: "Website", created: Date.now() - 86400000 * 20 },
      { id: c3, name: "Dr. Ananya Rao", email: "ananya@ananyaclinics.example", phone: "+91 98333 44556", companyId: co3, status: "Lead", source: "Cold email", created: Date.now() - 86400000 * 3 },
      { id: c4, name: "Vikram Nair", email: "vikram.nair@example.com", phone: "+91 98444 55667", companyId: "", status: "Lead", source: "Social", created: Date.now() - 86400000 * 1 }
    ],
    deals: [
      { id: uid(), title: "E-commerce website", contactId: c1, companyId: co1, value: 185000, stage: "Proposal", close: todayStr(12) },
      { id: uid(), title: "Fleet tracking dashboard", contactId: c2, companyId: co2, value: 420000, stage: "Negotiation", close: todayStr(6) },
      { id: uid(), title: "Appointment booking system", contactId: c3, companyId: co3, value: 95000, stage: "New Lead", close: todayStr(25) },
      { id: uid(), title: "Landing page + ads setup", contactId: c4, companyId: "", value: 35000, stage: "Qualified", close: todayStr(9) },
      { id: uid(), title: "Inventory module phase 1", contactId: c2, companyId: co2, value: 260000, stage: "Won", close: todayStr(-14) },
      { id: uid(), title: "POS billing rollout", contactId: c1, companyId: co1, value: 140000, stage: "Lost", close: todayStr(-5) }
    ],
    activities: [
      { id: uid(), title: "Call Priya about proposal pricing", type: "Call", due: todayStr(0), contactId: c1, done: false },
      { id: uid(), title: "Send revised quote to Kaveri Logistics", type: "Email", due: todayStr(-1), contactId: c2, done: false },
      { id: uid(), title: "Demo booking system for Ananya Clinics", type: "Demo", due: todayStr(3), contactId: c3, done: false },
      { id: uid(), title: "Kickoff meeting - inventory module", type: "Meeting", due: todayStr(-10), contactId: c2, done: true }
    ]
  };
}

var state;
try {
  var raw = localStorage.getItem(KEY);
  state = raw ? JSON.parse(raw) : seed();
  if (!state.contacts || !state.deals || !state.companies || !state.activities) state = seed();
} catch (e) { state = seed(); }

function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: keep working in memory */ } }
function msg(t) { $("msg").textContent = t; }
function contactName(id) { var c = state.contacts.filter(function (x) { return x.id === id; })[0]; return c ? c.name : "—"; }
function companyName(id) { var c = state.companies.filter(function (x) { return x.id === id; })[0]; return c ? c.name : "—"; }
function query() { return $("globalSearch").value.trim().toLowerCase(); }
function matches() {
  var q = query(); if (!q) return true;
  for (var i = 0; i < arguments.length; i++) {
    if (String(arguments[i] || "").toLowerCase().indexOf(q) !== -1) return true;
  }
  return false;
}

/* ---------- stats ---------- */
function stats() {
  var open = state.deals.filter(function (d) { return d.stage !== "Won" && d.stage !== "Lost"; });
  var won = state.deals.filter(function (d) { return d.stage === "Won"; });
  var lost = state.deals.filter(function (d) { return d.stage === "Lost"; });
  var pipeline = open.reduce(function (s, d) { return s + d.value; }, 0);
  var wonValue = won.reduce(function (s, d) { return s + d.value; }, 0);
  var closed = won.length + lost.length;
  var conversion = closed ? Math.round((won.length / closed) * 100) : 0;
  var avg = state.deals.length ? Math.round(state.deals.reduce(function (s, d) { return s + d.value; }, 0) / state.deals.length) : 0;
  var overdue = state.activities.filter(function (a) { return !a.done && a.due < todayStr(0); }).length;
  return { open: open, won: won, lost: lost, pipeline: pipeline, wonValue: wonValue, conversion: conversion, avg: avg, overdue: overdue };
}

function renderDashboard() {
  var s = stats();
  var cards = [
    ["", inr(s.pipeline), "Open pipeline (" + s.open.length + " deals)"],
    ["green", inr(s.wonValue), "Won revenue (" + s.won.length + " deals)"],
    ["amber", s.conversion + "%", "Win rate (won / closed)"],
    ["", inr(s.avg), "Average deal value"],
    ["", String(state.contacts.length), "Contacts (" + state.companies.length + " companies)"],
    ["red", String(s.overdue), "Overdue activities"]
  ];
  $("statGrid").innerHTML = cards.map(function (c) {
    return '<div class="stat ' + c[0] + '"><div class="v">' + esc(c[1]) + '</div><div class="l">' + esc(c[2]) + "</div></div>";
  }).join("");

  var byStage = STAGES.map(function (st) {
    return state.deals.filter(function (d) { return d.stage === st; }).reduce(function (sum, d) { return sum + d.value; }, 0);
  });
  var max = Math.max.apply(null, byStage.concat([1]));
  $("barChart").innerHTML = STAGES.map(function (st, i) {
    var pct = Math.round((byStage[i] / max) * 100);
    return '<div class="bar-row"><span>' + esc(st) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + pct + "%;background:" + STAGE_COLORS[i] + '"></div></div><span>' + inr(byStage[i]) + "</span></div>";
  }).join("");

  var counts = STAGES.map(function (st) { return state.deals.filter(function (d) { return d.stage === st; }).length; });
  var total = counts.reduce(function (a, b) { return a + b; }, 0);
  var R = 62, C = 2 * Math.PI * R, offset = 0, circles = "";
  counts.forEach(function (n, i) {
    if (!n || !total) return;
    var len = (n / total) * C;
    circles += '<circle cx="80" cy="80" r="' + R + '" fill="none" stroke="' + STAGE_COLORS[i] + '" stroke-width="26" stroke-dasharray="' + len + " " + (C - len) + '" stroke-dashoffset="' + (-offset) + '" transform="rotate(-90 80 80)"></circle>';
    offset += len;
  });
  $("donutChart").innerHTML =
    '<svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Deals by stage chart">' + circles +
    '<text x="80" y="76" text-anchor="middle" font-size="26" font-weight="700" fill="#102a2a">' + total + '</text>' +
    '<text x="80" y="96" text-anchor="middle" font-size="12" fill="#5b7373">deals</text></svg>' +
    '<div class="legend">' + STAGES.map(function (st, i) {
      return "<div><i style=\"background:" + STAGE_COLORS[i] + '"></i>' + esc(st) + ": " + counts[i] + "</div>";
    }).join("") + "</div>";

  var top = s.open.slice().sort(function (a, b) { return b.value - a.value; }).slice(0, 5);
  $("topDeals").innerHTML = top.length ? top.map(function (d) {
    return '<div class="list-row"><span>' + esc(d.title) + " <span class=\"badge\">" + esc(d.stage) + "</span><br><small>" + esc(companyName(d.companyId)) + "</small></span><strong>" + inr(d.value) + "</strong></div>";
  }).join("") : '<p class="empty">No open deals.</p>';

  var up = state.activities.filter(function (a) { return !a.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 5);
  $("dashActivities").innerHTML = up.length ? up.map(function (a) {
    var od = a.due < todayStr(0);
    return '<div class="list-row"><span>' + esc(a.title) + "<br><small>" + esc(a.type) + " · " + esc(contactName(a.contactId)) + '</small></span><span class="' + (od ? "overdue" : "") + '">' + esc(a.due) + (od ? " (overdue)" : "") + "</span></div>";
  }).join("") : '<p class="empty">Nothing pending. Add an activity.</p>';
}

/* ---------- pipeline ---------- */
function sortedDeals(list) {
  var mode = $("dealSort").value, arr = list.slice();
  if (mode === "value-desc") arr.sort(function (a, b) { return b.value - a.value; });
  else if (mode === "value-asc") arr.sort(function (a, b) { return a.value - b.value; });
  else if (mode === "close-asc") arr.sort(function (a, b) { return (a.close || "9999") < (b.close || "9999") ? -1 : 1; });
  else arr.sort(function (a, b) { return a.title.localeCompare(b.title); });
  return arr;
}
function renderBoard() {
  $("board").innerHTML = STAGES.map(function (st, si) {
    var deals = sortedDeals(state.deals.filter(function (d) {
      return d.stage === st && matches(d.title, contactName(d.contactId), companyName(d.companyId), d.stage);
    }));
    var total = deals.reduce(function (s, d) { return s + d.value; }, 0);
    var cards = deals.map(function (d) {
      return '<article class="deal ' + (st === "Won" ? "won" : st === "Lost" ? "lost" : "") + '" draggable="true" data-deal="' + d.id + '">' +
        '<div class="t">' + esc(d.title) + '</div>' +
        '<div class="m">' + esc(contactName(d.contactId)) + " · " + esc(companyName(d.companyId)) + "<br>Close: " + esc(d.close || "not set") + "</div>" +
        '<div class="val">' + inr(d.value) + "</div>" +
        '<div class="row-actions">' +
        (si > 0 ? '<button class="small" data-move="-1" data-id="' + d.id + '">Move back</button>' : "") +
        (si < STAGES.length - 1 ? '<button class="small" data-move="1" data-id="' + d.id + '">Move next</button>' : "") +
        '<button class="small" data-edit-deal="' + d.id + '">Edit</button>' +
        '<button class="small danger" data-del-deal="' + d.id + '">Delete</button>' +
        "</div></article>";
    }).join("");
    return '<div class="col" data-stage="' + esc(st) + '"><h3>' + esc(st) + " (" + deals.length + ')</h3><div class="col-total">' + inr(total) + "</div>" + (cards || '<p class="empty">No deals</p>') + "</div>";
  }).join("");

  Array.prototype.forEach.call(document.querySelectorAll("[data-move]"), function (b) {
    b.addEventListener("click", function () { moveDeal(b.getAttribute("data-id"), Number(b.getAttribute("data-move"))); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-edit-deal]"), function (b) {
    b.addEventListener("click", function () { editDeal(b.getAttribute("data-edit-deal")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-del-deal]"), function (b) {
    b.addEventListener("click", function () { deleteDeal(b.getAttribute("data-del-deal"), b); });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".deal"), function (card) {
    card.addEventListener("dragstart", function (e) {
      if (e.dataTransfer) { e.dataTransfer.setData("text/plain", card.getAttribute("data-deal")); e.dataTransfer.effectAllowed = "move"; }
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".col"), function (col) {
    col.addEventListener("dragover", function (e) { e.preventDefault(); col.classList.add("drop"); });
    col.addEventListener("dragleave", function () { col.classList.remove("drop"); });
    col.addEventListener("drop", function (e) {
      e.preventDefault(); col.classList.remove("drop");
      var id = e.dataTransfer ? e.dataTransfer.getData("text/plain") : "";
      setDealStage(id, col.getAttribute("data-stage"));
    });
  });
}
function setDealStage(id, stage) {
  var d = state.deals.filter(function (x) { return x.id === id; })[0];
  if (!d || STAGES.indexOf(stage) === -1) return;
  d.stage = stage; save(); renderAll(); msg('Deal "' + d.title + '" moved to ' + stage + ".");
}
function moveDeal(id, dir) {
  var d = state.deals.filter(function (x) { return x.id === id; })[0];
  if (!d) return;
  var i = STAGES.indexOf(d.stage) + dir;
  if (i < 0 || i >= STAGES.length) return;
  setDealStage(id, STAGES[i]);
}
function editDeal(id) {
  var d = state.deals.filter(function (x) { return x.id === id; })[0];
  if (!d) return;
  $("dealId").value = d.id; $("dealTitle").value = d.title; $("dealContact").value = d.contactId || "";
  $("dealCompany").value = d.companyId || ""; $("dealValue").value = d.value; $("dealStage").value = d.stage;
  $("dealClose").value = d.close || ""; $("dealFormTitle").textContent = "Edit deal"; $("dealErr").textContent = "";
  $("dealTitle").focus();
}
function clearDealForm() {
  $("dealForm").reset(); $("dealId").value = ""; $("dealFormTitle").textContent = "Add deal"; $("dealErr").textContent = "";
}
function deleteDeal(id, btn) {
  if (btn.getAttribute("data-armed") !== "1") { btn.setAttribute("data-armed", "1"); btn.textContent = "Confirm delete?"; return; }
  state.deals = state.deals.filter(function (d) { return d.id !== id; });
  save(); renderAll(); msg("Deal deleted.");
}

/* ---------- contacts ---------- */
function renderContacts() {
  var sf = $("contactStatusFilter").value, src = $("contactSourceFilter").value, sort = $("contactSort").value;
  var list = state.contacts.filter(function (c) {
    return (!sf || c.status === sf) && (!src || c.source === src) &&
      matches(c.name, c.email, c.phone, companyName(c.companyId), c.status, c.source);
  });
  if (sort === "name-asc") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  else if (sort === "name-desc") list.sort(function (a, b) { return b.name.localeCompare(a.name); });
  else list.sort(function (a, b) { return (b.created || 0) - (a.created || 0); });

  if (!list.length) { $("contactList").innerHTML = '<p class="empty">No contacts match. Add one above or clear search/filters.</p>'; return; }
  $("contactList").innerHTML = "<table><thead><tr><th>Name</th><th>Email / Phone</th><th>Company</th><th>Status</th><th>Source</th><th>Deals</th><th>Actions</th></tr></thead><tbody>" +
    list.map(function (c) {
      var dc = state.deals.filter(function (d) { return d.contactId === c.id; }).length;
      return "<tr><td><strong>" + esc(c.name) + "</strong></td><td>" + esc(c.email) + "<br><small>" + esc(c.phone || "—") + "</small></td><td>" +
        esc(companyName(c.companyId)) + '</td><td><span class="badge ' + esc(c.status.toLowerCase()) + '">' + esc(c.status) + "</span></td><td>" + esc(c.source) +
        "</td><td>" + dc + '</td><td><div class="row-actions"><button class="small" data-edit-contact="' + c.id + '">Edit</button>' +
        '<button class="small danger" data-del-contact="' + c.id + '">Delete</button></div></td></tr>';
    }).join("") + "</tbody></table>";

  Array.prototype.forEach.call(document.querySelectorAll("[data-edit-contact]"), function (b) {
    b.addEventListener("click", function () { editContact(b.getAttribute("data-edit-contact")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-del-contact]"), function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-armed") !== "1") { b.setAttribute("data-armed", "1"); b.textContent = "Confirm?"; return; }
      var id = b.getAttribute("data-del-contact");
      state.contacts = state.contacts.filter(function (c) { return c.id !== id; });
      state.deals.forEach(function (d) { if (d.contactId === id) d.contactId = ""; });
      state.activities.forEach(function (a) { if (a.contactId === id) a.contactId = ""; });
      save(); renderAll(); msg("Contact deleted. Linked deals kept without a contact.");
    });
  });
}
function editContact(id) {
  var c = state.contacts.filter(function (x) { return x.id === id; })[0];
  if (!c) return;
  $("contactId").value = c.id; $("contactName").value = c.name; $("contactEmail").value = c.email;
  $("contactPhone").value = c.phone || ""; $("contactCompany").value = c.companyId || "";
  $("contactStatus").value = c.status; $("contactSource").value = c.source;
  $("contactFormTitle").textContent = "Edit contact"; $("contactErr").textContent = "";
}
function clearContactForm() {
  $("contactForm").reset(); $("contactId").value = ""; $("contactFormTitle").textContent = "Add contact"; $("contactErr").textContent = "";
}

/* ---------- companies ---------- */
function renderCompanies() {
  var list = state.companies.filter(function (c) { return matches(c.name, c.industry, c.city); });
  $("companyGrid").innerHTML = list.length ? list.map(function (c) {
    var contacts = state.contacts.filter(function (x) { return x.companyId === c.id; }).length;
    var deals = state.deals.filter(function (x) { return x.companyId === c.id; });
    var value = deals.reduce(function (s, d) { return s + d.value; }, 0);
    return '<div class="company"><h3>' + esc(c.name) + "</h3><p>" + esc(c.industry || "Industry not set") + " · " + esc(c.city || "City not set") + "</p>" +
      "<p>Employees: " + esc(c.size || "—") + " · Contacts: " + contacts + "</p><p>Deals: " + deals.length + " · Total value: <strong>" + inr(value) + "</strong></p>" +
      '<div class="row-actions"><button class="small" data-edit-company="' + c.id + '">Edit</button><button class="small danger" data-del-company="' + c.id + '">Delete</button></div></div>';
  }).join("") : '<p class="empty">No companies match.</p>';

  Array.prototype.forEach.call(document.querySelectorAll("[data-edit-company]"), function (b) {
    b.addEventListener("click", function () {
      var c = state.companies.filter(function (x) { return x.id === b.getAttribute("data-edit-company"); })[0];
      if (!c) return;
      $("companyId").value = c.id; $("companyName").value = c.name; $("companyIndustry").value = c.industry || "";
      $("companyCity").value = c.city || ""; $("companySize").value = c.size || "";
      $("companyFormTitle").textContent = "Edit company";
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-del-company]"), function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-armed") !== "1") { b.setAttribute("data-armed", "1"); b.textContent = "Confirm?"; return; }
      var id = b.getAttribute("data-del-company");
      state.companies = state.companies.filter(function (c) { return c.id !== id; });
      state.contacts.forEach(function (c) { if (c.companyId === id) c.companyId = ""; });
      state.deals.forEach(function (d) { if (d.companyId === id) d.companyId = ""; });
      save(); renderAll(); msg("Company deleted.");
    });
  });
}

/* ---------- activities ---------- */
function renderActivities() {
  var f = $("activityFilter").value, t = todayStr(0);
  var list = state.activities.filter(function (a) {
    if (f === "pending" && a.done) return false;
    if (f === "done" && !a.done) return false;
    if (f === "overdue" && (a.done || a.due >= t)) return false;
    return matches(a.title, a.type, contactName(a.contactId));
  }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });

  $("activityList").innerHTML = list.length ? list.map(function (a) {
    var od = !a.done && a.due < t;
    return '<div class="act ' + (a.done ? "done" : "") + '"><input type="checkbox" data-toggle-act="' + a.id + '"' + (a.done ? " checked" : "") + ' style="width:auto;margin-top:3px" aria-label="Mark done">' +
      '<div class="grow"><div class="t">' + esc(a.title) + '</div><div class="m">' + esc(a.type) + " · " + esc(contactName(a.contactId)) +
      ' · Due <span class="' + (od ? "overdue" : "") + '">' + esc(a.due) + (od ? " (overdue)" : "") + "</span></div></div>" +
      '<button class="small danger" data-del-act="' + a.id + '">Delete</button></div>';
  }).join("") : '<p class="empty">No activities in this filter.</p>';

  Array.prototype.forEach.call(document.querySelectorAll("[data-toggle-act]"), function (cb) {
    cb.addEventListener("change", function () {
      var a = state.activities.filter(function (x) { return x.id === cb.getAttribute("data-toggle-act"); })[0];
      if (a) { a.done = cb.checked; save(); renderAll(); msg(a.done ? "Activity marked done." : "Activity reopened."); }
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-del-act]"), function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-armed") !== "1") { b.setAttribute("data-armed", "1"); b.textContent = "Confirm?"; return; }
      state.activities = state.activities.filter(function (a) { return a.id !== b.getAttribute("data-del-act"); });
      save(); renderAll(); msg("Activity deleted.");
    });
  });
}

/* ---------- selects + render all ---------- */
function fillSelects() {
  var contactOpts = '<option value="">No contact</option>' + state.contacts.map(function (c) {
    return '<option value="' + c.id + '">' + esc(c.name) + "</option>";
  }).join("");
  var companyOpts = '<option value="">No company</option>' + state.companies.map(function (c) {
    return '<option value="' + c.id + '">' + esc(c.name) + "</option>";
  }).join("");
  [["dealContact", contactOpts], ["activityContact", contactOpts], ["dealCompany", companyOpts], ["contactCompany", companyOpts]].forEach(function (pair) {
    var el = $(pair[0]), keep = el.value; el.innerHTML = pair[1]; el.value = keep;
  });
  $("dealStage").innerHTML = STAGES.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("");
}
function renderAll() { fillSelects(); renderDashboard(); renderBoard(); renderContacts(); renderCompanies(); renderActivities(); }

/* ---------- forms ---------- */
$("dealForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var title = $("dealTitle").value.trim(), value = Number($("dealValue").value);
  if (!title) { $("dealErr").textContent = "Deal title is required."; return; }
  if (!isFinite(value) || value <= 0) { $("dealErr").textContent = "Deal value must be a positive amount in INR."; return; }
  var id = $("dealId").value;
  var data = { title: title, contactId: $("dealContact").value, companyId: $("dealCompany").value, value: Math.round(value), stage: $("dealStage").value, close: $("dealClose").value };
  if (id) {
    var d = state.deals.filter(function (x) { return x.id === id; })[0];
    if (d) Object.assign(d, data);
    msg("Deal updated.");
  } else {
    data.id = uid(); state.deals.push(data); msg("Deal added to " + data.stage + ".");
  }
  save(); clearDealForm(); renderAll();
});
$("dealCancel").addEventListener("click", clearDealForm);

$("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var name = $("contactName").value.trim(), email = $("contactEmail").value.trim();
  if (!name) { $("contactErr").textContent = "Contact name is required."; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $("contactErr").textContent = "Enter a valid email address."; return; }
  var id = $("contactId").value;
  var dupe = state.contacts.some(function (c) { return c.email.toLowerCase() === email.toLowerCase() && c.id !== id; });
  if (dupe) { $("contactErr").textContent = "Another contact already uses this email."; return; }
  var data = { name: name, email: email, phone: $("contactPhone").value.trim(), companyId: $("contactCompany").value, status: $("contactStatus").value, source: $("contactSource").value };
  if (id) {
    var c = state.contacts.filter(function (x) { return x.id === id; })[0];
    if (c) Object.assign(c, data);
    msg("Contact updated.");
  } else {
    data.id = uid(); data.created = Date.now(); state.contacts.push(data); msg("Contact added.");
  }
  save(); clearContactForm(); renderAll();
});
$("contactCancel").addEventListener("click", clearContactForm);

$("companyForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var name = $("companyName").value.trim();
  if (!name) { $("companyErr").textContent = "Company name is required."; return; }
  var size = $("companySize").value === "" ? "" : Number($("companySize").value);
  if (size !== "" && (!isFinite(size) || size < 1)) { $("companyErr").textContent = "Employees must be 1 or more."; return; }
  var id = $("companyId").value;
  var data = { name: name, industry: $("companyIndustry").value.trim(), city: $("companyCity").value.trim(), size: size };
  if (id) {
    var c = state.companies.filter(function (x) { return x.id === id; })[0];
    if (c) Object.assign(c, data);
    msg("Company updated.");
  } else {
    data.id = uid(); state.companies.push(data); msg("Company added.");
  }
  save(); $("companyForm").reset(); $("companyId").value = ""; $("companyFormTitle").textContent = "Add company"; $("companyErr").textContent = "";
  renderAll();
});
$("companyCancel").addEventListener("click", function () {
  $("companyForm").reset(); $("companyId").value = ""; $("companyFormTitle").textContent = "Add company"; $("companyErr").textContent = "";
});

$("activityForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var title = $("activityTitle").value.trim(), due = $("activityDue").value;
  if (!title) { $("activityErr").textContent = "Activity title is required."; return; }
  if (!due) { $("activityErr").textContent = "Pick a due date."; return; }
  state.activities.push({ id: uid(), title: title, type: $("activityType").value, due: due, contactId: $("activityContact").value, done: false });
  save(); $("activityForm").reset(); $("activityErr").textContent = ""; renderAll(); msg("Activity added.");
});

/* ---------- nav / filters / misc ---------- */
Array.prototype.forEach.call(document.querySelectorAll(".nav-btn"), function (b) {
  b.addEventListener("click", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".nav-btn"), function (x) { x.classList.remove("active"); });
    b.classList.add("active");
    ["dashboard", "pipeline", "contacts", "companies", "activities"].forEach(function (v) {
      $("view-" + v).classList.toggle("hidden", v !== b.getAttribute("data-view"));
    });
  });
});
["globalSearch"].forEach(function (id) { $(id).addEventListener("input", renderAll); });
["dealSort", "contactStatusFilter", "contactSourceFilter", "contactSort", "activityFilter"].forEach(function (id) {
  $(id).addEventListener("change", renderAll);
});
$("resetBtn").addEventListener("click", function () {
  if (this.getAttribute("data-armed") !== "1") { this.setAttribute("data-armed", "1"); this.textContent = "Confirm reset?"; return; }
  state = seed(); save(); this.removeAttribute("data-armed"); this.textContent = "Reset demo data";
  clearDealForm(); clearContactForm(); renderAll(); msg("Demo data reset to seed records.");
});
$("exportBtn").addEventListener("click", function () {
  try {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "crm-export.json"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
    msg("CRM data exported as JSON.");
  } catch (e) {
    msg("Download not available in this browser.");
  }
});

save();
renderAll();
window.CRM162 = { getState: function () { return state; }, stats: stats, setDealStage: setDealStage, STAGES: STAGES };
