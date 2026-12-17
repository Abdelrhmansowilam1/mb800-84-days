/* Leaderboard API. Node serverless function, no dependencies.
   Storage: Upstash Redis over its REST API (Vercel KV uses the same REST API).
   Env vars, either pair:
     KV_REST_API_URL / KV_REST_API_TOKEN            (what Vercel's Upstash/KV integration injects)
     UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
   Data shape: one Redis hash named "mb800:leaderboard",
     field = client id (random, kept in the browser), value = JSON string
     {"id","name","track","points","days","labs","streak","at"}
   No accounts, no email, nothing else is stored. */

const HASH = 'mb800:leaderboard';
const TRACKS = ['mb800', 'tech', 'mb820'];

function conf() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && tok ? { url: url.replace(/\/$/, ''), tok } : null;
}
async function redis(cmd) {
  const c = conf();
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + c.tok, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  const j = await r.json();
  return j.result;
}
function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}
function num(v, max) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
}
function rowsFrom(flat) {
  const out = [];
  for (let i = 0; i + 1 < (flat || []).length; i += 2) {
    try {
      const o = JSON.parse(flat[i + 1]);
      if (o && o.id) out.push(o);
    } catch (e) {}
  }
  out.sort((a, b) => (b.points - a.points) || (b.days - a.days) || (b.labs - a.labs) || (b.streak - a.streak));
  return out.slice(0, 100);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!conf()) {
    res.status(503).json({ error: 'not_configured', message: 'Leaderboard storage is not connected yet.' });
    return;
  }
  try {
    if (req.method === 'GET') {
      const flat = await redis(['HGETALL', HASH]);
      res.status(200).json({ rows: rowsFrom(flat), at: new Date().toISOString() });
      return;
    }
    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
      if (!body || typeof body !== 'object') { res.status(400).json({ error: 'bad_body' }); return; }
      const id = clean(body.id, 40).replace(/[^A-Za-z0-9_-]/g, '');
      const name = clean(body.name, 24);
      const track = TRACKS.indexOf(body.track) >= 0 ? body.track : 'mb800';
      if (id.length < 8 || !name) { res.status(400).json({ error: 'bad_id_or_name' }); return; }
      const row = {
        id: id, name: name, track: track,
        days: num(body.days, 157), labs: num(body.labs, 157), streak: num(body.streak, 3650), points: num(body.points, 100000),
        at: Date.now()
      };
      await redis(['HSET', HASH, id, JSON.stringify(row)]);
      const flat = await redis(['HGETALL', HASH]);
      res.status(200).json({ saved: true, you: row, rows: rowsFrom(flat), at: new Date().toISOString() });
      return;
    }
    if (req.method === 'DELETE') {
      let body = req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
      const id = clean(body && body.id, 40).replace(/[^A-Za-z0-9_-]/g, '');
      if (id.length < 8) { res.status(400).json({ error: 'bad_id' }); return; }
      await redis(['HDEL', HASH, id]);
      const flat = await redis(['HGETALL', HASH]);
      res.status(200).json({ deleted: id, rows: rowsFrom(flat) });
      return;
    }
    res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    res.status(502).json({ error: 'storage_failed', message: String((e && e.message) || e).slice(0, 120) });
  }
};
