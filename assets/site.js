/* QYRON Solutions public site.
   Packages, segments and demo FAQs are baked in from QYRON Autonomous 1.0.1, so the page works with no server and no internet.
   On GitHub Pages the enquiry form POSTs to FORM_ENDPOINT. If that request fails, it opens a pre-filled email.
   When the page is served from the QYRON Pi (same origin as /api/v1/business) enquiries are stored on the Pi first.

   ENQUIRY_EMAIL  — business mailbox for the mailto fallback
   FORM_ENDPOINT  — platform enquiry URL. POSTs JSON {name, email, phone, business, message}.
                    A failed or timed-out request opens the pre-filled email instead.
   PRIVACY_EMAIL  — shown in the UK GDPR notice (can be the same as ENQUIRY_EMAIL)
*/
const ENQUIRY_EMAIL = "hello@tyetron.co.uk";
const FORM_ENDPOINT = "https://app.tyetron.co.uk/api/enquiries";
const PRIVACY_EMAIL = "hello@tyetron.co.uk";
/* Free Render services can take about 30 seconds to wake. Wait past that, then use email. */
const FORM_TIMEOUT_MS = 60000;
/* Business phone number, the same one the QYRON Pi business profile publishes. Used for the text and WhatsApp buttons. */
const CONTACT_PHONE = "+447895126922";
const BUSINESS_API = "/api/v1/business";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const gbp = (p) => "£" + (p / 100).toLocaleString("en-GB", { maximumFractionDigits: 0 });

const PACKAGES = [
  { id: "starter", name: "Tyetron Starter", monthly_p: 4900, setup_p: 9900,
    summary: "Website AI receptionist, FAQs and lead capture",
    features: ["1 AI receptionist on your website", "Up to 30 FAQs answered instantly", "Lead capture with consent", "Monthly enquiry summary", "Developer widget helper included"],
    limits: { chats_per_month: 1500, ai_answers_per_month: 300, support_hours_per_month: 1, support_response: "2 working days" } },
  { id: "business", name: "Tyetron Business", monthly_p: 9900, setup_p: 39900,
    summary: "Receptionist, booking integration and reporting",
    features: ["Everything in Starter", "Booking requests or calendar link", "Weekly report: enquiries, missed calls, top questions", "2 agents (e.g. website + WhatsApp)"],
    limits: { chats_per_month: 4000, ai_answers_per_month: 1000, support_hours_per_month: 2, support_response: "1 working day" } },
  { id: "pro", name: "Tyetron Pro", monthly_p: 19900, setup_p: 79900,
    summary: "Multiple workflows, integrations and priority support",
    features: ["Everything in Business", "Up to 5 agents and workflows", "Integrations (calendar, CRM, sheets)", "Priority support, same working day"],
    limits: { chats_per_month: 10000, ai_answers_per_month: 3000, support_hours_per_month: 4, support_response: "same working day" } },
];
const OVERAGE = { per_1000_chats_p: 1000, support_hour_p: 4000 };
const PILOT = "14-day free pilot, no card needed, cancel any time. Monthly plans, 30 days' notice.";
const VAT_NOTE = "No VAT charged: Tyetron Solutions is not VAT-registered.";

const SEGMENTS = [
  { id: "beauty", name: "Barbershops and beauty salons" },
  { id: "food", name: "Takeaways, restaurants and caterers" },
  { id: "trades", name: "Plumbers, electricians and cleaning companies" },
  { id: "property", name: "Estate agents and property managers" },
  { id: "it", name: "IT help: Wi-Fi, CCTV or Raspberry Pi setup" },
  { id: "other", name: "Other" },
];

const Q = (q, a, ...keywords) => ({ q, a, keywords });
const AGENTS = [
  { id: "receptionist", demo_business: "Fade & Shine Barbers (demo)",
    greeting: "Hi! I'm the Fade & Shine assistant. I can answer questions or request a booking for you.",
    book_words: ["book", "booking", "appointment", "slot", "reserve"],
    intake: "full name, mobile number, service wanted, and preferred day and time",
    faqs: [
      Q("What are your opening hours?", "Tuesday to Saturday 9am–6pm, late night Thursday until 8pm, closed Sunday and Monday.",
        "open", "opening", "hours", "close", "closing", "closed", "time", "today", "sunday", "monday", "thursday", "saturday", "late"),
      Q("How much is a haircut?", "Skin fade £22, scissor cut £20, beard trim £10, kids (under 12) £15.",
        "much", "price", "prices", "cost", "charge", "haircut", "fade", "trim", "beard", "kids", "child", "£"),
      Q("Do you take walk-ins?", "Yes when a chair is free, but booking guarantees your slot.", "walk", "walkin", "walk-in", "without", "turn"),
      Q("What is your cancellation policy?", "Please give at least 24 hours' notice so we can offer the slot to someone else.",
        "cancel", "cancellation", "reschedule", "late", "miss"),
      Q("Do you send reminders?", "Yes, a reminder is sent the day before your appointment.", "reminder", "remind", "text", "forget"),
    ] },
  { id: "menu-assistant", demo_business: "Spice Route Kitchen (demo)",
    greeting: "Welcome to Spice Route Kitchen! Ask me about the menu, allergens, catering or table reservations.",
    book_words: ["book", "booking", "reserve", "reservation", "table"],
    intake: "full name, phone number, request type, date and time, and number of guests",
    faqs: [
      Q("What are your opening hours?", "Every day 5pm–11pm, Friday and Saturday until midnight.",
        "open", "opening", "hours", "close", "closing", "time", "tonight", "today", "late", "midnight"),
      Q("Do you deliver?", "We deliver within 3 miles only; delivery is free on orders over £25.", "deliver", "delivery", "miles", "free", "postcode", "distance"),
      Q("Do you have vegetarian or vegan options?", "Yes, vegetarian and vegan dishes are marked on the menu.",
        "vegetarian", "vegan", "veggie", "plant", "meat", "halal"),
      Q("Can you tell me about allergens?", "Allergen information is available for every dish; please tell us your allergy and staff will confirm before you order.",
        "allergen", "allergens", "allergy", "allergic", "nut", "nuts", "gluten", "dairy", "peanut"),
      Q("Do you do catering?", "Yes, for events of 20 to 200 guests; we need at least 7 days' notice.",
        "catering", "cater", "event", "party", "wedding", "guests"),
    ] },
  { id: "lead-qualifier", demo_business: "BrightSpark Plumbing & Electrical (demo)",
    greeting: "Hi, you've reached BrightSpark. Tell me what you need doing and I'll get you a quote or a booking.",
    book_words: ["book", "booking", "appointment", "visit", "come"],
    intake: "full name, phone number, postcode, job type, urgency, and a description of the job",
    faqs: [
      Q("What areas do you cover?", "We cover the town and surrounding villages within 15 miles; the team will confirm your postcode.",
        "area", "areas", "cover", "postcode", "miles", "come", "travel", "near"),
      Q("Do you offer emergency call-outs?", "Yes, 24/7 for leaks, no heating and electrical faults. Send your name, phone and postcode and the team will confirm the call-out fee and arrival time.",
        "emergency", "urgent", "call-out", "callout", "24/7", "tonight", "leak", "burst", "flood"),
      Q("Are your engineers qualified?", "Yes, Gas Safe registered and NICEIC approved, and fully insured.",
        "qualified", "gas", "safe", "niceic", "insured", "insurance", "certified", "registered"),
      Q("Do you give free quotes?", "Yes, free no-obligation quotes for planned work.", "quote", "quotes", "estimate", "free", "price", "cost"),
      Q("Do you guarantee your work?", "All workmanship carries a 12-month guarantee.", "guarantee", "warranty", "guaranteed"),
    ] },
  { id: "property-assistant", demo_business: "Keystone Lettings (demo)",
    greeting: "Hello, I'm the Keystone Lettings assistant. I can help with viewings, property questions or maintenance reports.",
    book_words: ["book", "booking", "arrange", "schedule"],
    intake: "full name, phone number, enquiry type, property address or reference, and availability or urgency",
    faqs: [
      Q("How do I book a viewing?", "Tell me the property and your availability and we'll confirm a viewing slot.",
        "viewing", "view", "see", "visit", "look"),
      Q("What do I need to apply?", "Photo ID, proof of address, proof of income and references; a holding deposit of up to one week's rent applies.",
        "apply", "application", "documents", "deposit", "references", "need", "referencing"),
      Q("Are pets allowed?", "Some properties accept pets with landlord approval; ask about the specific property.",
        "pet", "pets", "dog", "cat", "animal"),
      Q("How do I report a repair?", "Describe the problem, its location and a photo if possible; emergencies (no heating, leaks, unsafe electrics) are prioritised.",
        "repair", "repairs", "broken", "fix", "maintenance", "leak", "boiler", "heating", "mould", "report"),
      Q("When is rent due?", "On the date in your tenancy agreement, usually monthly in advance.",
        "rent", "due", "pay", "payment", "monthly"),
    ] },
];

const STOP = new Set("a an the is are am do does did you your yours i me my we our us can could would will shall should please to of for on in at it its be have has what whats when where how who which there this that and or if with hi hello hey thanks thank ok okay any about tell know".split(" "));
const WEAK = new Set(["need", "see", "look", "come", "free", "time", "late", "today", "tonight", "near", "much", "pay", "report", "visit", "text", "turn"]);
function tokens(s) {
  s = String(s).toLowerCase().replace(/’/g, "'");
  const out = [];
  const re = /£|[a-z0-9]+(?:[-/'][a-z0-9]+)*/g;
  let m;
  while ((m = re.exec(s))) {
    const w = m[0].replace(/'s$/, "");
    if (!STOP.has(w)) out.push(w);
  }
  return out;
}
function stem(w) { return w.length > 4 ? w.replace(/(ings|ing|es|s|ed)$/, "") : w; }
function matchFaq(agent, message) {
  const toks = tokens(message);
  if (!toks.length || toks.length > 18) return null;
  const st = new Set(toks.flatMap((t) => [t, stem(t)]));
  const scored = agent.faqs.map((f) => {
    const hit = f.keywords.reduce((n, k) => n + ((st.has(k) || st.has(stem(k))) ? (WEAK.has(k) ? 0.5 : 1) : 0), 0);
    return [hit, f];
  }).sort((a, b) => b[0] - a[0]);
  const best = scored[0] || [0, null];
  const second = scored[1] ? scored[1][0] : 0;
  const book = agent.book_words.some((w) => st.has(w));
  const faqIsBooking = best[1] && [...agent.book_words, "view"].some((w) => best[1].q.toLowerCase().includes(w));
  if (book && !faqIsBooking) return { kind: "intake", reply: "I can request that for you. Please send your " + agent.intake + ", and the team will confirm." };
  if (best[0] >= 1.5 && second >= 1.5 && toks.length >= 5) return { kind: "faq", reply: best[1].a + " " + scored[1][1].a };
  if (best[0] >= 1 && best[0] > second) return { kind: "faq", reply: best[1].a };
  return null;
}
const SRC = { faq: "instant answer", intake: "booking request" };
const FALLBACK = "Thanks for your message. Please leave your name and phone number and a member of the team will get back to you shortly.";

let current = null;
function add(cls, text, src) {
  const d = document.createElement("div"); d.className = "msg " + cls; d.textContent = text;
  if (src) { const s = document.createElement("span"); s.className = "src"; s.textContent = src; d.appendChild(s); }
  $("#log").appendChild(d); $("#log").scrollTop = 1e9;
}
function pick(id) {
  current = AGENTS.find((x) => x.id === id); if (!current) return;
  $("#log").textContent = ""; add("bot", current.greeting);
  $("#faqs").innerHTML = current.faqs.slice(0, 3).map((f) => `<button class="q-btn" type="button">${esc(f.q)}</button>`).join("");
  $("#faqs").querySelectorAll("button").forEach((b) => { b.onclick = () => send(b.textContent); });
}
function send(t) {
  t = t.trim(); if (!t || !current) return;
  add("me", t); $("#chatIn").value = "";
  const m = matchFaq(current, t);
  if (m) add("bot", m.reply, SRC[m.kind] || "");
  else add("bot", FALLBACK, "instant answer");
}

function renderPackages() {
  $("#pk").innerHTML = PACKAGES.map((p) => `<div class="q-panel card ${p.id === "business" ? "pop" : ""}"><h4>${esc(p.name)}</h4>${p.id === "business" ? '<span class="q-chip">Recommended</span>' : ""}
    <div class="price">${gbp(p.monthly_p)}/mo<small>${gbp(p.setup_p)} setup</small></div><div>${esc(p.summary)}</div>
    <ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
    <div class="lim">Includes ${p.limits.chats_per_month.toLocaleString("en-GB")} chats and ${p.limits.ai_answers_per_month.toLocaleString("en-GB")} AI-written answers a month, ${p.limits.support_hours_per_month}h support (reply within ${esc(p.limits.support_response)}).</div>
    <a class="q-btn ${p.id === "business" ? "q-btn-primary" : ""}" href="#contact" data-plan="${p.id}">Start a free pilot</a></div>`).join("");
  $("#pkNote").textContent = `${PILOT} Extra chats ${gbp(OVERAGE.per_1000_chats_p)} per 1,000; extra support ${gbp(OVERAGE.support_hour_p)}/hour. ${VAT_NOTE}`;
  document.querySelectorAll("[data-plan]").forEach((a) => { a.onclick = () => { const msg = $("#e_msg"); const plan = `Interested in the ${a.dataset.plan} package.`; const rest = msg.value.replace(/^Interested in the (?:starter|business|pro) package\.\s*/i, ""); msg.value = (plan + (rest ? "\n\n" + rest : "")).slice(0, 2000); }; });
}

function enquiryBody(f) {
  const fields = f || readEnquiry();
  const seg = SEGMENTS.find((s) => s.id === fields.segment);
  return [
    "Tyetron Solutions enquiry",
    "",
    "Name: " + fields.name,
    "Business: " + (fields.business || "(not given)"),
    "Type: " + (seg ? seg.name : fields.segment),
    "Email: " + (fields.email || "(not given)"),
    "Phone: " + (fields.phone || "(not given)"),
    "Message: " + (fields.message || "(none)"),
  ].join("\n");
}

/* ---- Pi mode: only when this page is served by the QYRON Pi (same-origin business API) ---- */
let PI = null;
const ON_STATIC_HOST = ["tyetron.co.uk", "www.tyetron.co.uk", "tyetron.com", "www.tyetron.com"].includes(location.hostname) || /\.github\.io$/i.test(location.hostname) || !/^https?:$/.test(location.protocol);
async function piGet(path) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 4000);
  try {
    const r = await fetch(BUSINESS_API + path, { headers: { Accept: "application/json" }, cache: "no-store", signal: ctl.signal });
    if (!r.ok || !/json/i.test(r.headers.get("content-type") || "")) return null;
    return await r.json();
  } catch (e) { return null; } finally { clearTimeout(t); }
}
async function detectPi() {
  if (ON_STATIC_HOST) return; /* GitHub Pages and file: never probe, so there is no failed request in the console */
  const prof = await piGet("/profile");
  if (!prof || !["QYRON Solutions", "Awover Systems", "Tyetron Solutions"].includes(prof.name) || !prof.privacy_notice) return; /* not the QYRON business API */
  const seg = await piGet("/segments");
  const ids = new Set(((seg && seg.segments) || []).map((x) => x.id));
  if (!ids.size) return;
  PI = { profile: prof, segIds: ids, segs: (seg && seg.segments) || [] };
  /* any segment the Pi knows that the page does not list yet */
  PI.segs.forEach((x) => { if (!SEGMENTS.some((y) => y.id === x.id)) SEGMENTS.push({ id: x.id, name: x.name }); });
  $("#e_seg").innerHTML = '<option value="">Choose…</option>' + SEGMENTS.map((x) => '<option value="' + esc(x.id) + '">' + esc(x.name) + "</option>").join("");
  const pn = prof.privacy_notice;
  if (pn && $("#privacy")) $("#privacy").innerHTML = ["controller", "contact", "what", "why", "where", "retention", "rights"].filter((k) => pn[k])
    .map((k) => "<dt>" + esc(k[0].toUpperCase() + k.slice(1)) + "</dt><dd>" + esc(pn[k]) + "</dd>").join("");
  if (prof.consent_text) $("#consentText").textContent = prof.consent_text;
  setupMessageButtons(prof.contact_phone || CONTACT_PHONE);
}
function setupMessageButtons(phoneRaw) {
  const phone = String(phoneRaw || "").replace(/[^\d+]/g, "");
  const box = $("#msgus"), sms = $("#smsBtn"), wa = $("#waBtn"), note = $("#msgNote");
  if (!phone || !box) return;
  const ready = "Hi Tyetron Solutions, I would like to ask about ";
  sms.href = "sms:" + phone + "?&body=" + encodeURIComponent(ready);
  wa.href = "https://wa.me/" + phone.replace(/\D/g, "") + "?text=" + encodeURIComponent(ready);
  sms.hidden = false; wa.hidden = false; box.hidden = false; note.hidden = false;
}
/* The Pi only accepts the segments it lists. "IT help" and "Other" are not in its list yet, so keep the real choice in the message. */
function piPayload(payload) {
  const seg = SEGMENTS.find((x) => x.id === payload.segment);
  let segment = payload.segment, message = payload.message;
  if (!PI.segIds.has(segment)) {
    segment = PI.segIds.has("trades") ? "trades" : Array.from(PI.segIds)[0];
    const prefix = "[Business type chosen: " + (seg ? seg.name : payload.segment) + "]\n";
    message = (prefix + message).slice(0, 2000);
  }
  return { name: payload.name, business: payload.business, segment: segment, contact: payload.contact, message: message, website: $("#e_web").value, consent: true };
}
async function submitToPi(payload) {
  const st = $("#enqStatus");
  let status = 0, body = {};
  try {
    const ctl = new AbortController();
    const timeout = setTimeout(() => ctl.abort(), FORM_TIMEOUT_MS);
    const r = await fetch(BUSINESS_API + "/enquiry", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(piPayload(payload)), signal: ctl.signal }).finally(() => clearTimeout(timeout));
    status = r.status; body = await r.json().catch(() => ({}));
  } catch (e) { status = 0; }
  if (status === 201) { st.textContent = "Thanks! We will get back to you as soon as we can."; st.className = "status ok"; $("#contact").reset(); if (window.qyronLead) window.qyronLead("form"); return true; }
  if (status === 0 || status >= 500) return false; /* Pi unreachable: caller tries the platform, then email */
  st.textContent = status === 429 ? "Too many enquiries from this connection: please try again later."
    : (body.fields ? Object.keys(body.fields).map((k) => k + ": " + body.fields[k]).join("; ") : body.error || "Could not send");
  st.className = "status bad";
  return true;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function emailOk(s) {
  const v = String(s || "").trim();
  return v.length <= 160 && EMAIL_RE.test(v);
}
function phoneOk(s) {
  const v = String(s || "").trim();
  if (v.length > 40 || !/^[+()\d][\d\s().-]{6,}$/.test(v)) return false;
  const n = v.replace(/\D/g, "").length;
  return n >= 10 && n <= 15;
}
/* Campaign labels are limited to short, non-personal identifiers. */
function campaignLabel() {
  const query = new URLSearchParams(window.location.search);
  return ["utm_source", "utm_medium", "utm_campaign", "ref"]
    .map((key) => { const value = query.get(key) || ""; return /^[a-zA-Z0-9_-]{1,60}$/.test(value) ? key + "=" + value : ""; })
    .filter(Boolean).join(" ");
}
function enquiryWithCampaign(message) {
  const label = campaignLabel();
  return label ? ("Campaign: " + label + "\n\n" + message).slice(0, 2000) : message;
}
function readEnquiry() {
  return {
    name: $("#e_name").value.trim(),
    business: $("#e_bus").value.trim(),
    segment: $("#e_seg").value,
    email: $("#e_email").value.trim(),
    phone: $("#e_phone").value.trim(),
    message: enquiryWithCampaign($("#e_msg").value.trim()),
  };
}
function enquiryError(f) {
  if (!f.name) return "Please enter your name.";
  if (f.name.length > 120) return "Please shorten your name.";
  if (!f.segment) return "Please choose a business type.";
  if (!f.email && !f.phone) return "Please enter an email address or a phone number.";
  if (f.email && !emailOk(f.email)) return "Please enter a valid email address.";
  if (f.phone && !phoneOk(f.phone)) return "Please enter a phone number with 10 to 15 digits.";
  if (f.business.length > 160) return "Please shorten the business name.";
  if (f.message.length > 2000) return "Please shorten your message.";
  if (!$("#e_consent").checked) return "Please tick the consent box so we can store your details.";
  return "";
}
/* Business type stays in the message: the platform stores name, email, phone, business and message. */
function platformBody(f) {
  const seg = SEGMENTS.find((s) => s.id === f.segment);
  const parts = [];
  if (seg) parts.push("Business type: " + seg.name);
  if (f.message) parts.push(f.message);
  return {
    name: f.name,
    email: f.email,
    phone: f.phone,
    business: f.business,
    message: parts.join("\n\n").slice(0, 2000),
  };
}
function setEnquiryStatus(text, kind) {
  const st = $("#enqStatus");
  st.textContent = text;
  st.className = "status" + (kind ? " " + kind : "");
}
function setSending(on) {
  const btn = $("#e_send");
  if (!btn) return;
  btn.disabled = on;
  btn.setAttribute("aria-busy", on ? "true" : "false");
  btn.textContent = on ? "Sending…" : "Send enquiry";
}
function openMailDraft(fields) {
  const href = "mailto:" + ENQUIRY_EMAIL
    + "?subject=" + encodeURIComponent("Tyetron enquiry from " + fields.name)
    + "&body=" + encodeURIComponent(enquiryBody(fields));
  const a = document.createElement("a");
  a.href = href;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
let enquirySending = false;
async function postPlatform(body) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), FORM_TIMEOUT_MS);
  try {
    const r = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    return {ok: r.status === 201, status: r.status};
  } catch (e) {
    return {ok: false, status: 0};
  } finally {
    clearTimeout(t);
  }
}
async function submitEnquiry() {
  if (enquirySending) return;
  /* Honeypot: a filled hidden website field is spam. Show the same thanks, and do not store or email it. */
  if ($("#e_web").value) {
    setEnquiryStatus("Thanks! We will get back to you as soon as we can.", "ok");
    $("#contact").reset();
    return;
  }
  const fields = readEnquiry();
  const err = enquiryError(fields);
  if (err) { setEnquiryStatus(err, "bad"); return; }
  const payload = {
    name: fields.name,
    business: fields.business,
    segment: fields.segment,
    contact: [fields.phone, fields.email].filter(Boolean).join(" / ").slice(0, 160),
    message: fields.message,
    consent: true,
    _gotcha: "",
  };
  enquirySending = true;
  let ok = false;
  let handled = false;
  try {
    if (PI) setSending(true);
    if (PI && (await submitToPi(payload))) { handled = true; return; }
    if (!FORM_ENDPOINT) {
      openMailDraft(fields);
      setEnquiryStatus("Your email app should open with a pre-filled message to " + ENQUIRY_EMAIL + ". If it does not, write to that address and include the same details.", "ok");
      handled = true;
      return;
    }
    setSending(true);
    setEnquiryStatus("Sending your enquiry. This can take about 30 seconds while the server wakes up. Please keep this page open.");
    const outcome = await postPlatform(platformBody(fields));
    ok = outcome.ok;
    if (outcome.status === 429) {
      setEnquiryStatus("Too many enquiries. Please wait before trying again.", "bad");
      handled = true;
    } else if ([400, 413, 415, 422].includes(outcome.status)) {
      setEnquiryStatus("Your enquiry was not accepted. Please check your details and try again.", "bad");
      handled = true;
    }
  } finally {
    enquirySending = false;
    setSending(false);
  }
  if (handled) return;
  if (ok) {
    setEnquiryStatus("Thanks! We will get back to you as soon as we can.", "ok");
    $("#contact").reset();
    if (window.qyronLead) window.qyronLead("form");
    return;
  }
  openMailDraft(fields);
  setEnquiryStatus("We could not store your enquiry just now, so your email app should open with a pre-filled message to " + ENQUIRY_EMAIL + ". If it does not, write to that address and include the same details.", "bad");
}

function init() {
  renderPackages();
  $("#agentSel").innerHTML = AGENTS.map((a) => `<option value="${esc(a.id)}">${esc(a.demo_business)}</option>`).join("");
  $("#agentSel").onchange = (e) => pick(e.target.value);
  if (AGENTS[0]) pick(AGENTS[0].id);
  $("#e_seg").innerHTML = '<option value="">Choose…</option>' + SEGMENTS.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
  if (PRIVACY_EMAIL) $("#privacyContact").innerHTML = `<a href="mailto:${esc(PRIVACY_EMAIL)}">${esc(PRIVACY_EMAIL)}</a>`;
  $("#chatForm").onsubmit = (e) => { e.preventDefault(); send($("#chatIn").value); };
  $("#contact").onsubmit = (e) => { e.preventDefault(); piReady.then(submitEnquiry); };
  setupMessageButtons(CONTACT_PHONE);
}
init();
const piReady = detectPi().catch(() => {});
