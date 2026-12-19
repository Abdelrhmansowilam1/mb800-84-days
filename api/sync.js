/* Progress sync API. Node serverless function, no dependencies.
   Storage: Upstash Redis REST (same env vars as the leaderboard function).
   One hash "mb800:progress": field = sync code, value = JSON snapshot.
   The code is the only key, so it is 8 characters from a 32-symbol alphabet
   (about 1.1e12 combinations) and never expires. */

const HASH = 'mb800:progress';
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
let certs = { at: 0, keys: [] };

function b64url(v) {
  return Buffer.from(String(v).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}
async function googleKeys() {
  if (certs.keys.length && Date.now() - certs.at < 3600 * 1000) return certs.keys;
  const r = await fetch(CERTS);
  if (!r.ok) throw new Error('certs ' + r.status);
  const j = await r.json();
  certs = { at: Date.now(), keys: j.keys || [] };
  return certs.keys;
}
/* Verifies a Google ID token against Google's own keys. No secret involved:
   the token is signed by Google, and we check the signature, the audience
   (our client id), the issuer and the expiry. */
async function verifyGoogle(idToken) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return null;
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) return null;
  let head, body;
  try {
    head = JSON.parse(b64url(parts[0]).toString('utf8'));
    body = JSON.parse(b64url(parts[1]).toString('utf8'));
  } catch (e) { return null; }
  if (head.alg !== 'RS256' || !head.kid) return null;
  const keys = await googleKeys();
  const jwk = keys.find(k => k.kid === head.kid);
  if (!jwk) return null;
  const crypto = require('crypto');
  const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const ok = crypto.createVerify('RSA-SHA256').update(parts[0] + '.' + parts[1]).verify(key, b64url(parts[2]));
  if (!ok) return null;
  const now = Date.now() / 1000;
  if (!body.exp || body.exp < now - 60) return null;
  if (body.aud !== clientId) return null;
  if (body.iss !== 'accounts.google.com' && body.iss !== 'https://accounts.google.com') return null;
  if (!body.sub) return null;
  return body;
}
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
/* Study time is kept per device, per date. Two devices used on the same day add
   up (20 minutes on a phone plus 20 on a laptop is 40), while the same device
   syncing twice cannot double count: the server keeps the max for that device. */
function mergeDevTime(a, b) {
  const out = {};
  [a, b].forEach(m => {
    if (!m || typeof m !== 'object') return;
    Object.keys(m).forEach(id => {
      const src = m[id] || {};
      const dst = out[id] || (out[id] = { total: 0, byDate: {}, byDay: {}, byTechDay: {}, byM820: {} });
      dst.total = Math.max(Number(dst.total) || 0, Number(src.total) || 0);
      ['byDate', 'byDay', 'byTechDay', 'byM820'].forEach(f => { dst[f] = maxMap(dst[f], src[f]); });
    });
  });
  /* A snapshot saved before per-device rows existed is folded in as "legacy".
     Once any real device row exists, that legacy row is the same history this
     browser has already migrated into its own row, so keeping both would count
     the same minutes twice. */
  if (Object.keys(out).some(function (id) { return id !== 'legacy'; })) delete out.legacy;
  return out;
}
function sumMap(dev, field) {
  const out = {};
  Object.keys(dev).forEach(id => {
    const m = (dev[id] || {})[field] || {};
    Object.keys(m).forEach(k => { out[k] = (Number(out[k]) || 0) + (Number(m[k]) || 0); });
  });
  return out;
}
function mergedTime(a, b) {
  a = a || {}; b = b || {};
  /* an old snapshot has no per-device map: fold its totals in under "legacy" */
  const legacy = (t) => {
    if (t.dev && typeof t.dev === 'object' && Object.keys(t.dev).length) return t.dev;
    if (!t.byDate && !t.total) return null;
    return { legacy: { total: Number(t.total) || 0, byDate: t.byDate || {}, byDay: t.byDay || {}, byTechDay: t.byTechDay || {}, byM820: t.byM820 || {} } };
  };
  const dev = mergeDevTime(legacy(a), legacy(b));
  let total = 0;
  Object.keys(dev).forEach(id => { total += Number(dev[id].total) || 0; });
  return {
    dev: dev,
    total: total,
    byDate: sumMap(dev, 'byDate'),
    byDay: sumMap(dev, 'byDay'),
    byTechDay: sumMap(dev, 'byTechDay'),
    byM820: sumMap(dev, 'byM820')
  };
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
/* notes: the longer text wins per day; review: the later date wins per question */
function mergeText(a, b) {
  const out = Object.assign({}, a || {});
  Object.keys(b || {}).forEach(k => { const x = String((a || {})[k] || ''), y = String(b[k] || ''); out[k] = y.length >= x.length ? y : x; });
  return out;
}
function mergeReview(a, b) {
  const out = Object.assign({}, a || {});
  Object.keys(b || {}).forEach(k => {
    const x = (a || {})[k] || {}, y = b[k] || {};
    out[k] = (Number(y.at) || 0) >= (Number(x.at) || 0) ? y : x;
  });
  return out;
}
function mergeLog(a, b) {
  const seen = {}, out = [];
  (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).forEach(e => {
    if (!e || !e.at) return;
    const k = e.key + ':' + e.at;
    if (seen[k]) return;
    seen[k] = 1; out.push(e);
  });
  out.sort((x, y) => x.at - y.at);
  return out.slice(-40);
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
  const wA = o.lbWatch || null, wB = n.lbWatch || null;
  let lbWatch = null;
  if (wA || wB) {
    if (!wA) lbWatch = wB;
    else if (!wB) lbWatch = wA;
    else {
      const newer = (Number((wB.me || {}).at) || 0) >= (Number((wA.me || {}).at) || 0) ? wB : wA;
      const older = newer === wA ? wB : wA;
      const seen = Object.assign({}, older.seen || {});
      Object.keys(newer.seen || {}).forEach(k => { seen[k] = Math.max(Number(seen[k]) || 0, Number(newer.seen[k]) || 0); });
      lbWatch = { me: newer.me || null, above: Array.isArray(newer.above) ? newer.above.slice(0, 60) : [], seen };
    }
  }
  const runAtO = Number(o.runAt) || 0, runAtN = Number(n.runAt) || 0;
  const runWinner = runAtN >= runAtO ? { run: n.run || null, at: runAtN } : { run: o.run || null, at: runAtO };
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
      /* someone pressed "leave the board": that beats any name still lying around */
      notes: mergeText(o.notes, n.notes),
      review: mergeReview(o.review, n.review),
      mockLog: mergeLog(o.mockLog, n.mockLog),
      practiceWrong: Object.assign({}, o.practiceWrong || {}, n.practiceWrong || {}),
      bm: Object.assign({}, o.bm || {}, n.bm || {}),
      /* the board row id belongs to the account only once a name is published
         with it: an unnamed browser never captures the row */
      lbId: (n.lbLeft === true || !(newerName.lbName || o.lbName || n.lbName)) ? null : (o.lbId || n.lbId || null),
      lbName: (n.lbLeft === true) ? null : (newerName.lbName || o.lbName || n.lbName || null),
      lbTrack: (n.lbLeft === true) ? null : (newerName.lbTrack || o.lbTrack || n.lbTrack || null),
      lbWatch: lbWatch,
      nameAt: nameAt || null,
      examDate: newerExam.examDate || null,
      examDateAt: examAt || null,
      examAsked: !!(n.examAsked || o.examAsked),
      time: mergedTime(o.time, n.time),
      /* the exam paper in progress: the newest edit wins, and a cleared paper
         (someone submitted) beats an older one so it does not come back */
      run: runWinner.run,
      runAt: runWinner.at
    }
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!conf()) { res.status(503).json({ error: 'not_configured' }); return; }
  try {
    if (req.method === 'GET' && req.query && req.query.config) {
      res.status(200).json({ google_client_id: process.env.GOOGLE_CLIENT_ID || null });
      return;
    }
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
      if (body.idToken) {
        const who = await verifyGoogle(body.idToken);
        if (!who) { res.status(401).json({ error: 'bad_google_token' }); return; }
        const gkey = 'g:' + who.sub;
        const graw = await redis(['HGET', HASH, gkey]);
        const gold = graw ? JSON.parse(graw) : null;
        const gmerged = merge(gold, body.snapshot);
        await redis(['HSET', HASH, gkey, JSON.stringify(gmerged)]);
        res.status(200).json({ google: true, sub: who.sub, email: who.email || null, snapshot: gmerged, created: !gold });
        return;
      }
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
