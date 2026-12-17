/* Progress sync API. Node serverless function, no dependencies.
   Storage: Upstash Redis REST (same env vars as the leaderboard function).
   One hash "mb800:progress": field = sync code, value = JSON snapshot.
   The code is the only key, so it is 8 characters from a 32-symbol alphabet
   (about 1.1e12 combinations) and never expires. */

const HASH = 'mb800:progress';
const MAX = 400 * 1024;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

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
function normCode(v) {
  const c = String(v == null ? '' : v).toUpperCase().replace(/[^A-Z0-9]/g, '');
  return c.length >= 8 && c.length <= 24 ? c : null;
}
function newCode() {
  let out = '';
  for (let i = 0; i < 8; i++) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return out;
}
const arr = v => Array.isArray(v) ? v : [];
function uniqNums(a, b) {
  const s = new Set();
  arr(a).forEach(x => { if (typeof x === 'number') s.add(x); });
  arr(b).forEach(x => { if (typeof x === 'number') s.add(x); });
  return Array.from(s).sort((x, y) => x - y);
}
function unionLog(a, b) {
  const seen = {}, out = [];
  arr(a).concat(arr(b)).forEach(e => {
    if (!e || typeof e.at !== 'number') return;
    const k = (e.k || '') + ':' + (e.n == null ? '' : e.n) + ':' + e.at;
    if (seen[k]) return;
    seen[k] = 1; out.push(e);
  });
  out.sort((x, y) => x.at - y.at);
  return out.slice(-400);
}
function mergeMap(oldV, newV, preferNew) {
  const out = Object.assign({}, oldV || {});
  Object.keys(newV || {}).forEach(k => {
    const o = out[k], n = newV[k];
    if (o === undefined) { out[k] = n; return; }
    if (typeof o === 'string' && typeof n === 'string') { out[k] = n.length >= o.length ? n : o; return; }
    const os = JSON.stringify(o), ns = JSON.stringify(n);
    out[k] = preferNew ? n : (ns.length >= os.length ? n : o);
  });
  return out;
}
function maxMap(a, b) {
  const out = Object.assign({}, a || {});
  Object.keys(b || {}).forEach(k => { out[k] = Math.max(Number(out[k]) || 0, Number(b[k]) || 0); });
  return out;
}
function mergeLab(a, b) {
  const out = {};
  const keys = new Set(Object.keys(a || {}).concat(Object.keys(b || {})));
  keys.forEach(k => {
    const x = (a || {})[k] || {}, y = (b || {})[k] || {};
    out[k] = {
      u: (String(y.u || '').length >= String(x.u || '').length ? y.u : x.u) || '',
      d: (String(y.d || '').length >= String(x.d || '').length ? y.d : x.d) || ''
    };
  });
  return out;
}
function merge(oldS, newS) {
  const o = (oldS && oldS.data) || {}, n = (newS && newS.data) || {};
  const marksAt = Object.assign({}, o.marksAt || {}, n.marksAt || {});
  const marks = {};
  const keys = new Set(Object.keys(o.marks || {}).concat(Object.keys(n.marks || {})));
  keys.forEach(k => {
    const a = (o.marks || {})[k], b = (n.marks || {})[k];
    if (a === undefined) { marks[k] = b; return; }
    if (b === undefined) { marks[k] = a; return; }
    const ta = Number((o.marksAt || {})[k]) || 0, tb = Number((n.marksAt || {})[k]) || 0;
    marks[k] = tb >= ta ? b : a;
  });
  const mock = Object.assign({}, o.mock || {});
  Object.keys(n.mock || {}).forEach(k => {
    const a = (o.mock || {})[k], b = (n.mock || {})[k];
    if (!a) { mock[k] = b; return; }
    if (!b) { mock[k] = a; return; }
    const ta = Date.parse(a.takenAt || '') || 0, tb = Date.parse(b.takenAt || '') || 0;
    mock[k] = tb >= ta ? b : a;
  });
  const nameAt = Math.max(Number(o.nameAt) || 0, Number(n.nameAt) || 0);
  const newerName = (Number(n.nameAt) || 0) >= (Number(o.nameAt) || 0) ? n : o;
  const examAt = Math.max(Number(o.examDateAt) || 0, Number(n.examDateAt) || 0);
  const newerExam = (Number(n.examDateAt) || 0) >= (Number(o.examDateAt) || 0) ? n : o;
  const labDone = Object.assign({}, o.labDone || {});
  Object.keys(n.labDone || {}).forEach(k => { if (n.labDone[k] || labDone[k]) labDone[k] = true; });
  return {
    v: 1,
    at: Math.max(Number(oldS && oldS.at) || 0, Number(newS && newS.at) || 0, Date.now()),
    data: {
      done: uniqNums(o.done, n.done),
      tdone: uniqNums(o.tdone, n.tdone),
      mdone: uniqNums(o.mdone, n.mdone),
      marks: marks,
      marksAt: marksAt,
      doneLog: unionLog(o.doneLog, n.doneLog),
      answers: mergeMap(o.answers, n.answers, false),
      lab: mergeLab(o.lab, n.lab),
      labDone: labDone,
      mock: mock,
      picks: Object.assign({}, o.picks || {}, n.picks || {}),
      musts: Object.assign({}, o.musts || {}, n.musts || {}),
      open: Object.assign({}, o.open || {}, n.open || {}),
      seen: Object.assign({}, o.seen || {}, n.seen || {}),
      lbId: o.lbId || n.lbId || null,
      lbName: (newerName.lbName || o.lbName || n.lbName || null),
      lbTrack: (newerName.lbTrack || o.lbTrack || n.lbTrack || null),
      nameAt: nameAt || null,
      examDate: newerExam.examDate || null,
      examDateAt: examAt || null,
      examAsked: !!(n.examAsked || o.examAsked),
      time: {
        total: Math.max(Number((o.time || {}).total) || 0, Number((n.time || {}).total) || 0),
        byDate: maxMap((o.time || {}).byDate, (n.time || {}).byDate),
        byDay: maxMap((o.time || {}).byDay, (n.time || {}).byDay),
        byTechDay: maxMap((o.time || {}).byTechDay, (n.time || {}).byTechDay),
        byM820: maxMap((o.time || {}).byM820, (n.time || {}).byM820)
      }
    }
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!conf()) { res.status(503).json({ error: 'not_configured' }); return; }
  try {
    if (req.method === 'GET') {
      const code = normCode((req.query && req.query.code) || '');
      if (!code) { res.status(400).json({ error: 'bad_code' }); return; }
      const raw = await redis(['HGET', HASH, code]);
      if (!raw) { res.status(404).json({ error: 'not_found' }); return; }
      res.status(200).json({ code: code, snapshot: JSON.parse(raw) });
      return;
    }
    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
      if (!body || typeof body !== 'object' || !body.snapshot || typeof body.snapshot !== 'object') {
        res.status(400).json({ error: 'bad_body' }); return;
      }
      if (JSON.stringify(body.snapshot).length > MAX) { res.status(413).json({ error: 'too_big' }); return; }
      let code = normCode(body.code);
      if (!code) { code = newCode(); }
      const raw = await redis(['HGET', HASH, code]);
      const old = raw ? JSON.parse(raw) : null;
      const merged = merge(old, body.snapshot);
      await redis(['HSET', HASH, code, JSON.stringify(merged)]);
      res.status(200).json({ code: code, snapshot: merged, created: !old });
      return;
    }
    if (req.method === 'DELETE') {
      const code = normCode((req.query && req.query.code) || '');
      if (!code) { res.status(400).json({ error: 'bad_code' }); return; }
      await redis(['HDEL', HASH, code]);
      res.status(200).json({ code: code, deleted: true });
      return;
    }
    res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    res.status(502).json({ error: 'storage_failed', message: String((e && e.message) || e).slice(0, 120) });
  }
};
