'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { createServer, config } = require('./server');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kal-test-'));
let server; let base;

test.before(async () => {
  server = createServer({ ...config({ DATA_DIR: dataDir }), rateLimit: 1000 });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.after(() => { server.close(); fs.rmSync(dataDir, { recursive: true, force: true }); });

const PDF = Buffer.from('%PDF-1.4\n%test\n');
const DOC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]);
const DOCX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('[Content_Types].xml word/document.xml')]);
const good = { name: 'Test Applicant', email: 'test@example.com', phone: '+91 98765 43210', position: 'General application',
  experience: '1 to 3 years', location: 'Pune, India', link: '', message: 'This is a test application.' };

function form(fields = {}, resume = ['cv.pdf', PDF]) {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...good, ...fields })) f.set(k, v);
  if (resume) f.set('resume', new Blob([resume[1]]), resume[0]);
  return f;
}
const post = (body, headers = {}) => fetch(base + '/api/applications', { method: 'POST', body, headers });
const stored = () => fs.readdirSync(dataDir).length;

for (const [name, bytes] of [['cv.pdf', PDF], ['cv.doc', DOC], ['cv.DOCX', DOCX]]) {
  test(`stores a valid ${name} application privately`, async () => {
    const res = await post(form({}, [name, bytes]));
    const body = await res.json();
    assert.strictEqual(res.status, 201);
    assert.match(body.reference, /^KAL-\d{8}-[0-9A-F]{10}$/);
    const dir = path.join(dataDir, body.reference);
    const record = JSON.parse(fs.readFileSync(path.join(dir, 'application.json'), 'utf8'));
    assert.strictEqual(record.applicant.email, good.email);
    assert.strictEqual(record.hr.status, 'not_sent');
    assert.deepStrictEqual(fs.readFileSync(path.join(dir, record.resume.file)), bytes);
    if (process.platform !== 'win32') {
      assert.strictEqual(fs.statSync(dir).mode & 0o777, 0o700);
      assert.strictEqual(fs.statSync(path.join(dir, record.resume.file)).mode & 0o777, 0o600);
    }
  });
}

test('rejects wrong types, renamed files, empty and missing resumes, saving nothing', async () => {
  const before = stored();
  for (const resume of [['cv.exe', PDF], ['cv.pdf', Buffer.from('MZ not a pdf')], ['cv.docx', PDF], ['cv.pdf', Buffer.alloc(0)], null]) {
    const res = await post(form({}, resume));
    assert.strictEqual(res.status, 400);
    assert.ok((await res.json()).errors.resume);
  }
  assert.strictEqual(stored(), before);
});

test('rejects files over 5 MB', async () => {
  const just = await post(form({}, ['cv.pdf', Buffer.concat([PDF, Buffer.alloc(5 * 1024 * 1024)])]));
  assert.strictEqual(just.status, 400);
  const huge = await post(form({}, ['cv.pdf', Buffer.concat([PDF, Buffer.alloc(7 * 1024 * 1024)])]));
  assert.strictEqual(huge.status, 413);
});

test('reports each invalid field', async () => {
  const res = await post(form({ name: '', email: 'nope', phone: '12', position: '', experience: 'x', location: '', link: 'javascript:alert(1)', message: 'hi' }));
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(Object.keys((await res.json()).errors).sort(), ['email', 'experience', 'link', 'location', 'message', 'name', 'phone', 'position']);
});

test('rejects bots, other origins and non-form requests', async () => {
  assert.strictEqual((await post(form({ website_url: 'spam' }))).status, 400);
  assert.strictEqual((await post(form(), { Origin: 'https://evil.example' })).status, 403);
  assert.strictEqual((await post('{}', { 'Content-Type': 'application/json' })).status, 415);
  assert.strictEqual((await fetch(base + '/api/applications')).status, 405);
});

test('never serves server code, project files or stored applications', async () => {
  const raw = (p) => new Promise((resolve) => http.get({ host: '127.0.0.1', port: server.address().port, path: p }, (r) => { r.resume(); resolve(r.statusCode); }));
  for (const p of ['/server/server.js', '/package.json', '/README.md', '/docs/SEO-CHECKLIST.md', '/.git/config',
    '/assets/../server/server.js', '/assets/%2e%2e/server/hr.js', '/assets%2f..%2fserver%2fserver.js', '/..%2fkalantra-applications', '/privacy/']) {
    assert.strictEqual(await raw(p), 404, p);
  }
  for (const p of ['/', '/careers/', '/careers.js', '/style.css', '/assets/kalantra-emblem.webp']) assert.strictEqual(await raw(p), 200, p);
});

test('limits repeated submissions', async () => {
  const s = createServer({ ...config({ DATA_DIR: dataDir }), rateLimit: 2 });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${s.address().port}/api/applications`;
  const codes = [];
  for (let i = 0; i < 3; i += 1) codes.push((await fetch(url, { method: 'POST', body: form({ name: '' }) })).status);
  s.close();
  assert.deepStrictEqual(codes, [400, 400, 429]);
});

test('refuses to keep resumes inside the website folder', () => {
  assert.throws(() => createServer(config({ DATA_DIR: path.join(__dirname, '..', 'uploads') })), /outside the website folder/);
});

test('pages are compressed and revalidated, images are cached', async () => {
  const page = await fetch(base + '/style.css', { headers: { 'accept-encoding': 'gzip' } });
  assert.strictEqual(page.headers.get('content-encoding'), 'gzip');
  assert.strictEqual(page.headers.get('cache-control'), 'no-cache');
  assert.match(await page.text(), /\.footer/);
  const again = await fetch(base + '/style.css', { headers: { 'if-none-match': page.headers.get('etag') } });
  assert.strictEqual(again.status, 304);
  const image = await fetch(base + '/assets/kalantra-emblem.webp');
  assert.strictEqual(image.headers.get('content-encoding'), null);
  assert.strictEqual(image.headers.get('cache-control'), 'public, max-age=86400');
});

test('refuses email addresses with empty or one-letter endings', async () => {
  for (const email of ['a@b..com', 'a@b.c', 'a@.com']) {
    const res = await post(form({ email }));
    assert.strictEqual(res.status, 400, email);
  }
});
