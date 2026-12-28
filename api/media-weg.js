'use strict';
const L = require('../lib/portal');

// POST /api/media-weg  { file }  (alleen beheerder)
// Haalt een afbeelding echt van de site: het bestand wordt uit GitHub verwijderd, waarna Vercel de site zonder dat bestand opbouwt.
// Nodig in Vercel (Environment Variables): GITHUB_TOKEN, een sleutel met alleen Contents: Read and write op dit project.
const REPO = process.env.GITHUB_REPO || 'Jordysegers/chargeloop';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const FILE = /^[a-z0-9][a-z0-9-]*\.(?:webp|png|jpe?g|gif)$/i;
const VAST = /^(?:favicon|apple-touch)/i; // pictogrammen van de site zelf

async function gh(method, file, body) {
  const r = await fetch('https://api.github.com/repos/' + REPO + '/contents/' + encodeURIComponent(file) + (method === 'GET' ? '?ref=' + encodeURIComponent(BRANCH) : ''), {
    method,
    headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'website-beheer', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { ok: r.ok, status: r.status, json: await r.json().catch(() => ({})) };
}
function fout(status) {
  if (status === 401 || status === 403) return new L.HttpError(502, 'github_sleutel', 'GitHub weigert de sleutel. Controleer GITHUB_TOKEN in Vercel.');
  return new L.HttpError(502, 'github', 'GitHub gaf een fout (' + status + '). Probeer het zo nog een keer.');
}

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') throw new L.HttpError(405, 'methode', 'Alleen POST.');
    const user = await L.whoami(L.bearer(req));
    if (!user.admin) throw new L.HttpError(403, 'geen_beheerder', 'Alleen voor de beheerder.');
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    const file = String((b && b.file) || '');
    if (!FILE.test(file) || VAST.test(file)) throw new L.HttpError(400, 'bestand', 'Dit bestand kan niet worden verwijderd.');
    if (!process.env.GITHUB_TOKEN) throw new L.HttpError(503, 'geen_sleutel', 'De koppeling met GitHub is nog niet ingesteld.');

    for (let i = 0; ; i++) {
      const cur = await gh('GET', file);
      if (cur.status === 404) {
        // Ook een sleutel zonder toegang geeft 404: controleer of we het project zelf wel zien.
        const p = await gh('GET', 'index.html');
        if (!p.ok) throw fout(p.status === 404 ? 403 : p.status);
        return L.send(res, 200, { ok: true, al_weg: true });
      }
      if (!cur.ok || !cur.json.sha) throw fout(cur.status);
      const del = await gh('DELETE', file, { message: 'Afbeelding verwijderd via Beheer: ' + file, sha: cur.json.sha, branch: BRANCH });
      if (del.ok) return L.send(res, 200, { ok: true });
      if (del.status !== 409 || i) throw fout(del.status);
    }
  } catch (e) { return L.fail(res, e); }
};
