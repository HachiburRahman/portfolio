import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Admin } from '../models/admin.model.js';
import { clearSession, issueSession, protect } from '../middleware/auth.middleware.js';
import { ApiError, asyncHandler } from '../utils/api-error.js';

const router = Router();

/** Brute force is the only realistic attack on a one-account login. */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' },
});

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const publicAdmin = (a) => ({
  _id: a._id.toString(),
  name: a.name,
  email: a.email,
  role: a.role,
});

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw ApiError.badRequest(parsed.error.issues[0].message);
    }

    const { email, password } = parsed.data;
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');

    // Deliberately identical response for an unknown email and a wrong
    // password — anything else tells an attacker which half they got right.
    if (!admin || !(await admin.comparePassword(password))) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    issueSession(res, admin);
    res.json(publicAdmin(admin));
  }),
);

router.post('/logout', (_req, res) => {
  clearSession(res);
  res.json({ message: 'Logged out' });
});

router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    res.json(publicAdmin(req.admin));
  }),
);

export default router;
