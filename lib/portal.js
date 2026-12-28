'use strict';
// Gedeelde hulpfuncties voor het partnerportaal. Geheime sleutels staan alleen in Vercel (Environment Variables).
const TZ = 'Europe/Amsterdam';
const SB_URL = (process.env.SUPABASE_URL || 'https://rekmlbiemfjjccrmdklk.supabase.co').replace(/\/$/, '');
const SB_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_zQTjz4cLuarl_qof20FJIg_5IU6QCun'; // publieke sleutel, zelfde als op de website
const ADMIN = (process.env.ADMIN_EMAIL || 'jordysegers@hotmail.com').toLowerCase();
// Betalingen van precies dit bedrag (borg) tellen niet mee als omzet. 0 = uitzetten.
const DEPOSIT = process.env.DEPOSIT_CENTS === undefined ? 2000 : (parseInt(process.env.DEPOSIT_CENTS, 10) || 0);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PAGES = 50; // 50 x 100 = max 5000 betalingen per aanvraag

class HttpError extends Error { constructor(status, code, message) { super(message || code); this.status = status; this.code = code; } }

// ---------- tijd (Amsterdam) ----------
function parts(ts) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ts));
  const o = {}; p.forEach(x => { o[x.type] = x.value; }); return o;
}
function offsetMs(ts) { const o = parts(ts); return Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second) - Math.floor(ts / 1000) * 1000; }
function localMidnight(y, m, d) { const g = Date.UTC(y, m - 1, d); const c = g - offsetMs(g); return g - offsetMs(c); }
function dayKey(ts) { const o = parts(ts); return o.year + '-' + o.month + '-' + o.day; }
const RANGES = { today: 'Vandaag', week: 'Laatste 7 dagen', month: 'Deze maand', lastmonth: 'Vorige maand', year: 'Dit jaar' };
function rangeFor(key, now) {
  if (!RANGES[key]) key = 'week';
  const o = parts(now), y = +o.year, m = +o.month, d = +o.day;
  let from, to = now;
  if (key === 'today') from = localMidnight(y, m, d);
  else if (key === 'week') from = localMidnight(y, m, d - 6);
  else if (key === 'month') from = localMidnight(y, m, 1);
  else if (key === 'lastmonth') { from = localMidnight(y, m - 1, 1); to = localMidnight(y, m, 1) - 1; }
  else from = localMidnight(y, 1, 1);
  return { key, label: RANGES[key], from, to };
}
function dayList(from, to) {
  const out = []; const o = parts(from); let y = +o.year, m = +o.month, d = +o.day;
  for (let i = 0; i < 400; i++) {
    const t = localMidnight(y, m, d + i); if (t > to) break;
    out.push(dayKey(t + 12 * 3600 * 1000));
  }
  return out;
}

// ---------- Supabase (met de token van de ingelogde gebruiker, dus RLS blijft gelden) ----------
function bearer(req) {
  const h = (req.headers && (req.headers.authorization || req.headers.Authorization)) || '';
  const m = /^Bearer\s+(.+)$/i.exec(h); return m ? m[1].trim() : '';
}
async function whoami(token) {
  if (!token) throw new HttpError(401, 'geen_token', 'Niet ingelogd.');
  const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + token } });
  if (!r.ok) throw new HttpError(401, 'ongeldige_sessie', 'Je sessie is verlopen. Log opnieuw in.');
  const u = await r.json();
  if (!u || !u.email) throw new HttpError(401, 'ongeldige_sessie', 'Je sessie is verlopen. Log opnieuw in.');
  const email = String(u.email).toLowerCase();
  return { id: u.id, email, admin: email === ADMIN };
}
// SERVICE in plaats van een token: alleen voor de maandmail, die draait zonder ingelogde gebruiker.
const SERVICE = Symbol('service');
function sbHeaders(token) { return token === SERVICE ? adminHeaders() : { apikey: SB_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }; }
async function sbGet(path, token) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, { headers: sbHeaders(token) });
  if (!r.ok) { const e = new HttpError(502, 'database', 'De database gaf een fout (' + r.status + ').'); e.sb = r.status; throw e; }
  return r.json();
}
async function sbSend(method, path, body, token, prefer) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, { method, headers: { ...sbHeaders(token), Prefer: prefer || 'return=minimal' }, body: JSON.stringify(body) });
  if (!r.ok) throw new HttpError(502, 'database', 'Opslaan in de database is mislukt (' + r.status + ').');
}
const PARTNER_SEL = 'id,name,email,share_pct,active,partner_readers(reader_id,label)';

// ---------- Stripe (alleen lezen) ----------
function stripeKey() {
  const k = process.env.STRIPE_SECRET_KEY || '';
  if (!k) throw new HttpError(503, 'stripe_niet_gekoppeld', 'Stripe is nog niet gekoppeld. Voeg STRIPE_SECRET_KEY toe in Vercel.');
  return k;
}
async function stripeGet(path, params) {
  const q = Object.keys(params || {}).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&');
  const r = await fetch('https://api.stripe.com/v1' + path + (q ? '?' + q : ''), { headers: { Authorization: 'Bearer ' + stripeKey() } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (j.error && j.error.message) || ('HTTP ' + r.status);
    if (r.status === 401 || r.status === 403) { const e = new HttpError(502, 'stripe_geen_toegang', 'Stripe weigert de sleutel of mist rechten: ' + msg); e.denied = r.status === 403; throw e; }
    throw new HttpError(502, 'stripe', 'Stripe gaf een fout: ' + msg);
  }
  return j;
}
// Met transactiekosten als de sleutel dat mag; anders zonder, en dan staat fees op false.
async function listCharges(fromMs, toMs) {
  try { return { ...(await fetchCharges(fromMs, toMs, true)), fees: true }; }
  catch (e) { if (!e.denied) throw e; return { ...(await fetchCharges(fromMs, toMs, false)), fees: false }; }
}
async function fetchCharges(fromMs, toMs, withFees) {
  const all = []; let after = null, truncated = false;
  for (let page = 0; page < MAX_PAGES; page++) {
    const p = { limit: 100, 'created[gte]': Math.floor(fromMs / 1000), 'created[lte]': Math.floor(toMs / 1000) };
    if (withFees) p['expand[]'] = 'data.balance_transaction';
    if (after) p.starting_after = after;
    const j = await stripeGet('/charges', p);
    const data = j.data || []; all.push(...data);
    if (!j.has_more || !data.length) return { charges: all, truncated: false };
    after = data[data.length - 1].id;
    if (page === MAX_PAGES - 1) truncated = true;
  }
  return { charges: all, truncated };
}
// Korte cache (per serverinstantie): meerdere partners en geopende schermen belasten Stripe zo niet telkens opnieuw.
const CACHE = new Map();
async function listChargesCached(range) {
  stripeKey(); // geen sleutel? dan direct een nette fout, ook als er nog iets in de cache staat
  const ttl = range.key === 'lastmonth' ? 300000 : 20000;
  const k = range.key + ':' + Math.floor(range.from / 1000);
  const hit = CACHE.get(k);
  if (hit && Date.now() - hit.at < ttl) return hit.val;
  const val = await listCharges(range.from, range.to);
  CACHE.set(k, { at: Date.now(), val });
  if (CACHE.size > 20) CACHE.delete(CACHE.keys().next().value);
  return val;
}
function readerOf(c) { const d = c && c.payment_method_details; return (d && d.card_present && d.card_present.reader) || null; }
// Netto bedrag van een betaling (in centen) of 0 als die niet meetelt (mislukt, alleen gereserveerd, borg, terugbetaald).
function netOf(c) {
  if (!c || c.status !== 'succeeded' || !c.paid || c.captured === false) return 0;
  const cap = typeof c.amount_captured === 'number' ? c.amount_captured : c.amount;
  if (DEPOSIT && cap === DEPOSIT) return 0;
  const net = cap - (c.amount_refunded || 0);
  return net > 0 ? net : 0;
}

// Transactiekosten van Stripe (in centen), of null als ze nog niet bekend zijn.
function feeOf(c) { const b = c && c.balance_transaction; return b && typeof b === 'object' && typeof b.fee === 'number' ? b.fee : null; }

// Partnerdeel = percentage van de netto opbrengst: betaald, min terugbetaald, min transactiekosten.
// Rekent de cijfers uit voor een of meer partners met een lijst betalingen.
function summarize(charges, partner, range) {
  const share = Number(partner.share_pct) / 100, part = n => Math.max(0, Math.round(n * share));
  const label = {}; (partner.partner_readers || []).forEach(r => { label[r.reader_id] = r.label || r.reader_id; });
  const days = {}; dayList(range.from, range.to).forEach(k => { days[k] = { d: k, rentals: 0, gross_cents: 0, net_cents: 0, partner_cents: 0 }; });
  const readers = {}; Object.keys(label).forEach(id => { readers[id] = { id, label: label[id], rentals: 0, gross_cents: 0, net_cents: 0, partner_cents: 0, last_at: null }; });
  const recent = []; let rentals = 0, gross = 0, fees = 0, missing = 0;
  charges.forEach(c => {
    const rid = readerOf(c); if (!rid || !readers[rid]) return;
    const paid = netOf(c); if (!paid) return;
    const fee = feeOf(c), net = paid - (fee || 0); if (fee === null) missing++;
    const at = c.created * 1000, k = dayKey(at);
    rentals++; gross += paid; fees += fee || 0;
    const r = readers[rid]; r.rentals++; r.gross_cents += paid; r.net_cents += net; if (!r.last_at || at > r.last_at) r.last_at = at;
    if (days[k]) { days[k].rentals++; days[k].gross_cents += paid; days[k].net_cents += net; }
    recent.push({ at, amount_cents: paid, fee_cents: fee, partner_cents: part(net), reader: r.label });
  });
  Object.values(readers).forEach(r => { r.partner_cents = part(r.net_cents); });
  Object.values(days).forEach(x => { x.partner_cents = part(x.net_cents); });
  recent.sort((a, b) => b.at - a.at);
  return {
    // Een keer afronden over het totaal, zodat dit bedrag gelijk is aan de uitbetaling.
    totals: { gross_cents: gross, fee_cents: fees, net_cents: gross - fees, partner_cents: part(gross - fees), rentals, avg_cents: rentals ? Math.round(gross / rentals) : 0, missing_fees: missing },
    readers: Object.values(readers).sort((a, b) => b.gross_cents - a.gross_cents),
    days: Object.values(days),
    recent: recent.slice(0, 25)
  };
}

// Omzet, transactiekosten en netto opbrengst zijn alleen voor ChargeLoop. Een partner krijgt het eigen deel en de verhuren.
const PRIVATE = new Set(['gross_cents', 'fee_cents', 'net_cents', 'avg_cents']);
function forPartner(v, inRecent) {
  if (Array.isArray(v)) return v.map(x => forPartner(x, inRecent));
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).filter(([k]) => !PRIVATE.has(k) && !(inRecent && k === 'amount_cents')).map(([k, x]) => [k, forPartner(x, k === 'recent')]));
}

function send(res, status, body) { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); }
function fail(res, e) {
  if (e instanceof HttpError) return send(res, e.status, { ok: false, error: e.code, message: e.message });
  console.error('portaal-fout', e && e.message);
  return send(res, 500, { ok: false, error: 'serverfout', message: 'Er ging iets mis. Probeer het zo opnieuw.' });
}

// ---------- Supabase beheer (alleen voor het instellen van wachtwoorden; sleutel staat alleen in Vercel) ----------
function adminHeaders() {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!k) throw new HttpError(503, 'service_sleutel_ontbreekt', 'Dit kan nog niet: voeg SUPABASE_SERVICE_ROLE_KEY toe in Vercel en doe een Redeploy.');
  const h = { apikey: k, 'Content-Type': 'application/json' };
  if (k.split('.').length === 3) h.Authorization = 'Bearer ' + k; // oude JWT-sleutel
  return h;
}
async function sbAdmin(method, path, body) {
  const r = await fetch(SB_URL + path, { method, headers: adminHeaders(), body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, json: j };
}
async function findUserByEmail(email) {
  for (let page = 1; page <= 20; page++) {
    const r = await sbAdmin('GET', '/auth/v1/admin/users?page=' + page + '&per_page=100');
    if (!r.ok) return null;
    const list = r.json.users || [];
    const u = list.find(x => String(x.email || '').toLowerCase() === email);
    if (u) return u;
    if (list.length < 100) return null;
  }
  return null;
}

module.exports = { SERVICE, forPartner, sbAdmin, findUserByEmail, adminHeaders, TZ, ADMIN, DEPOSIT, UUID, HttpError, parts, localMidnight, dayKey, rangeFor, dayList, bearer, whoami, sbGet, sbSend, feeOf, PARTNER_SEL, stripeGet, listCharges, listChargesCached, readerOf, netOf, summarize, send, fail };
