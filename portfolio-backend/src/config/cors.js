/**
 * Which origins may send credentialed requests.
 *
 * Split out from app.js as a pure function so the rules are testable without
 * standing up a server — see test/cors.test.js.
 */

/** `http://localhost:3001`, `http://127.0.0.1:5173`, with or without a port. */
const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * @param {string|undefined} origin  The request's Origin header.
 * @param {{ isProd: boolean, allowlist: string[] }} opts
 * @returns {boolean}
 */
export function isAllowedOrigin(origin, { isProd, allowlist }) {
  // Same-origin requests, curl, and server-to-server calls send no Origin at
  // all. CORS does not apply to them.
  if (!origin) return true;

  if (allowlist.includes(origin)) return true;

  // In development, accept any localhost port.
  //
  // This exists because `next dev` silently falls back to :3001 when :3000 is
  // taken. The API would then reject every request, and the browser surfaces
  // that as a bare "Failed to fetch" with no mention of CORS — an afternoon of
  // debugging for a port number. Production stays strict: the allowlist is the
  // only thing that gets in.
  if (!isProd && LOCALHOST.test(origin)) return true;

  return false;
}

/**
 * Builds the options object for the `cors` middleware.
 *
 * A denied origin resolves `false` rather than raising. Raising turns into a
 * 500 with a stack trace and — worse — no `Access-Control-*` headers at all,
 * so the browser reports only "Failed to fetch" and the server log says
 * nothing about the origin. Resolving false still blocks the browser (there is
 * no `Access-Control-Allow-Origin`, which is the point) but leaves a usable
 * line in the log.
 */
export function corsOptions({ isProd, allowlist, onDenied }) {
  return {
    origin(origin, cb) {
      if (isAllowedOrigin(origin, { isProd, allowlist })) return cb(null, true);
      onDenied?.(origin);
      cb(null, false);
    },
    credentials: true, // required for the auth cookie to travel
  };
}
