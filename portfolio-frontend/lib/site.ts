/**
 * Single source of truth for identity, contact details, and the secret admin
 * segment. Everything that appears in more than one place lives here.
 */

export const siteConfig = {
  name: 'Md. Hachibur Rahman',
  /** Used where space is tight — the navbar mark, the OG image. */
  shortName: 'Hachibur Rahman',
  initials: 'HR',
  role: 'Frontend & Full-Stack Developer',
  tagline: 'I build full-stack web products — from the data model to the last pixel.',
  email: 'hachiburrahman533@gmail.com',
  /** Local format, shown to humans. */
  phone: '01650100716',
  /** E.164, used for the wa.me link. */
  whatsapp: '8801650100716',
  linkedin: 'https://linkedin.com/in/hachiburrahman-dev',
  github: 'https://github.com/HachiburRahman',
  location: 'Dhaka, Bangladesh',
  /** Set NEXT_PUBLIC_SITE_URL in Vercel; this is the local fallback. */
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  description:
    'Full-stack developer working across React, Next.js, Node.js and MongoDB. Selected projects, experience, and a way to get in touch.',
  ogImage: '/og.png',
} as const;

/**
 * The "what's next" tile at the end of the home page project grid.
 *
 * Deliberately not in the database. It has no case study, no repository, and no
 * live site — it is a statement of intent, not a project record, so giving it a
 * row in `projects` would mean a document that every other part of the app has
 * to special-case. Edit the copy here; there is nothing to seed or migrate.
 *
 * Set `show: false` to drop it from the grid.
 */
export const nextProject = {
  show: true,
  eyebrow: 'In progress',
  title: 'Next project',
  description:
    'Something new is being built right now. It goes up here once it works end to end — with the case study, the repository, and a live link, same as everything else on this page.',
  /**
   * Fixed artwork for the card. A path under `/public` — drop a file in there
   * and point this at it, e.g. '/next-project.png'. Left empty, the card falls
   * back to the drawn hero illustration, which needs no asset and already
   * matches the palette.
   */
  image: '',
  /** Small line where the real cards put their links. */
  note: 'No link yet — it ships when it is finished.',
} as const;

/**
 * Section 04 — the hidden admin route.
 *
 * This segment appears in no navigation, no sitemap, and is disallowed in
 * robots.txt. Change it to anything you like; it is referenced everywhere
 * through this constant, so one edit moves the whole admin area.
 *
 * Obscurity is convenience, not security — every write endpoint still verifies
 * the JWT independently (Sections 10–11).
 */
export const ADMIN_SEGMENT = 'hr-admin';

export const ADMIN_PATH = `/${ADMIN_SEGMENT}`;
export const ADMIN_DASHBOARD_PATH = `${ADMIN_PATH}/dashboard`;

export const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/contact', label: 'Contact' },
] as const;
