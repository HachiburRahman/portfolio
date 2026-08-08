import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/admin.model.js';
import { ApiError, asyncHandler } from '../utils/api-error.js';

/**
 * Gate for every write route.
 *
 * The token arrives in an HTTP-only cookie, so it is unreadable from page
 * JavaScript and travels automatically with `credentials: 'include'`. A Bearer
 * header is accepted too, purely so the API is testable from curl or Postman.
 *
 * The account is re-read on every request rather than trusted from the token
 * payload — a deleted admin stops working immediately instead of at expiry.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token =
    req.cookies?.token || (header.startsWith('Bearer ') ? header.slice(7) : null);

  if (!token) throw ApiError.unauthorized('Not authenticated');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    // Same message for expired and malformed — the client's move is identical.
    throw ApiError.unauthorized('Session expired, please sign in again');
  }

  const admin = await Admin.findById(payload.sub);
  if (!admin) throw ApiError.unauthorized('Account no longer exists');

  req.admin = admin;
  next();
});

/** Issues the JWT and puts it in the cookie the frontend never has to touch. */
export function issueSession(res, admin) {
  const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: env.isProd,
    // The site and the API sit on different domains in production (Vercel +
    // Render), and a cross-site cookie has to be SameSite=None to be sent at
    // all. In development both are localhost, where Lax is both enough and
    // safer.
    sameSite: env.isProd ? 'none' : 'lax',
    domain: env.COOKIE_DOMAIN,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
}

export function clearSession(res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    domain: env.COOKIE_DOMAIN,
    path: '/',
  });
}
