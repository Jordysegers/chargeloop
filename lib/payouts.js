'use strict';
// Periodes en definitieve bedragen voor de uitbetalingen. Datums zijn 'JJJJ-MM-DD' in Nederlandse tijd.
const L = require('./portal');
const MONTHS = { month: 1, quarter: 3, halfyear: 6, year: 12 };
// Borg en huur worden soms pas dagen later afgeschreven of terugbetaald. Daarom sluit een periode 5 dagen na afloop.
const GRACE_DAYS = 5;

const pad = n => String(n).padStart(2, '0');
const split = s => s.split('-').map(Number);
function addDays(s, n) { const [y, m, d] = split(s); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
function startMs(s) { const [y, m, d] = split(s); return L.localMidnight(y, m, d); }
function endMs(s) { return startMs(addDays(s, 1)) - 1; }
// Einde van de kalenderperiode waar 'start' in valt. Zo sluit alles aan als een partner tussendoor van ritme wisselt.
function periodEnd(start, freq) {
  const n = MONTHS[freq] || 1, [y, m] = split(start), last = Math.ceil(m / n) * n;
  return y + '-' + pad(last) + '-' + pad(new Date(Date.UTC(y, last, 0)).getUTCDate());
}
function settingsOf(p) {
  const s = Array.isArray(p.partner_payout_settings) ? p.partner_payout_settings[0] : p.partner_payout_settings;
  return { freq: (s && MONTHS[s.freq] && s.freq) || 'month', account_name: (s && s.account_name) || '', iban: (s && s.iban) || '', iban_changed_at: (s && s.iban_changed_at) || null };
}
// Alle nog niet afgesloten periodes van een partner: final (mag dicht), pending (net afgelopen) en current (loopt nog).
function openPeriods(p, rows, now) {
  const today = L.dayKey(now), freq = settingsOf(p).freq;
  const last = rows.map(r => r.period_end).sort().pop();
  const first = rows.map(r => r.period_start).sort()[0], from = L.dayKey(Date.parse(p.created_at) || now).slice(0, 8) + '01';
  let start = last ? addDays(last, 1) : from;
  const out = [];
  // Startmaand later vervroegd? Dan komen de maanden voor de eerste vaste periode er alsnog bij. Wat vaststaat verandert niet.
  for (let s = from; first && s < first;) {
    const e = periodEnd(s, freq), end = e < first ? e : addDays(first, -1), final_on = addDays(end, GRACE_DAYS + 1);
    out.push({ start: s, end, final_on, state: today >= final_on ? 'final' : 'pending', freq });
    s = addDays(end, 1);
  }
  for (let i = 0; i < 240; i++) {
    const end = periodEnd(start, freq), final_on = addDays(end, GRACE_DAYS + 1);
    const state = today >= final_on ? 'final' : today > end ? 'pending' : 'current';
    out.push({ start, end, final_on, state, freq });
    if (state === 'current') break;
    start = addDays(end, 1);
  }
  return out;
}
// Betalingen over een langere tijd, per maand opgehaald zodat de grens van 5000 per maand geldt.
async function chargesSince(fromDay, now) {
  const jobs = []; let s = fromDay; const today = L.dayKey(now);
  while (s <= today) { const e = periodEnd(s, 'month'); jobs.push({ s, e }); s = addDays(e, 1); }
  const res = new Array(jobs.length); let i = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (i < jobs.length) {
      const n = i++, j = jobs[n], to = Math.min(endMs(j.e), now);
      res[n] = await L.listChargesCached({ key: to === now ? 'lopend' : 'lastmonth', from: startMs(j.s), to });
    }
  }));
  return { charges: [].concat(...res.map(r => r.charges)), truncated: res.some(r => r.truncated), fees: res.every(r => r.fees) };
}
// Rekent een periode uit. 'others' zijn uitbetalingen aan andere partners: een verhuur wordt nooit twee keer uitbetaald.
function calc(period, partner, charges, others) {
  const from = startMs(period.start), to = endMs(period.end);
  const taken = (others || []).map(o => ({ a: startMs(o.period_start), b: endMs(o.period_end), ids: new Set((o.readers || []).map(r => r.id)) }));
  const list = charges.filter(c => {
    const at = c.created * 1000; if (at < from || at > to) return false;
    const id = L.readerOf(c); return !taken.some(t => at >= t.a && at <= t.b && t.ids.has(id));
  });
  const s = L.summarize(list, partner, { from, to });
  return {
    rentals: s.totals.rentals, gross_cents: s.totals.gross_cents, fee_cents: s.totals.fee_cents, net_cents: s.totals.net_cents,
    amount_cents: s.totals.partner_cents, missing_fees: s.totals.missing_fees,
    readers: s.readers.map(r => ({ id: r.id, label: r.label, rentals: r.rentals, amount_cents: r.partner_cents }))
  };
}
const SEL = L.PARTNER_SEL + ',created_at,partner_payout_settings(freq,account_name,iban,iban_changed_at)';
const ROW = 'id,partner_id,partner_name,freq,period_start,period_end,rentals,gross_cents,fee_cents,net_cents,share_pct,amount_cents,readers,status,paid_at,paid_iban';

async function db(path, token) {
  try { return await L.sbGet(path, token); }
  catch (e) {
    if (e.sb === 400 || e.sb === 404) throw new L.HttpError(503, 'uitbetalingen_niet_ingesteld', 'Uitbetalingen staan nog niet aan. Voer eerst supabase-uitbetalingen.sql uit in Supabase.');
    throw e;
  }
}
async function allRows(token) {
  const out = [];
  for (let i = 0; i < 20; i++) {
    const r = await db('payouts?select=' + ROW + '&order=period_end.desc,partner_name.asc,id.asc&limit=1000&offset=' + i * 1000, token);
    out.push(...r); if (r.length < 1000) break;
  }
  return out;
}

// Haalt de vaste bedragen op, rekent de lopende periodes uit en zet (alleen met all) afgelopen periodes vast.
async function settle({ partners, token, all, admin, now }) {
  let rows = await allRows(token);
  const plan = partners.filter(p => (p.partner_readers || []).length)
    .map(p => ({ p, periods: openPeriods(p, rows.filter(r => r.partner_id === p.id), now) }));

  // Stripe mag tijdelijk wegvallen: wat al vaststaat blijft gewoon zichtbaar.
  let ch = null, notice = null;
  if (plan.length) {
    try { ch = await chargesSince(plan.map(x => x.periods[0].start).sort()[0], now); }
    catch (e) { if (!(e instanceof L.HttpError)) throw e; notice = { code: e.code, message: admin ? e.message : 'De lopende bedragen zijn nu even niet beschikbaar.' }; }
    if (ch && !ch.fees) notice = { code: 'kosten', message: admin ? 'De transactiekosten zijn niet te lezen, dus er worden geen bedragen vastgezet. Geef de Stripe-sleutel ook leesrecht op saldotransacties (Balance).' : 'Het lopende bedrag is nog een schatting.' };
    else if (ch && ch.truncated) notice = { code: 'te_veel', message: 'Er zijn te veel betalingen om in een keer op te halen. Er worden geen bedragen vastgezet.' };
  }

  const make = [], next = {};
  plan.forEach(({ p, periods }) => {
    const others = rows.filter(r => r.partner_id !== p.id);
    next[p.id] = []; let blocked = !all || !ch || !!notice;
    periods.forEach(per => {
      const c = ch ? calc(per, p, ch.charges, others) : null;
      if (per.state === 'final' && c && c.missing_fees) blocked = true; // kosten nog onbekend: deze en latere periodes wachten
      if (per.state === 'final' && !blocked) {
        make.push({ partner_id: p.id, partner_name: p.name, partner_email: p.email, freq: per.freq, period_start: per.start, period_end: per.end,
          rentals: c.rentals, gross_cents: c.gross_cents, fee_cents: c.fee_cents, net_cents: c.net_cents, share_pct: Number(p.share_pct), amount_cents: c.amount_cents,
          readers: c.readers, status: c.amount_cents > 0 ? 'open' : 'none' });
        return;
      }
      next[p.id].push({ start: per.start, end: per.end, final_on: per.final_on, state: per.state === 'current' ? 'current' : 'pending', freq: per.freq, share_pct: Number(p.share_pct),
        rentals: c ? c.rentals : null, gross_cents: c ? c.gross_cents : null, fee_cents: c ? c.fee_cents : null, net_cents: c ? c.net_cents : null, readers: c ? c.readers : [], amount_cents: c ? c.amount_cents : null });
    });
  });
  if (make.length) {
    await L.sbSend('POST', 'payouts?on_conflict=partner_id,period_start', make, token, 'resolution=ignore-duplicates,return=minimal');
    rows = await allRows(token);
  }

  const view = p => ({ id: p.id, name: p.name, active: p.active, share_pct: Number(p.share_pct), terminals: (p.partner_readers || []).length, settings: settingsOf(p), next: next[p.id] || [] });
  return { rows, notice, view };
}

// ---------- overboekingen: open periodes van een partner tellen op tot de drempel (zelfde regels als portal.js) ----------
const MIN_CENTS = 1000, VAT = 21;
const MONL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const exVat = c => Math.round(c / (1 + VAT / 100));
function perLabel(s, e) {
  const [y, m, d] = split(s), [y2, m2, d2] = split(e), whole = f => d === 1 && y === y2 && (m - 1) % MONTHS[f] === 0 && periodEnd(s, f) === e;
  if (d === 1 && y === y2 && periodEnd(s, 'month') === e) return MONL[m - 1] + ' ' + y;
  if (whole('quarter')) return Math.ceil(m2 / 3) + 'e kwartaal ' + y2;
  if (whole('halfyear')) return (m2 > 6 ? '2e' : '1e') + ' halfjaar ' + y2;
  if (whole('year')) return 'heel ' + y2;
  return d + ' ' + MONL[m - 1] + (y === y2 ? '' : ' ' + y) + ' t/m ' + d2 + ' ' + MONL[m2 - 1] + ' ' + y2;
}
// Bedrag per station. Een cent afrondingsverschil gaat naar het grootste station, zodat de som gelijk is aan de overboeking.
function stations(rows) {
  const m = {}, total = rows.reduce((n, x) => n + x.amount_cents, 0);
  rows.forEach(x => (x.readers || []).forEach(r => { const o = m[r.id] || (m[r.id] = { id: r.id, label: r.label, rentals: 0, amount_cents: 0 }); o.label = r.label; o.rentals += r.rentals; o.amount_cents += r.amount_cents; }));
  const l = Object.values(m).sort((a, b) => b.amount_cents - a.amount_cents);
  if (l.length) l[0].amount_cents += total - l.reduce((n, x) => n + x.amount_cents, 0);
  return l;
}
function openGroups(rows) {
  const m = {};
  rows.filter(x => x.status === 'open').forEach(x => { const k = x.partner_id || x.partner_name; (m[k] = m[k] || []).push(x); });
  const g = Object.values(m).map(l => {
    l.sort((a, b) => (a.period_start < b.period_start ? -1 : 1));
    const a = l[0], z = l[l.length - 1];
    return { partner_id: a.partner_id, partner_name: a.partner_name, amount_cents: l.reduce((n, x) => n + x.amount_cents, 0), stations: stations(l),
      label: perLabel(a.period_start, a.period_end) + (l.length > 1 ? ' t/m ' + perLabel(z.period_start, z.period_end) : '') };
  }).sort((a, b) => a.partner_name.localeCompare(b.partner_name, 'nl'));
  return { due: g.filter(x => x.amount_cents >= MIN_CENTS), saved: g.filter(x => x.amount_cents < MIN_CENTS) };
}
module.exports = { SEL, db, settle, openGroups, stations, perLabel, exVat, MIN_CENTS, MONTHS, GRACE_DAYS, addDays, periodEnd, settingsOf, openPeriods, chargesSince, calc };
