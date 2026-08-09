import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    /** Card summary; also used as the meta description on the detail page. */
    description: { type: String, required: true, trim: true },
    /** Long-form markdown case study. */
    content: { type: String, default: '' },
    techStack: { type: [String], default: [] },
    /**
     * Uploaded image paths — `/api/uploads/<id>`, see upload.model.js. The
     * first one is the card image and the OG image.
     */
    images: { type: [String], default: [] },
    githubUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    /** One-line outcome, shown in the card's "Key Impact" block. */
    impact: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    category: { type: String, default: '' },
    status: { type: String, default: '' },
    year: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

/** Derive a slug from the title when one is not supplied. */
projectSchema.pre('validate', function ensureSlug(next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

export const Project = mongoose.model('Project', projectSchema);
