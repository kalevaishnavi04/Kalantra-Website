'use strict';
/* Kalantra web server: serves the static site, receives job applications and answers the AI assistant.
   No dependencies. Needs Node 20 or newer. Configuration is in server/README.md. */
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { pipeline } = require('node:stream');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { notifyHR } = require('./hr');
const { createChat, chatConfig } = require('./chat');

const ROOT = path.resolve(__dirname, '..');
const MAX_FILE = 5 * 1024 * 1024;
const MAX_BODY = MAX_FILE + 64 * 1024;

/* Only these are ever served. Server code, README files and package.json are not. */
const PUBLIC_FILES = new Set(['index.html', '404.html', 'style.css', 'script.js', 'careers.js', 'assistant.js', 'assistant-kb.js', 'favicon.ico',
  'favicon-32.png', 'apple-touch-icon.png', 'robots.txt', 'sitemap.xml']);
const PUBLIC_DIRS = new Set(['assets', 'about', 'use-cases', 'careers', 'contact', 'insights', 'faq', 'capabilities']);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const SECURITY = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' };
const EXPERIENCE = new Set(['Student or fresher', 'Less than 1 year', '1 to 3 years', '3 to 5 years', '5 to 10 years', 'More than 10 years']);

function config(env = process.env) {
  const dataDir = path.resolve(env.DATA_DIR || path.join(ROOT, '..', 'kalantra-applications'));
  return {
    dataDir,
    port: Number(env.PORT) || 5500,
    allowedOrigins: new Set((env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)),
    trustProxy: env.TRUST_PROXY === '1',
    rateLimit: Number(env.RATE_LIMIT) || 5,
    chat: chatConfig(env),
  };
}

const inside = (parent, child) => {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
};

/* Resumes must never sit where the website (or a static host publishing this folder) can reach them. */
function prepareDataDir(dir) {
  if (inside(ROOT, dir)) throw new Error('DATA_DIR must be outside the website folder: ' + dir);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (inside(fs.realpathSync(ROOT), fs.realpathSync(dir))) throw new Error('DATA_DIR resolves to inside the website folder: ' + dir);
}

function json(res, status, body, extra = {}) {
  res.writeHead(status, { ...SECURITY, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra });
  res.end(JSON.stringify(body));
}

/* ---------- static files ---------- */
async function serveStatic(req, res) {
  const notFound = async () => {
    const page = await fsp.readFile(path.join(ROOT, '404.html'));
    res.writeHead(404, { ...SECURITY, 'Content-Type': MIME['.html'] });
    res.end(req.method === 'HEAD' ? undefined : page);
  };
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return notFound(); }
  if (/[\0\\]/.test(pathname)) return notFound();
  const parts = pathname.split('/').filter(Boolean);
  if (parts.some((p) => p.startsWith('.'))) return notFound();
  if (parts.length && !(PUBLIC_DIRS.has(parts[0]) || (parts.length === 1 && PUBLIC_FILES.has(parts[0])))) return notFound();

  let file = path.join(ROOT, ...parts);
  try {
    let stat = await fsp.stat(file);
    if (stat.isDirectory()) {
      if (parts.length && !pathname.endsWith('/')) {
        res.writeHead(301, { Location: '/' + parts.map(encodeURIComponent).join('/') + '/' });
        return res.end();
      }
      file = path.join(file, 'index.html');
      stat = await fsp.stat(file);
    }
    const type = MIME[path.extname(file).toLowerCase()];
    if (!type || !inside(await fsp.realpath(ROOT), await fsp.realpath(file))) return notFound();
    /* Pages, styles and scripts are re-checked on every visit (a 304 if unchanged); images are kept for a day. */
    const etag = `W/"${stat.size.toString(16)}-${Math.round(stat.mtimeMs).toString(16)}"`;
    const text = /^(text\/|application\/xml)/.test(type);
    const headers = { ...SECURITY, 'Content-Type': type, ETag: etag, 'Cache-Control': /^(image|video)\//.test(type) ? 'public, max-age=86400' : 'no-cache' };
    if (text) headers.Vary = 'Accept-Encoding';
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }
    const gzip = text && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
    if (gzip) headers['Content-Encoding'] = 'gzip';
    else headers['Content-Length'] = stat.size;
    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    const source = fs.createReadStream(file);
    pipeline(source, ...(gzip ? [zlib.createGzip()] : []), res, () => {});   // closes everything if the visitor leaves
  } catch { return notFound(); }
}

/* ---------- job applications ---------- */
function readBody(req, max = MAX_BODY) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size <= max) chunks.push(c);   // keep draining so the client can read the 413
    });
    req.on('end', () => (size > max ? reject(Object.assign(new Error('too large'), { status: 413 })) : resolve(Buffer.concat(chunks))));
    req.on('error', reject);
    req.on('aborted', () => reject(new Error('aborted')));
  });
}

function validate(form) {
  const errors = {};
  const get = (k) => { const v = form.get(k); return typeof v === 'string' ? v.trim() : ''; };
  const data = {};
  const rule = (key, ok, message) => { data[key] = get(key); if (!ok(data[key])) errors[key] = message; };
  const line = (v, min, max) => v.length >= min && v.length <= max && !/[\u0000-\u001f\u007f]/.test(v);
  rule('name', (v) => line(v, 2, 100), 'Enter your full name.');
  rule('email', (v) => line(v, 5, 254) && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v), 'Enter a valid email address.');
  rule('phone', (v) => /^\+?[\d ()-]{7,20}$/.test(v) && v.replace(/\D/g, '').length >= 7, 'Enter a valid phone number.');
  rule('position', (v) => line(v, 2, 100), 'Enter the position you are applying for.');
  rule('experience', (v) => EXPERIENCE.has(v), 'Choose your experience.');
  rule('location', (v) => line(v, 2, 120), 'Enter your current location.');
  rule('link', (v) => v === '' || (line(v, 8, 300) && /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v)), 'Enter a full http or https link.');
  rule('message', (v) => v.length >= 10 && v.length <= 3000 && !/\0/.test(v), 'Write between 10 and 3000 characters.');
  return { data, errors };
}

/* The extension must agree with the file's first bytes, so a renamed file is refused. */
function resumeType(name, bytes) {
  const ext = path.extname(name).toLowerCase();
  const starts = (sig) => bytes.subarray(0, sig.length).equals(Buffer.from(sig));
  if (ext === '.pdf' && starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return ext;
  if (ext === '.doc' && starts([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return ext;
  if (ext === '.docx' && starts([0x50, 0x4b, 0x03, 0x04]) && bytes.includes('[Content_Types].xml') && bytes.includes('word/')) return ext;
  return null;
}

async function store(cfg, data, file, bytes, ext) {
  const reference = 'KAL-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + crypto.randomBytes(5).toString('hex').toUpperCase();
  const tmp = path.join(cfg.dataDir, '.tmp-' + reference);
  const dir = path.join(cfg.dataDir, reference);
  const record = {
    reference,
    submittedAt: new Date().toISOString(),
    applicant: data,
    resume: {
      file: 'resume' + ext,
      originalName: path.basename(file.name).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 200),
      bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    },
    hr: { status: 'not_sent' },
  };
  try {
    await fsp.mkdir(tmp, { mode: 0o700 });
    await fsp.writeFile(path.join(tmp, record.resume.file), bytes, { mode: 0o600, flag: 'wx' });
    await fsp.writeFile(path.join(tmp, 'application.json'), JSON.stringify(record, null, 2), { mode: 0o600, flag: 'wx' });
    await fsp.rename(tmp, dir);
  } catch (err) {
    await fsp.rm(tmp, { recursive: true, force: true });
    throw err;
  }
  return { record, dir };
}

function createServer(cfg = config()) {
  prepareDataDir(cfg.dataDir);
  const hits = new Map();
  const limited = (ip) => {
    const now = Date.now();
    for (const [k, v] of hits) if (now - v.start > 10 * 60 * 1000) hits.delete(k);
    const h = hits.get(ip) || { start: now, count: 0 };
    h.count += 1;
    hits.set(ip, h);
    return h.count > cfg.rateLimit;
  };

  async function apply(req, res) {
    const origin = req.headers.origin;
    let cors = {};
    if (origin) {
      let host = '';
      try { host = new URL(origin).host; } catch { /* "null" and other junk */ }
      if (cfg.allowedOrigins.has(origin)) cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
      else if (host !== req.headers.host) return json(res, 403, { ok: false, message: 'Applications are not accepted from this address.' });
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Accept' });
      return res.end();
    }
    if (req.method !== 'POST') return json(res, 405, { ok: false, message: 'Method not allowed.' }, { ...cors, Allow: 'POST' });

    const forwarded = cfg.trustProxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
    if (limited(forwarded || req.socket.remoteAddress)) {
      req.resume();
      return json(res, 429, { ok: false, message: 'Too many attempts. Please wait ten minutes and try again.' }, cors);
    }
    const type = req.headers['content-type'] || '';
    if (!type.toLowerCase().startsWith('multipart/form-data')) {
      req.resume();
      return json(res, 415, { ok: false, message: 'Unsupported request.' }, cors);
    }

    let form;
    try {
      const body = await readBody(req);
      form = await new Response(body, { headers: { 'content-type': type } }).formData();
    } catch (err) {
      if (err.status === 413) return json(res, 413, { ok: false, message: 'The upload is too large. The resume limit is 5 MB.' }, cors);
      return json(res, 400, { ok: false, message: 'The form could not be read. Please try again.' }, cors);
    }
    if (form.get('website_url')) return json(res, 400, { ok: false, message: 'The application could not be accepted.' }, cors);

    const { data, errors } = validate(form);
    const file = form.get('resume');
    let bytes; let ext;
    if (!file || typeof file === 'string' || !file.size) errors.resume = 'Attach your resume.';
    else if (file.size > MAX_FILE) errors.resume = 'The resume limit is 5 MB.';
    else {
      bytes = Buffer.from(await file.arrayBuffer());
      ext = resumeType(file.name, bytes);
      if (!ext) errors.resume = 'Use a genuine PDF, DOC or DOCX file.';
    }
    if (Object.keys(errors).length) return json(res, 400, { ok: false, errors }, cors);

    const { record, dir } = await store(cfg, data, file, bytes, ext);
    console.log('application stored', record.reference);   // no personal data in logs

    /* The application is already saved, so an HR failure must not lose it or fail the applicant. */
    try {
      const result = await notifyHR(record, path.join(dir, record.resume.file));
      if (result.status !== 'not_configured') {
        record.hr = result;
        await fsp.writeFile(path.join(dir, 'application.json'), JSON.stringify(record, null, 2), { mode: 0o600 });
      }
    } catch (err) {
      console.error('HR notification failed for', record.reference, err.message);
    }
    return json(res, 201, { ok: true, reference: record.reference }, cors);
  }

  const assistant = createChat(cfg.chat);

  async function chat(req, res) {
    const origin = req.headers.origin;
    let cors = {};
    if (origin) {
      let host = '';
      try { host = new URL(origin).host; } catch { /* "null" and other junk */ }
      if (cfg.allowedOrigins.has(origin)) cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
      else if (host !== req.headers.host) return json(res, 403, { ok: false, message: 'The assistant is not available from this address.' });
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { ...cors, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Accept, Content-Type' });
      return res.end();
    }
    if (req.method === 'GET') return json(res, 200, { ok: true, configured: assistant.configured }, cors);
    if (req.method !== 'POST') return json(res, 405, { ok: false, message: 'Method not allowed.' }, { ...cors, Allow: 'GET, POST' });
    if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
      req.resume();
      return json(res, 415, { ok: false, message: 'Unsupported request.' }, cors);
    }
    let body;
    try {
      body = (await readBody(req, 32 * 1024)).toString('utf8');
    } catch (err) {
      return json(res, err.status || 400, { ok: false, message: 'The message is too long.' }, cors);
    }
    const forwarded = cfg.trustProxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
    const [status, out] = await assistant.reply(forwarded || req.socket.remoteAddress, body);
    return json(res, status, out, cors);
  }

  const server = http.createServer((req, res) => {
    const route = req.url.split('?')[0];
    const run = route === '/api/applications' ? apply(req, res)
      : route === '/api/chat' ? chat(req, res)
      : (req.method === 'GET' || req.method === 'HEAD') ? serveStatic(req, res)
        : Promise.resolve(json(res, 405, { ok: false, message: 'Method not allowed.' }));
    run.catch((err) => {
      console.error(err.message);
      const what = route === '/api/applications' ? ' Your application may not have been saved.' : ' Please try again.';
      if (!res.headersSent) json(res, 500, { ok: false, message: 'Something went wrong on our side.' + what });
      else res.destroy();
    });
  });
  server.requestTimeout = 60000;
  return server;
}

module.exports = { createServer, config };

if (require.main === module) {
  const cfg = config();
  createServer(cfg).listen(cfg.port, () => {
    console.log(`Kalantra running at http://localhost:${cfg.port}`);
    console.log(`Applications are stored privately in ${cfg.dataDir}`);
    console.log('HR integration: not configured');
    console.log(cfg.chat.apiKey ? `AI assistant: configured (${cfg.chat.model})` : 'AI assistant: no ANTHROPIC_API_KEY, the chat uses its built-in answers');
  });
}
