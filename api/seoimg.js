'use strict';
// GET /seo-afbeelding/<pagina>.jpg (via rewrite in vercel.json)
// Levert de eigen afbeelding die in Beheer > SEO per pagina is gekozen (opgeslagen in Supabase: kv/settings/seoimg_<pagina>).
// Geen eigen afbeelding? Dan doorsturen naar de standaard og-image.jpg.
const KEYS = ['home', 'faq', 'contact', 'bedrijven', 'festivals', 'vind'];
const SB_URL = process.env.SUPABASE_URL || 'https://rekmlbiemfjjccrmdklk.supabase.co';
const SB_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_zQTjz4cLuarl_qof20FJIg_5IU6QCun';

function fallback(res) {
  res.statusCode = 302;
  res.setHeader('Location', '/og-image.jpg');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  res.end();
}

module.exports = async (req, res) => {
  try {
    const p = String((req.query && req.query.p) || '').replace(/\.jpe?g$/i, '');
    if (!KEYS.includes(p)) return fallback(res);
    const r = await fetch(SB_URL + '/rest/v1/kv?select=data&collection=eq.settings&id=eq.seoimg_' + p, { headers: { apikey: SB_KEY } });
    if (!r.ok) return fallback(res);
    const rows = await r.json();
    const src = rows && rows[0] && rows[0].data && rows[0].data.src;
    const m = typeof src === 'string' && src.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m) return fallback(res);
    const buf = Buffer.from(m[2], 'base64');
    res.statusCode = 200;
    res.setHeader('Content-Type', m[1]);
    res.setHeader('Content-Length', buf.length);
    // Het adres bevat ?v=<tijdstip>, dus een nieuwe afbeelding krijgt automatisch een nieuw adres
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000');
    res.end(buf);
  } catch (e) {
    fallback(res);
  }
};
