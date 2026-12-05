// Proxy per Dove vola: inoltra le richieste solo verso le fonti di dati aerei
// e aggiunge l'intestazione CORS che permette al browser di leggerle.
const CONSENTITI = ['opendata.adsb.fi', 'api.airplanes.live', 'opensky-network.org', 'api.adsb.lol'];

export default {
  async fetch(req) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    };
    if (req.method === 'OPTIONS') return new Response(null, {headers: cors});

    const dest = new URL(req.url).searchParams.get('u');
    let url;
    try { url = new URL(dest); } catch (e) {
      return new Response('Parametro u mancante o non valido', {status: 400, headers: cors});
    }
    if (url.protocol !== 'https:' || !CONSENTITI.includes(url.hostname)) {
      return new Response('Destinazione non consentita', {status: 403, headers: cors});
    }

    const r = await fetch(url, {headers: {'User-Agent': 'dove-vola-proxy'}, cf: {cacheTtl: 3}});
    return new Response(r.body, {
      status: r.status,
      headers: {...cors, 'Content-Type': r.headers.get('Content-Type') || 'application/json'},
    });
  },
};
