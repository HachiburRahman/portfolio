import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { corsOptions } from './config/cors.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

export function createApp() {
  const app = express();

  // Render and Vercel sit behind a proxy; without this, `secure` cookies are
  // never set and every rate limit sees the same proxy IP.
  app.set('trust proxy', 1);

  app.use(
    helmet({
      // Helmet defaults to `Cross-Origin-Resource-Policy: same-origin`, which
      // makes the browser refuse every uploaded image the moment the site and
      // the API are on different origins — which they always are here.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  if (!env.isProd) app.use(morgan('dev'));

  app.use(
    cors(
      corsOptions({
        isProd: env.isProd,
        allowlist: env.CORS_ORIGIN,
        // Without this line a rejected origin is completely silent on both
        // ends: the browser says "Failed to fetch" and the server says
        // nothing at all.
        onDenied(origin) {
          console.warn(
            `[cors] blocked ${origin} — not in CORS_ORIGIN (${env.CORS_ORIGIN.join(', ')})`,
          );
        },
      }),
    ),
  );

  // Broad ceiling on the whole API. The login and contact routes set their own,
  // much tighter, limits on top of this.
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      // Serving an uploaded image is not an API call in the sense this limit
      // cares about. Next.js optimises images server-side, so every visitor's
      // images arrive from one Vercel IP — counting them here would 429 the
      // whole site's imagery after a few page views. The bytes are immutable
      // and cached for a year, so the real request volume is tiny.
      skip: (req) => req.method === 'GET' && req.path.startsWith('/uploads/'),
    }),
  );

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      uptime: Math.round(process.uptime()),
    });
  });

  app.use('/api', routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
