import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedOrigin, corsOptions } from '../src/config/cors.js';

const allowlist = ['http://localhost:3000'];
const dev = { isProd: false, allowlist };
const prod = { isProd: true, allowlist: ['https://hachibur.dev'] };

test('an origin on the allowlist is allowed', () => {
  assert.equal(isAllowedOrigin('http://localhost:3000', dev), true);
  assert.equal(isAllowedOrigin('https://hachibur.dev', prod), true);
});

test('no Origin header is allowed — curl and server-to-server', () => {
  assert.equal(isAllowedOrigin(undefined, dev), true);
  assert.equal(isAllowedOrigin(undefined, prod), true);
});

/**
 * The regression.
 *
 * `next dev` falls back to :3001 when :3000 is taken. Before the fix the API
 * rejected that origin, and the browser reported it only as "Failed to fetch"
 * — the login form looked broken for a port number.
 */
test('in development, any localhost port is allowed', () => {
  for (const origin of [
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:5173',
    'http://127.0.0.1:3001',
  ]) {
    assert.equal(isAllowedOrigin(origin, dev), true, `${origin} should be allowed in dev`);
  }
});

test('in production, localhost is NOT allowed off the allowlist', () => {
  assert.equal(isAllowedOrigin('http://localhost:3001', prod), false);
  assert.equal(isAllowedOrigin('http://127.0.0.1:3000', prod), false);
});

test('an unrelated origin is denied in both modes', () => {
  assert.equal(isAllowedOrigin('https://evil.example.com', dev), false);
  assert.equal(isAllowedOrigin('https://evil.example.com', prod), false);
});

test('a hostname merely containing "localhost" is denied', () => {
  // Guards the regex against `localhost.evil.com`-style bypasses.
  assert.equal(isAllowedOrigin('http://localhost.evil.com', dev), false);
  assert.equal(isAllowedOrigin('http://notlocalhost:3001', dev), false);
});

test('a denied origin resolves false and reports, it does not raise', () => {
  // Raising here is what produced a 500 with no Access-Control-* headers,
  // leaving both the browser and the server log with nothing to go on.
  const denied = [];
  const opts = corsOptions({ isProd: true, allowlist, onDenied: (o) => denied.push(o) });

  let err = 'not called';
  let allow = 'not called';
  opts.origin('https://evil.example.com', (e, a) => {
    err = e;
    allow = a;
  });

  assert.equal(err, null, 'must not pass an Error to the callback');
  assert.equal(allow, false);
  assert.deepEqual(denied, ['https://evil.example.com']);
});

test('credentials stay on — the auth cookie depends on it', () => {
  assert.equal(corsOptions({ isProd: false, allowlist }).credentials, true);
});
