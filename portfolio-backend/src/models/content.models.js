import mongoose from 'mongoose';

/**
 * The remaining content collections. They are small and structurally similar,
 * so they live together rather than in eight near-identical files.
 */

const opts = { timestamps: true };

/* -------------------------------------------------------------------------- */
/* List collections                                                           */
/* -------------------------------------------------------------------------- */

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    /** Frontend, Backend, Database, Tools… — drives the grouping on the site. */
    category: { type: String, required: true, trim: true, index: true },
    /** Emoji rendered in the skill chip. */
    icon: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  opts,
);

const experienceSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    startDate: { type: String, required: true },
    /** Empty or null means "Present". */
    endDate: { type: String, default: null },
    description: { type: String, default: '' },
    /** Bullet points shown under the description. */
    highlights: { type: [String], default: [] },
    location: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  opts,
);

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    startDate: { type: String, required: true },
    endDate: { type: String, default: null },
    /** Free text so a CGPA and a GPA can both be stated in their own scale. */
    grade: { type: String, default: '' },
    location: { type: String, default: '' },
    description: { type: String, default: '' },
    /** Coursework, thesis, awards — bullet points under the description. */
    highlights: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
  },
  opts,
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true },
    credentialUrl: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  opts,
);

const socialSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    /** Resolved by components/shared/social-icon.tsx on the frontend. */
    icon: { type: String, required: true, trim: true },
    order: { type: Number, default: 0, index: true },
  },
  opts,
);

/* -------------------------------------------------------------------------- */
/* Singletons — exactly one document each, edited in place                    */
/* -------------------------------------------------------------------------- */

const aboutSchema = new mongoose.Schema(
  {
    headline: { type: String, default: '' },
    bio: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    longBio: { type: [String], default: [] },
    image: { type: String, default: '' },
    location: { type: String, default: '' },
    availability: { type: String, default: '' },
    /** "Bengali (Native)", "English (Professional)" — shown with education. */
    languages: { type: [String], default: [] },
    /** Small counters shown under the hero. */
    stats: {
      type: [
        {
          _id: false,
          label: { type: String, default: '' },
          value: { type: String, default: '' },
        },
      ],
      default: [],
    },
  },
  opts,
);

const resumeSchema = new mongoose.Schema(
  {
    fileUrl: { type: String, default: '' },
    version: { type: Number, default: 1 },
    updatedLabel: { type: String, default: '' },
  },
  opts,
);

/* -------------------------------------------------------------------------- */
/* Contact messages                                                           */
/* -------------------------------------------------------------------------- */

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    read: { type: Boolean, default: false },
  },
  opts,
);

export const Skill = mongoose.model('Skill', skillSchema);
export const Experience = mongoose.model('Experience', experienceSchema);
export const Education = mongoose.model('Education', educationSchema);
export const Certification = mongoose.model('Certification', certificationSchema);
export const Social = mongoose.model('Social', socialSchema);
export const About = mongoose.model('About', aboutSchema);
export const Resume = mongoose.model('Resume', resumeSchema);
export const Message = mongoose.model('Message', messageSchema);
