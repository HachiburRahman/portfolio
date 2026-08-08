import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Message } from '../models/content.models.js';
import { protect } from '../middleware/auth.middleware.js';
import { ApiError, asyncHandler } from '../utils/api-error.js';

const router = Router();

/**
 * The contact form is the only write endpoint open to the public, which makes
 * it the only one that can be used to fill the database with junk.
 */
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many messages sent. Please try again later.' },
});

const messageSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(120),
  email: z.string().trim().email('Enter a valid email').max(200),
  message: z.string().trim().min(10, 'Message is too short').max(5000),
  // Bots fill hidden fields; humans do not. Present but empty is the pass.
  website: z.string().max(0).optional(),
});

router.post(
  '/',
  contactLimiter,
  asyncHandler(async (req, res) => {
    const parsed = messageSchema.safeParse(req.body);
    if (!parsed.success) throw ApiError.badRequest(parsed.error.issues[0].message);

    const { name, email, message } = parsed.data;
    const doc = await Message.create({ name, email, message });
    res.status(201).json(doc);
  }),
);

router.get(
  '/',
  protect,
  asyncHandler(async (_req, res) => {
    res.json(await Message.find().sort({ createdAt: -1 }));
  }),
);

router.put(
  '/:id/read',
  protect,
  asyncHandler(async (req, res) => {
    const doc = await Message.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    if (!doc) throw ApiError.notFound('Message not found');
    res.json(doc);
  }),
);

router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const doc = await Message.findByIdAndDelete(req.params.id);
    if (!doc) throw ApiError.notFound('Message not found');
    res.json({ ok: true });
  }),
);

export default router;
