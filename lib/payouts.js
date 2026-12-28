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
  let start = last ? addDays(last, 1) : L.dayKey(Date.parse(p.created_at) || now).slice(0, 8) + '01';
  const out = [];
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
module.exports = { MONTHS, GRACE_DAYS, addDays, periodEnd, settingsOf, openPeriods, chargesSince, calc };
