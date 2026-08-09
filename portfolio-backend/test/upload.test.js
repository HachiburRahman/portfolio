// Loaded here rather than via config/env.js, which exits the process when a
// variable is missing — that would kill the whole run instead of skipping.
import 'dotenv/config';
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

/**
 * Round-trip tests for the upload route.
 *
 * These talk to the real database, because the thing worth proving is that
 * bytes survive the journey into Atlas and come back out identical — a mocked
 * Mongoose would assert nothing about that.
 *
 * They need MONGODB_URI, so they skip rather than fail on a machine without a
 * .env. Everything created here is deleted in `after`.
 *
 *   npm test
 */

/** A real 1x1 PNG, so nothing here depends on the server not sniffing content. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const hasDb = Boolean(process.env.MONGODB_URI);

describe('POST/GET/DELETE /api/uploads', { skip: hasDb ? false : 'MONGODB_URI is not set' }, () => {
  let base;
  let server;
  let token;
  let Upload;
  const created = [];

  before(async () => {
    // Imported lazily: config/env.js exits the process when MONGODB_URI is
    // missing, which would take the whole test run down instead of skipping.
    const [{ createApp }, { env }, uploadModel, adminModel] = await Promise.all([
      import('../src/app.js'),
      import('../src/config/env.js'),
      import('../src/models/upload.model.js'),
      import('../src/models/admin.model.js'),
    ]);
    Upload = uploadModel.Upload;

    await mongoose.connect(env.MONGODB_URI);

    // Sign a token for whichever admin exists rather than posting a password,
    // so the suite never needs credentials in its own environment.
    const admin = await adminModel.Admin.findOne();
    assert.ok(admin, 'no admin account found — run `npm run seed` first');
    token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, env.JWT_SECRET, {
      expiresIn: '5m',
    });

    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (created.length) await Upload.deleteMany({ _id: { $in: created } });
    server?.close();
    await mongoose.disconnect();
  });

  // A function, not an object: the describe body runs before `before`, so an
  // object literal here would capture `token` while it is still undefined.
  const auth = () => ({ Authorization: `Bearer ${token}` });

  const form = (files) => {
    const fd = new FormData();
    for (const { name, type, body } of files) fd.append('files', new Blob([body], { type }), name);
    return fd;
  };

  /* ---- The happy path --------------------------------------------------- */

  test('uploads several images in one request and serves them back byte-identical', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: form([
        { name: 'one.png', type: 'image/png', body: PNG },
        { name: 'two.png', type: 'image/png', body: PNG },
      ]),
    });

    assert.equal(res.status, 201);
    const files = await res.json();
    assert.equal(files.length, 2, 'both files should be stored');
    created.push(...files.map((f) => f._id));

    for (const file of files) {
      assert.match(file.url, /^\/api\/uploads\/[0-9a-f]{24}$/, 'url must be a relative API path');
      assert.equal(file.kind, 'image');
      assert.equal(file.size, PNG.length);

      // Public — deliberately no auth header. Visitors are not signed in.
      const got = await fetch(`${base}${file.url}`);
      assert.equal(got.status, 200);
      assert.equal(got.headers.get('content-type'), 'image/png');
      assert.equal(got.headers.get('cache-control'), 'public, max-age=31536000, immutable');
      assert.deepEqual(Buffer.from(await got.arrayBuffer()), PNG, 'bytes must survive the round trip');
    }
  });

  test('a second request with the ETag is answered 304, not the whole file again', async () => {
    const [id] = created;
    const first = await fetch(`${base}/api/uploads/${id}`);
    const etag = first.headers.get('etag');
    assert.ok(etag);

    const second = await fetch(`${base}/api/uploads/${id}`, { headers: { 'If-None-Match': etag } });
    assert.equal(second.status, 304);
  });

  test('the admin list returns metadata and never the bytes', async () => {
    const res = await fetch(`${base}/api/uploads`, { headers: auth() });
    assert.equal(res.status, 200);

    const list = await res.json();
    assert.ok(list.length > 0);
    // `data` is select:false in the schema. If that regresses, every list call
    // starts streaming every file that was ever uploaded.
    assert.ok(!('data' in list[0]), 'file bytes must not appear in the listing');
    assert.ok(list[0].filename && list[0].contentType);
  });

  test('accepts a PDF and labels it a document, not an image', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: form([{ name: 'cv.pdf', type: 'application/pdf', body: Buffer.from('%PDF-1.4\n%…') }]),
    });

    assert.equal(res.status, 201);
    const [file] = await res.json();
    created.push(file._id);
    assert.equal(file.kind, 'document');
    assert.equal(file.contentType, 'application/pdf');
  });

  /* ---- The ways it is asked to fail ------------------------------------- */

  test('refuses an anonymous upload', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      body: form([{ name: 'one.png', type: 'image/png', body: PNG }]),
    });
    assert.equal(res.status, 401);
  });

  test('refuses a file type that is not an image or a PDF', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: form([{ name: 'notes.txt', type: 'text/plain', body: Buffer.from('hello') }]),
    });

    assert.equal(res.status, 400);
    assert.match((await res.json()).message, /only PNG, JPEG/);
  });

  test('refuses an SVG — it is a script-bearing document, not a bitmap', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: form([
        {
          name: 'x.svg',
          type: 'image/svg+xml',
          body: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
        },
      ]),
    });
    assert.equal(res.status, 400);
  });

  test('answers 413 with a readable message when the file is over 8MB', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: form([{ name: 'huge.png', type: 'image/png', body: Buffer.alloc(9 * 1024 * 1024) }]),
    });

    // Without the MulterError branch in error.middleware.js this is a 500 and
    // the dashboard shows "Something went wrong" for a file that is just big.
    assert.equal(res.status, 413);
    assert.match((await res.json()).message, /larger than 8MB/);
  });

  test('a request with no file at all is a 400, not an empty 201', async () => {
    const res = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: new FormData(),
    });
    assert.equal(res.status, 400);
  });

  test('a malformed id is a 404, not a 500 from a cast error', async () => {
    const res = await fetch(`${base}/api/uploads/not-an-object-id`);
    assert.equal(res.status, 404);
  });

  test('a well-formed id that was never stored is a 404', async () => {
    const res = await fetch(`${base}/api/uploads/${new mongoose.Types.ObjectId()}`);
    assert.equal(res.status, 404);
  });

  /* ---- Deletion ---------------------------------------------------------- */

  test('deleting needs auth, and the file is gone afterwards', async () => {
    const post = await fetch(`${base}/api/uploads`, {
      method: 'POST',
      headers: auth(),
      body: form([{ name: 'gone.png', type: 'image/png', body: PNG }]),
    });
    const [file] = await post.json();

    assert.equal((await fetch(`${base}${file.url}`, { method: 'DELETE' })).status, 401);
    assert.equal((await fetch(`${base}${file.url}`)).status, 200, 'still there after a refused delete');

    assert.equal((await fetch(`${base}${file.url}`, { method: 'DELETE', headers: auth() })).status, 200);
    assert.equal((await fetch(`${base}${file.url}`)).status, 404);
  });
});
