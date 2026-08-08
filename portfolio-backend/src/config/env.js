import 'dotenv/config';

/**
 * Environment, read once and validated at boot.
 *
 * Anything the app cannot run without is checked here rather than blowing up
 * later on the first request — a process that starts is a process that looks
 * healthy to Render, so failing loudly at boot is the point.
 */

function required(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    console.error(`\n[env] Missing required variable: ${name}`);
    console.error('[env] Copy .env.example to .env and fill it in.\n');
    process.exit(1);
  }
  return value.trim();
}

const NODE_ENV = process.env.NODE_ENV || 'development';

export const env = {
  NODE_ENV,
  isProd: NODE_ENV === 'production',
  PORT: Number(process.env.PORT) || 5000,

  MONGODB_URI: required('MONGODB_URI'),

  JWT_SECRET: required('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  /** Origins allowed to make credentialed requests. */
  CORS_ORIGIN: (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),

  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || undefined,

  ADMIN_NAME: process.env.ADMIN_NAME || 'Admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
};

// A short secret is worse than a missing one, because it looks configured.
if (env.JWT_SECRET.length < 32) {
  console.warn(
    '[env] JWT_SECRET is shorter than 32 characters. Generate a longer one:\n' +
      '      node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"',
  );
}
