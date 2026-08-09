import mongoose from 'mongoose';

/**
 * Uploaded binary — project images, the About portrait, the CV.
 *
 * The bytes live in Atlas rather than on disk because Render's filesystem is
 * ephemeral: anything written to it is gone on the next deploy. Storing them
 * beside the content that references them means one datastore, one backup, and
 * no second account to configure.
 *
 * `data` is `select: false` so the admin's "list uploads" call returns
 * metadata only. Forgetting that would stream every byte of every file just to
 * render a filename.
 */
const uploadSchema = new mongoose.Schema(
  {
    /** Original name, sanitised. Shown in the dashboard, used for downloads. */
    filename: { type: String, required: true, trim: true, maxlength: 200 },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    /** 'image' or 'document' — drives which fields will accept it. */
    kind: { type: String, required: true, enum: ['image', 'document'], index: true },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true },
);

uploadSchema.index({ createdAt: -1 });

/**
 * The path stored on Project.images / About.image / Resume.fileUrl.
 *
 * Relative on purpose. An absolute URL would bake the API host into every
 * document, so moving the backend off Render would mean rewriting the database
 * instead of changing one environment variable. The frontend prefixes it in
 * `mediaUrl()`.
 */
uploadSchema.methods.publicPath = function publicPath() {
  return `/api/uploads/${this._id}`;
};

export const Upload = mongoose.model('Upload', uploadSchema);
