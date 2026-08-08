/**
 * Single source of truth for identity, contact details, and the secret admin
 * segment. Everything that appears in more than one place lives here.
 */

export const siteConfig = {
  name: 'Md. Hachibur Rahman',
  /** Used where space is tight — the navbar mark, the OG image. */
  shortName: 'Hachibur Rahman',
  initials: 'HR',
  role: 'Full-Stack Developer',
  tagline: 'I build full-stack web products — from the data model to the last pixel.',
  email: 'hachiburrahman533@gmail.com',
  /** Local format, shown to humans. */
  phone: '01650100716',
  /** E.164, used for the wa.me link. */
  whatsapp: '8801650100716',
  linkedin: 'https://linkedin.com/in/hachiburrahman-dev',
  github: 'https://github.com/hachiburrahman',
  location: 'Dhaka, Bangladesh',
  /** Set NEXT_PUBLIC_SITE_URL in Vercel; this is the local fallback. */
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  description:
    'Full-stack developer working across React, Next.js, Node.js and MongoDB. Selected projects, experience, and a way to get in touch.',
  ogImage: '/og.png',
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
