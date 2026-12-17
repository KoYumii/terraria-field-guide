const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 5190);
const STORE = path.join(ROOT, 'copy-overrides.json');
const MAX_BODY = 2 * 1024 * 1024;
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.png':'image/png','.gif':'image/gif','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.json':'application/json; charset=utf-8'};
function emptyStore(){ return {version:1, updatedAt:null, text:{}, placeholder:{}}; }
function normalizeStore(input){
  const out = emptyStore();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  if (typeof input.updatedAt === 'string') out.updatedAt = input.updatedAt;
  for (const k of ['text','placeholder']) {
    const src = input[k];
    if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
    const keys = Object.keys(src).slice(0, 5000);
    for (const orig of keys) {
      if (!orig || orig.length > 12000) continue;
      const val = src[orig];
      if (typeof val === 'string' && val.length <= 100000) out[k][orig] = val;
    }
  }
  return out;
}
function readStore(){
  try { return normalizeStore(JSON.parse(fs.readFileSync(STORE, 'utf8'))); }
  catch (e) { if (e.code !== 'ENOENT') console.error('TFG_COPY read failed:', e.message); return emptyStore(); }
}
function sendJson(res, status, obj){
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  res.end(JSON.stringify(obj));
}
function readJsonBody(req){
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0; let tooLarge = false;
    req.on('data', chunk => { size += chunk.length; if (size > MAX_BODY) { tooLarge = true; return; } chunks.push(chunk); });
    req.on('end', () => {
      if (tooLarge) { const e = new Error('too large'); e.code = 'TOO_LARGE'; return reject(e); }
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); }
      catch (e) { e.code = 'BAD_JSON'; reject(e); }
    });
    req.on('error', reject);
  });
}
function saveStore(clean){
  clean.updatedAt = typeof clean.updatedAt === 'string' && clean.updatedAt ? clean.updatedAt : new Date().toISOString();
  const tmp = STORE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(clean, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, STORE);
  return clean;
}
const server = http.createServer((req, res) => {
  try {
    let u = decodeURIComponent((req.url || '/').split('?')[0]);
    if (u === '/api/copy') {
      if (req.method === 'GET') return sendJson(res, 200, readStore());
      if (req.method === 'POST') {
        readJsonBody(req).then(input => {
          if (!input || typeof input !== 'object' || Array.isArray(input)) { sendJson(res, 400, {ok:false, error:'payload must be an object'}); return; }
          const saved = saveStore(normalizeStore(input));
          sendJson(res, 200, {ok:true, updatedAt:saved.updatedAt, count:Object.keys(saved.text).length + Object.keys(saved.placeholder).length});
        }).catch(e => { sendJson(res, e.code === 'TOO_LARGE' ? 413 : 400, {ok:false, error:e.code || 'bad request'}); });
        return;
      }
      res.writeHead(405, {'Allow':'GET, POST', 'Content-Type':'application/json; charset=utf-8'}); return res.end(JSON.stringify({ok:false, error:'method not allowed'}));
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, {'Allow':'GET, HEAD'}); return res.end('method not allowed'); }
    if (u === '/') u = '/index.html';
    const fp = path.resolve(ROOT, '.' + u);
    if (!fp.startsWith(ROOT + path.sep) && fp !== ROOT) { res.writeHead(403); return res.end('forbidden'); }
    fs.readFile(fp, (err, data) => {
      if (err) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); return res.end('not found'); }
      res.writeHead(200, {'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream', 'Cache-Control':'no-cache'});
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  } catch (e) { res.writeHead(500, {'Content-Type':'text/plain; charset=utf-8'}); res.end('error'); }
});
server.listen(PORT, '127.0.0.1', () => console.log('TFG_SERVER http://127.0.0.1:' + PORT));