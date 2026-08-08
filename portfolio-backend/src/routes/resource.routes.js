import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { ApiError, asyncHandler } from '../utils/api-error.js';

/**
 * Every list collection — projects, skills, experience, education,
 * certifications, social — exposes the identical five routes:
 *
 *   GET    /            public   ordered list
 *   GET    /:id         public   one document (projects also resolve by slug)
 *   POST   /            admin    create
 *   PUT    /:id         admin    update
 *   DELETE /:id         admin    delete
 *
 * Writing that six times invites six subtly different implementations, so it is
 * written once and parameterised by model.
 */

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

export function resourceRouter(Model, { bySlug = false } = {}) {
  const router = Router();
  const label = Model.modelName;

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const docs = await Model.find().sort({ order: 1, createdAt: 1 });
      res.json(docs);
    }),
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      // A project detail page asks by slug; the dashboard asks by id. Only look
      // up by _id when the value actually is one, so a slug never triggers a
      // CastError.
      const doc = OBJECT_ID.test(id)
        ? await Model.findById(id)
        : bySlug
          ? await Model.findOne({ slug: id })
          : null;

      if (!doc) throw ApiError.notFound(`${label} not found`);
      res.json(doc);
    }),
  );

  router.post(
    '/',
    protect,
    asyncHandler(async (req, res) => {
      const body = { ...req.body };
      delete body._id;
      // New items land at the end unless the client says otherwise.
      if (body.order === undefined) body.order = await Model.countDocuments();
      const doc = await Model.create(body);
      res.status(201).json(doc);
    }),
  );

  router.put(
    '/:id',
    protect,
    asyncHandler(async (req, res) => {
      const body = { ...req.body };
      delete body._id;
      const doc = await Model.findByIdAndUpdate(req.params.id, body, {
        new: true,
        runValidators: true,
      });
      if (!doc) throw ApiError.notFound(`${label} not found`);
      res.json(doc);
    }),
  );

  router.delete(
    '/:id',
    protect,
    asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) throw ApiError.notFound(`${label} not found`);
      res.json({ ok: true });
    }),
  );

  return router;
}

/**
 * About and Resume are singletons: one document that is edited, never created
 * or deleted. `GET` upserts an empty document rather than 404-ing, so a fresh
 * database still renders a page.
 */
export function singletonRouter(Model, { onUpdate } = {}) {
  const router = Router();

  const load = async () => (await Model.findOne()) ?? (await Model.create({}));

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      res.json(await load());
    }),
  );

  router.put(
    '/',
    protect,
    asyncHandler(async (req, res) => {
      const doc = await load();
      const body = { ...req.body };
      delete body._id;
      onUpdate?.(doc, body);
      doc.set(body);
      await doc.save();
      res.json(doc);
    }),
  );

  return router;
}
