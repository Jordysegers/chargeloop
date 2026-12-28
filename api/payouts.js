'use strict';
const L = require('../lib/portal');
const P = require('../lib/payouts');

// GET  /api/payouts                  partner: eigen uitbetalingen en lopende periode
// GET  /api/payouts?partner=<uuid>   beheerder: hetzelfde scherm van een partner
// POST /api/payouts                  beheerder: sluit afgelopen periodes af (bedrag staat dan vast) en geeft de hele lijst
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

module.exports = async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'POST') throw new L.HttpError(405, 'methode', 'Alleen GET of POST.');
    const token = L.bearer(req), user = await L.whoami(token), q = req.query || {}, now = Date.now();
    const all = req.method === 'POST';
    if (all && !user.admin) throw new L.HttpError(403, 'geen_beheerder', 'Alleen voor de beheerder.');

    let filter = '&order=name.asc';
    if (!user.admin) filter = '&email=eq.' + encodeURIComponent(user.email);
    else if (!all) {
      if (!L.UUID.test(String(q.partner || ''))) throw new L.HttpError(400, 'ongeldig_id', 'Ongeldige partner.');
      filter = '&id=eq.' + q.partner;
    }
    const partners = await db('partners?select=' + SEL + filter, token);
    if (!all && !partners.length) throw new L.HttpError(user.admin ? 404 : 403, user.admin ? 'onbekende_partner' : 'geen_partner', 'Dit account is niet gekoppeld aan een partner. Neem contact op met ChargeLoop.');
    if (!user.admin && !partners[0].active) throw new L.HttpError(403, 'niet_actief', 'Dit partneraccount staat op inactief.');

    let rows = await allRows(token);
    const plan = partners.filter(p => (p.partner_readers || []).length)
      .map(p => ({ p, periods: P.openPeriods(p, rows.filter(r => r.partner_id === p.id), now) }));

    // Stripe mag tijdelijk wegvallen: wat al vaststaat blijft gewoon zichtbaar.
    let ch = null, notice = null;
    if (plan.length) {
      try { ch = await P.chargesSince(plan.map(x => x.periods[0].start).sort()[0], now); }
      catch (e) { if (!(e instanceof L.HttpError)) throw e; notice = { code: e.code, message: user.admin ? e.message : 'De lopende bedragen zijn nu even niet beschikbaar.' }; }
      if (ch && !ch.fees) notice = { code: 'kosten', message: user.admin ? 'De transactiekosten zijn niet te lezen, dus er worden geen bedragen vastgezet. Geef de Stripe-sleutel ook leesrecht op saldotransacties (Balance).' : 'De transactiekosten zijn nog niet verwerkt. Het lopende bedrag is daarom een schatting.' };
      else if (ch && ch.truncated) notice = { code: 'te_veel', message: 'Er zijn te veel betalingen om in een keer op te halen. Er worden geen bedragen vastgezet.' };
    }

    const make = [], next = {};
    plan.forEach(({ p, periods }) => {
      const others = rows.filter(r => r.partner_id !== p.id);
      next[p.id] = []; let blocked = !all || !ch || !!notice;
      periods.forEach(per => {
        const c = ch ? P.calc(per, p, ch.charges, others) : null;
        if (per.state === 'final' && c && c.missing_fees) blocked = true; // kosten nog onbekend: deze en latere periodes wachten
        if (per.state === 'final' && !blocked) {
          make.push({ partner_id: p.id, partner_name: p.name, partner_email: p.email, freq: per.freq, period_start: per.start, period_end: per.end,
            rentals: c.rentals, gross_cents: c.gross_cents, fee_cents: c.fee_cents, net_cents: c.net_cents, share_pct: Number(p.share_pct), amount_cents: c.amount_cents,
            readers: c.readers, status: c.amount_cents > 0 ? 'open' : 'none' });
          return;
        }
        next[p.id].push({ start: per.start, end: per.end, final_on: per.final_on, state: per.state === 'current' ? 'current' : 'pending', freq: per.freq, share_pct: Number(p.share_pct),
          rentals: c ? c.rentals : null, gross_cents: c ? c.gross_cents : null, fee_cents: c ? c.fee_cents : null, net_cents: c ? c.net_cents : null, amount_cents: c ? c.amount_cents : null });
      });
    });
    if (make.length) {
      await L.sbSend('POST', 'payouts?on_conflict=partner_id,period_start', make, token, 'resolution=ignore-duplicates,return=minimal');
      rows = await allRows(token);
    }

    const view = p => ({ id: p.id, name: p.name, active: p.active, share_pct: Number(p.share_pct), terminals: (p.partner_readers || []).length, settings: P.settingsOf(p), next: next[p.id] || [] });
    if (all) return L.send(res, 200, { ok: true, notice, partners: partners.map(view), payouts: rows });
    const me = partners[0];
    return L.send(res, 200, { ok: true, notice, partner: { ...view(me), payouts: rows.filter(r => r.partner_id === me.id) } });
  } catch (e) { return L.fail(res, e); }
};
