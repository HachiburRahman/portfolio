import type { About, Resume } from '@/types';
import { siteConfig } from './site';

/**
 * What a page renders when the API cannot be reached.
 *
 * Deliberately empty rather than a copy of the seed content: real content lives
 * in MongoDB Atlas, and a page quietly serving stale hard-coded copy during an
 * outage is harder to notice — and worse — than a page with a section missing.
 *
 * The About and Resume singletons get a skeleton instead of `null` only so the
 * layout still has something to lay out.
 */

export const emptyAbout: About = {
  _id: '',
  headline: siteConfig.role,
  bio: siteConfig.tagline,
  highlights: [],
  longBio: [],
  image: '/hachibur.jpg',
  location: siteConfig.location,
  availability: '',
  languages: [],
  stats: [],
};

export const emptyResume: Resume = {
  _id: '',
  fileUrl: '',
  version: 0,
  updatedLabel: '',
};
