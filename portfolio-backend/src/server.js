import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

/**
 * Connect first, listen second. Binding the port before Atlas is reachable
 * makes the service look healthy while every request 500s.
 */
await connectDB();

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`[api] ${env.NODE_ENV} → http://localhost:${env.PORT}`);
  console.log(`[api] CORS origins: ${env.CORS_ORIGIN.join(', ')}`);
});

// Without this, a busy port throws a raw unhandled 'error' event and prints a
// stack trace about `node:net` internals — which says nothing about the actual
// problem. `node --watch` also hits this whenever two edits land close enough
// together that the restart races the previous process releasing the port.
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n[api] port ${env.PORT} is already in use.`);
    console.error('[api] Another copy of the API is probably still running.');
    console.error(`[api] Free it, or set PORT to something else in .env.\n`);
    process.exit(1);
  }
  throw err;
});

async function shutdown(signal) {
  console.log(`\n[api] ${signal} received, closing…`);
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
  // Do not let a hung connection hold the process open forever.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
