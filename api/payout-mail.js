'use strict';
// Maandmail met wat er per partner overgemaakt moet worden, via Resend (zelfde koppeling als api/notify.js).
// GET   Vercel roept dit elke 6e van de maand aan (vercel.json, crons). Vercel stuurt CRON_SECRET mee.
// POST  de beheerder verstuurt de mail zelf vanuit het portaal.
// Beide gebruiken dezelfde sleutels, dus werkt de knop en staat CRON_SECRET in Vercel, dan werkt de automatische mail ook.
const crypto = require('crypto');
const L = require('../lib/portal');
const P = require('../lib/payouts');

const EUR = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
const eur = c => EUR.format((c || 0) / 100).replace(/\u00a0/g, ' ');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const site = 'https://chargeloop.nl/portaal';

function isCron(req) {
  const want = process.env.CRON_SECRET || '', got = L.bearer(req);
  if (!want) throw new L.HttpError(503, 'geen_cron_secret', 'CRON_SECRET ontbreekt in Vercel.');
  const h = s => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(want), h(got));
}
async function mail(subject, html, text, once) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new L.HttpError(503, 'geen_mail', 'RESEND_API_KEY ontbreekt in Vercel.');
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  if (once) headers['Idempotency-Key'] = once; // Vercel kan een taak een enkele keer dubbel starten
  const cc = (process.env.MAIL_CC || '').split(',').map(s => s.trim()).filter(Boolean);
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers, body: JSON.stringify({
    from: process.env.MAIL_FROM || 'ChargeLoop Website <website@chargeloop.nl>',
    to: (process.env.MAIL_TO || 'info@chargeloop.nl').split(',').map(s => s.trim()).filter(Boolean), ...(cc.length ? { cc } : {}), subject, html, text }) });
  if (!r.ok) { console.error('Resend fout', r.status); throw new L.HttpError(502, 'mail', 'Versturen via Resend is mislukt (' + r.status + ').'); }
}
const frame = (title, body) => '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#022943;max-width:600px">' +
  '<div style="background:#022943;color:#fff;padding:20px 22px;border-radius:12px 12px 0 0;font-size:22px;font-weight:bold">' + title + '</div>' +
  '<div style="border:1px solid #DDE3E9;border-top:0;padding:20px 22px;border-radius:0 0 12px 12px">' + body +
  '<p style="margin:22px 0 0"><a href="' + site + '" style="display:inline-block;background:#FE6615;color:#022943;font-weight:bold;text-decoration:none;padding:12px 20px;border-radius:10px">Open het portaal</a></p></div></div>';

function compose(due, saved, partners, notice) {
  const total = due.reduce((n, x) => n + x.amount_cents, 0), by = {}; partners.forEach(p => { by[p.id] = P.settingsOf(p); });
  const n = due.length, wie = n + ' ' + (n === 1 ? 'partner' : 'partners');
  const subject = n ? 'Uitbetalingen: ' + eur(total) + ' overmaken aan ' + wie : 'Uitbetalingen: deze maand niets over te maken';
  const td = 'padding:4px 0;border-top:0;', muted = 'color:#4A5E70;';
  let body = '', text = subject + '\n';
  if (notice) { body += '<p style="margin:0 0 16px;background:#FFF4E5;color:#7A4200;padding:12px 14px;border-radius:10px"><b>Let op:</b> ' + esc(notice.message) + '</p>'; text += '\nLet op: ' + notice.message + '\n'; }
  body += n ? '<p style="margin:0 0 6px">Dit bedrag staat klaar om over te maken aan ' + wie + '. Alles is inclusief btw.</p>' : '<p style="margin:0">Er staat nu niets klaar om over te maken.</p>';
  due.forEach(x => {
    const s = by[x.partner_id] || { iban: '', account_name: '' };
    const rek = s.iban ? (s.account_name || x.partner_name) + ', rekening eindigt op ' + s.iban.slice(-4) : 'Nog geen rekeningnummer ingevuld';
    body += '<div style="border-top:1px solid #DDE3E9;margin-top:14px;padding-top:14px"><table style="border-collapse:collapse;width:100%"><tr><td style="' + td + 'font-weight:bold;font-size:17px">' + esc(x.partner_name) + '</td><td style="' + td + 'font-weight:bold;font-size:17px;text-align:right;white-space:nowrap">' + eur(x.amount_cents) + '</td></tr>' +
      '<tr><td style="' + td + muted + '">' + esc(cap(x.label)) + '</td><td style="' + td + muted + 'text-align:right;white-space:nowrap">' + eur(P.exVat(x.amount_cents)) + ' excl. btw</td></tr>' +
      '<tr><td colspan="2" style="' + td + (s.iban ? muted : 'color:#7A4200;font-weight:bold') + '">' + esc(rek) + '</td></tr>' +
      x.stations.map(t => '<tr><td style="' + td + 'padding-left:14px">' + esc(t.label) + '</td><td style="' + td + 'text-align:right;white-space:nowrap">' + eur(t.amount_cents) + '</td></tr>').join('') + '</table></div>';
    text += '\n' + x.partner_name + ': ' + eur(x.amount_cents) + ' (' + eur(P.exVat(x.amount_cents)) + ' excl. btw)\n' + cap(x.label) + '\n' + rek + '\n' + x.stations.map(t => '- ' + t.label + ': ' + eur(t.amount_cents) + '\n').join('');
  });
  if (saved.length) {
    const t = 'Nog onder ' + eur(P.MIN_CENTS) + ', schuift door: ' + saved.map(x => x.partner_name + ' (' + eur(x.amount_cents) + ')').join(', ') + '.';
    body += '<p style="margin:18px 0 0;padding-top:14px;border-top:1px solid #DDE3E9;' + muted + '">' + esc(t) + '</p>'; text += '\n' + t + '\n';
  }
  if (n) { const t = 'Heb je het overgemaakt? Zet het dan in het portaal op overgemaakt.'; body += '<p style="margin:16px 0 0">' + t + '</p>'; text += '\n' + t + '\n'; }
  return { subject, html: frame(n ? eur(total) + ' over te maken' : 'Niets over te maken', body), text: text + '\n' + site + '\n' };
}

module.exports = async (req, res) => {
  let cron = false; const now = Date.now(), month = L.dayKey(now).slice(0, 7);
  try {
    if (req.method === 'GET') {
      cron = isCron(req);
      if (!cron) throw new L.HttpError(401, 'geen_token', 'Geen toegang.');
    } else if (req.method === 'POST') {
      const user = await L.whoami(L.bearer(req));
      if (!user.admin) throw new L.HttpError(403, 'geen_beheerder', 'Alleen voor de beheerder.');
    } else throw new L.HttpError(405, 'methode', 'Alleen GET of POST.');

    const partners = await P.db('partners?select=' + P.SEL + '&order=name.asc', L.SERVICE);
    const { rows, notice } = await P.settle({ partners, token: L.SERVICE, all: true, admin: true, now });
    const { due, saved } = P.openGroups(rows), m = compose(due, saved, partners, notice);
    await mail(m.subject, m.html, m.text, cron ? 'maandmail-' + month : '');
    return L.send(res, 200, { ok: true, partners: due.length, auto: !!process.env.CRON_SECRET });
  } catch (e) {
    // Lukt de automatische mail niet, dan hoor je dat ook.
    if (cron) {
      const why = e instanceof L.HttpError ? e.message : 'Er ging iets mis.';
      try { await mail('Uitbetalingen: overzicht maken is niet gelukt', frame('Overzicht niet gelukt', '<p style="margin:0">Het maandoverzicht kon niet worden gemaakt. Kijk in het portaal wat er openstaat.</p><p style="margin:12px 0 0;color:#4A5E70">' + esc(why) + '</p>'), 'Het maandoverzicht kon niet worden gemaakt. ' + why + '\n' + site, 'maandmail-fout-' + month); } catch (x) { console.error('maandmail', x && x.message); }
    }
    return L.fail(res, e);
  }
};
