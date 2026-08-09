/**
 * Shared content models.
 *
 * These mirror the Mongoose schemas in portfolio-backend exactly, so the same
 * objects flow from MongoDB Atlas → Express → this app with no reshaping.
 * Changing a field here means changing it in `src/models/` too.
 */

/** Fields every persisted document carries (Mongoose `timestamps: true`). */
export interface BaseDoc {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Project extends BaseDoc {
  title: string;
  slug: string;
  /** Short summary shown on cards and used as the meta description. */
  description: string;
  /** Long-form case study, markdown-ish. Rendered on /projects/[slug]. */
  content?: string;
  techStack: string[];
  /** Uploaded image paths. The first is the cover and the OG image. */
  images: string[];
  githubUrl?: string;
  liveUrl?: string;
  /** One-line outcome, shown in the card's "Key Impact" block. */
  impact?: string;
  featured: boolean;
  order: number;
  /** Optional grouping shown as the card's eyebrow, e.g. "Full-Stack". */
  category?: string;
  /** Free-text status, e.g. "Shipped", "In progress". */
  status?: string;
  /** Year or range shown in the project index, e.g. "2025". */
  year?: string;
}

export interface Skill extends BaseDoc {
  name: string;
  /** Frontend, Backend, Database, Tools… */
  category: string;
  /** Emoji rendered in the skill chip. */
  icon?: string;
  order: number;
}

export interface Experience extends BaseDoc {
  role: string;
  company: string;
  /** ISO date string. */
  startDate: string;
  /** ISO date string, or null/undefined for "Present". */
  endDate?: string | null;
  description?: string;
  /** Bullet points shown under the description. */
  highlights?: string[];
  location?: string;
  order: number;
}

export interface Education extends BaseDoc {
  degree: string;
  institution: string;
  startDate: string;
  endDate?: string | null;
  /** Free text so a CGPA and a GPA can each state their own scale. */
  grade?: string;
  location?: string;
  description?: string;
  /** Coursework, thesis, awards — bullets under the description. */
  highlights?: string[];
  order: number;
}

export interface Certification extends BaseDoc {
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
  order: number;
}

export interface SocialLink extends BaseDoc {
  /** GitHub, LinkedIn, WhatsApp, Email… */
  platform: string;
  url: string;
  /** lucide-react icon name; resolved by components/shared/social-icon.tsx. */
  icon: string;
  order: number;
}

/** Singleton — one document, edited in place. */
export interface About extends BaseDoc {
  headline: string;
  bio: string;
  highlights: string[];
  image: string;
  /** Extra long-form paragraphs shown only on /about. */
  longBio?: string[];
  location?: string;
  availability?: string;
  /** "Bengali (Native)", "English (Professional)" — shown with education. */
  languages?: string[];
  /** Small counters shown under the hero. */
  stats?: { label: string; value: string }[];
}

/** Singleton — one document, edited in place. */
export interface Resume extends BaseDoc {
  /** Uploaded path of the current CV. */
  fileUrl: string;
  version: number;
  /** Human label shown next to the download button, e.g. "Updated Aug 2026". */
  updatedLabel?: string;
}

/** Written by visitors, read only by the admin. */
export interface Message extends BaseDoc {
  name: string;
  email: string;
  message: string;
  read: boolean;
}

/**
 * A file uploaded through the dashboard. The bytes live in MongoDB Atlas; this
 * is what `POST /api/uploads` returns and what the media picker lists.
 */
export interface UploadedFile {
  _id: string;
  /** Relative path — `/api/uploads/<id>`. Pass through `mediaUrl()` to load. */
  url: string;
  filename: string;
  contentType: string;
  /** Bytes. */
  size: number;
  kind: 'image' | 'document';
  createdAt?: string;
}

/** The single seeded admin (Section 10). */
export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin';
}

/** Every list-type resource the dashboard can manage. */
export type ListResource =
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'social';

/** Maps a resource name to the shape of its documents. */
export interface ResourceMap {
  projects: Project;
  skills: Skill;
  experience: Experience;
  education: Education;
  certifications: Certification;
  social: SocialLink;
}
