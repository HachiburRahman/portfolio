import { Router } from 'express';
import multer from 'multer';
import { Upload } from '../models/upload.model.js';
import { protect } from '../middleware/auth.middleware.js';
import { ApiError, asyncHandler } from '../utils/api-error.js';

/**
 * File uploads.
 *
 *   POST   /api/uploads        admin    one or many files, field name `files`
 *   GET    /api/uploads        admin    metadata list, newest first
 *   GET    /api/uploads/:id    public   the bytes
 *   DELETE /api/uploads/:id    admin    remove
 *
 * Files are held in memory only long enough to write them to Atlas — nothing
 * touches the disk, which is what makes this work identically on a laptop and
 * on a free Render instance.
 */

/**
 * Formats browsers actually produce, plus the CV.
 *
 * SVG is deliberately absent. It is a script-bearing document rather than a
 * bitmap, and `next/image` refuses to optimise it without `dangerouslyAllowSVG`
 * — so allowing it would trade an XSS surface for images that 400 on the public
 * site anyway.
 */
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const DOCUMENT_TYPES = new Set(['application/pdf']);

const MAX_BYTES = 8 * 1024 * 1024; // 8MB — generous for a portfolio screenshot
const MAX_FILES = 12;

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: MAX_FILES },
  fileFilter(_req, file, cb) {
    if (IMAGE_TYPES.has(file.mimetype) || DOCUMENT_TYPES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    // Rejecting with an ApiError means the client gets "PNG, JPEG…" instead of
    // a generic 500 from a thrown string.
    cb(ApiError.badRequest(`${file.originalname}: only PNG, JPEG, WebP, GIF, AVIF, or PDF`));
  },
});

/**
 * Strip directories and anything that is not safe in a Content-Disposition
 * header. A browser can send `../../etc/passwd` as an original name; it is only
 * ever displayed here, but there is no reason to store it verbatim.
 */
function safeName(original) {
  const base = String(original || 'file').split(/[\\/]/).pop();
  return base.replace(/[^\w.\- ]+/g, '_').slice(0, 200) || 'file';
}

const router = Router();

router.post(
  '/',
  protect,
  upload.array('files', MAX_FILES),
  asyncHandler(async (req, res) => {
    const files = req.files ?? [];
    if (!files.length) throw ApiError.badRequest('No files were uploaded');

    const docs = await Upload.insertMany(
      files.map((f) => ({
        filename: safeName(f.originalname),
        contentType: f.mimetype,
        size: f.size,
        kind: DOCUMENT_TYPES.has(f.mimetype) ? 'document' : 'image',
        data: f.buffer,
      })),
    );

    res.status(201).json(
      docs.map((d) => ({
        _id: d._id,
        url: d.publicPath(),
        filename: d.filename,
        contentType: d.contentType,
        size: d.size,
        kind: d.kind,
      })),
    );
  }),
);

router.get(
  '/',
  protect,
  asyncHandler(async (_req, res) => {
    // `data` is select:false, so this is metadata only — see upload.model.js.
    const docs = await Upload.find().sort({ createdAt: -1 }).limit(200);
    res.json(
      docs.map((d) => ({
        _id: d._id,
        url: d.publicPath(),
        filename: d.filename,
        contentType: d.contentType,
        size: d.size,
        kind: d.kind,
        createdAt: d.createdAt,
      })),
    );
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!OBJECT_ID.test(id)) throw ApiError.notFound('File not found');

    const doc = await Upload.findById(id).select('+data');
    if (!doc) throw ApiError.notFound('File not found');

    // The id is unique per upload and the bytes behind it never change, so the
    // response is safe to cache forever. Replacing an image mints a new id.
    res.set({
      'Content-Type': doc.contentType,
      'Content-Length': doc.size,
      'Cache-Control': 'public, max-age=31536000, immutable',
      ETag: `"${doc._id}"`,
      // Inline, and never sniffed into something executable.
      'Content-Disposition': `inline; filename="${doc.filename}"`,
      'X-Content-Type-Options': 'nosniff',
    });

    if (req.headers['if-none-match'] === `"${doc._id}"`) {
      res.status(304).end();
      return;
    }

    res.send(doc.data);
  }),
);

router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const doc = await Upload.findByIdAndDelete(req.params.id);
    if (!doc) throw ApiError.notFound('File not found');
    res.json({ ok: true });
  }),
);

export default router;
