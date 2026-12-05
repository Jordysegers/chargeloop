// Vercel Routing Middleware: zet de SEO-titel en -beschrijving uit Beheer (Supabase: kv/settings/seo)
// direct in de HTML van de openbare pagina's, zodat Google, WhatsApp en LinkedIn ze zonder JavaScript zien.
// Veilig ontworpen: lukt iets niet (database traag of onbereikbaar, onverwachte data), dan krijgt de bezoeker
// gewoon de normale statische pagina met de standaardteksten.

export const config = {
  matcher: [
    '/', '/faq', '/contact', '/voor-bedrijven', '/evenementen-en-festivals', '/vind-een-station',
    // Afbeeldingen: zodat je in Beheer > Media per afbeelding kunt kiezen dat Google hem niet toont
    '/(.*\\.(?:webp|jpg|jpeg|png|gif))', '/seo-afbeelding/:path*',
  ],
};

const PAGES = {
  '/': 'home',
  '/faq': 'faq',
  '/contact': 'contact',
  '/voor-bedrijven': 'bedrijven',
  '/evenementen-en-festivals': 'festivals',
  '/vind-een-station': 'vind',
};

// Openbare (publishable) gegevens, dezelfde als in sb-config.js. Env-variabelen gaan voor als ze bestaan.
const SB_URL = (typeof process !== 'undefined' && process.env && process.env.SUPABASE_URL) || 'https://rekmlbiemfjjccrmdklk.supabase.co';
const SB_KEY = (typeof process !== 'undefined' && process.env && process.env.SUPABASE_ANON_KEY) || 'sb_publishable_zQTjz4cLuarl_qof20FJIg_5IU6QCun';

const SKIP = 'x-cl-seo-pass';
const TTL = 60 * 1000; // instellingen max. 1 minuut vasthouden per server-instantie
let cache = { at: 0, data: null, media: null };

function next(extra) {
  // Doorgaan naar de gewone pagina of het bestand; extra = headers die aan het antwoord worden toegevoegd
  return new Response(null, { headers: Object.assign({ 'x-middleware-next': '1' }, extra || {}) });
}

async function loadSeo() {
  if (cache.data && Date.now() - cache.at < TTL) return cache.data;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 800);
  try {
    // SEO-teksten (settings/seo) en de Media-instellingen (settings/media) in één verzoek
    const r = await fetch(SB_URL + '/rest/v1/kv?select=id,data&collection=eq.settings&id=in.(seo,media)', {
      headers: { apikey: SB_KEY }, // zoals sb.js: alleen de openbare sleutel
      signal: ctrl.signal,
    });
    if (!r.ok) { cache = { at: Date.now(), data: cache.data || {}, media: cache.media || {} }; return cache.data; }
    const rows = await r.json();
    const pick = (id) => { const x = (rows || []).find((w) => w && w.id === id); return x && x.data && typeof x.data === 'object' ? x.data : {}; };
    cache = { at: Date.now(), data: pick('seo'), media: pick('media') };
    return cache.data;
  } catch (e) {
    cache = { at: Date.now(), data: cache.data || {}, media: cache.media || {} }; // fout: even niet opnieuw proberen, zodat bezoekers niet wachten
    return cache.data;
  } finally {
    clearTimeout(timer);
  }
}

async function loadMedia() {
  await loadSeo();
  return cache.media || {};
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = (s, n) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '');

export function applySeo(html, o, key) {
  const t = clean(o && o.t, 120);
  const d = clean(o && o.d, 320);
  if (t) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(t) + '</title>');
    html = html.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(t) + '">');
  }
  if (d) {
    html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(d) + '">');
    html = html.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(d) + '">');
  }
  if (o && key && typeof o.img === 'number' && o.img > 0) {
    // Eigen afbeelding uit Beheer voor Google en gedeelde links
    const img = 'https://chargeloop.nl/seo-afbeelding/' + key + '.jpg?v=' + Math.floor(o.img);
    html = html.replace(/<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="' + img + '">');
  }
  if (o && o.ni === true && !/max-image-preview/.test(html)) {
    // Geen afbeelding naast deze pagina in de zoekresultaten (deelafbeelding voor WhatsApp e.d. blijft)
    html = html.replace('</head>', '<meta name="robots" content="max-image-preview:none"></head>');
  }
  return html;
}

export default async function middleware(request) {
  try {
    if (request.method !== 'GET' || request.headers.get(SKIP)) return next();
    const url = new URL(request.url);
    if (/\.(?:webp|jpe?g|png|gif)$/i.test(url.pathname) || url.pathname.startsWith('/seo-afbeelding/')) {
      // Afbeelding die in Beheer > Media op "Niet in Google" staat: blijft werken op de site, maar Google toont hem niet
      const media = await loadMedia();
      const name = decodeURIComponent(url.pathname.slice(1));
      if (media.del && media.del[name] === true) {
        // In Beheer > Media verwijderd: voor iedereen weg, en Google haalt hem sneller uit de index
        return new Response('Deze afbeelding is verwijderd.', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex, noimageindex', 'cache-control': 'no-store' } });
      }
      if (media.hide && media.hide[name] === true) return next({ 'x-robots-tag': 'noindex, noimageindex' });
      return next();
    }
    const key = PAGES[url.pathname];
    if (!key) return next();

    const seo = await loadSeo();
    const o = seo && seo[key];
    if (!o || (!clean(o.t, 120) && !clean(o.d, 320) && o.ni !== true && !(o.img > 0))) return next(); // niets ingesteld: standaardpagina

    const res = await fetch(url.toString(), { headers: { [SKIP]: '1', accept: 'text/html' } });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('text/html')) return next();

    const html = applySeo(await res.text(), o, key);
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'public, max-age=0, must-revalidate');
    return new Response(html, { status: 200, headers });
  } catch (e) {
    return next();
  }
}
