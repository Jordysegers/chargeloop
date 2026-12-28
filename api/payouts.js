'use strict';
const L = require('../lib/portal');
const P = require('../lib/payouts');

// GET  /api/payouts                  partner: eigen uitbetalingen en lopende periode
// GET  /api/payouts?partner=<uuid>   beheerder: hetzelfde scherm van een partner
// POST /api/payouts                  beheerder: sluit afgelopen periodes af (bedrag staat dan vast) en geeft de hele lijst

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
    const partners = await P.db('partners?select=' + P.SEL + filter, token);
    if (!all && !partners.length) throw new L.HttpError(user.admin ? 404 : 403, user.admin ? 'onbekende_partner' : 'geen_partner', 'Dit account is niet gekoppeld aan een partner. Neem contact op met ChargeLoop.');
    if (!user.admin && !partners[0].active) throw new L.HttpError(403, 'niet_actief', 'Dit partneraccount staat op inactief.');

    const { rows, notice, view } = await P.settle({ partners, token, all, admin: user.admin, now });
    if (all) return L.send(res, 200, { ok: true, notice, partners: partners.map(view), payouts: rows });
    const me = partners[0];
    const partner = { ...view(me), payouts: rows.filter(r => r.partner_id === me.id) };
    return L.send(res, 200, { ok: true, notice, partner: user.admin ? partner : L.forPartner(partner) });
  } catch (e) { return L.fail(res, e); }
};
