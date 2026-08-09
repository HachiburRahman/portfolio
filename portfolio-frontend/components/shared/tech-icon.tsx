import type { IconType } from 'react-icons';
import {
  SiBootstrap,
  SiC,
  SiCplusplus,
  SiCss,
  SiDocker,
  SiExpress,
  SiFigma,
  SiFirebase,
  SiGit,
  SiGithub,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiJsonwebtokens,
  SiLinux,
  SiMongodb,
  SiMongoose,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiOpenjdk,
  SiPostgresql,
  SiPostman,
  SiPrisma,
  SiPython,
  SiReact,
  SiRedux,
  SiSass,
  SiSocketdotio,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVite,
} from 'react-icons/si';

/**
 * Brand mark for a technology name.
 *
 * Skill names come from the database as a human typed them — "Next.js (App
 * Router)", "JavaScript (ES2022+)", "Git & GitHub" — so matching is done on a
 * squashed form of the name rather than an exact string. Anything unrecognised
 * simply renders no icon, which is why adding a new skill in the dashboard can
 * never break the marquee.
 *
 * Marks are rendered in `currentColor`, not brand colours: thirty logos in
 * thirty different palettes would fight the dark/cyan scheme the rest of the
 * site holds to.
 */

/** Lower-cased and stripped of everything but letters and digits. */
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Keys are squashed names. Order matters for the prefix pass below: longer,
 * more specific keys must be tried before short ones, or "js" would claim
 * "jsonwebtoken".
 */
const ICONS: ReadonlyArray<readonly [string, IconType]> = [
  ['javascript', SiJavascript],
  ['typescript', SiTypescript],
  ['nextjs', SiNextdotjs],
  ['nodejs', SiNodedotjs],
  ['expressjs', SiExpress],
  ['express', SiExpress],
  ['reactjs', SiReact],
  ['react', SiReact],
  ['mongodb', SiMongodb],
  ['mongoose', SiMongoose],
  ['mongo', SiMongodb],
  ['gitgithub', SiGithub],
  ['github', SiGithub],
  ['git', SiGit],
  ['tailwindcss', SiTailwindcss],
  ['tailwind', SiTailwindcss],
  ['html5', SiHtml5],
  ['html', SiHtml5],
  ['css3', SiCss],
  ['css', SiCss],
  ['redux', SiRedux],
  ['firebase', SiFirebase],
  ['postgresql', SiPostgresql],
  ['postgres', SiPostgresql],
  ['mysql', SiMysql],
  ['python', SiPython],
  ['docker', SiDocker],
  ['figma', SiFigma],
  ['vercel', SiVercel],
  ['socketio', SiSocketdotio],
  ['jsonwebtoken', SiJsonwebtokens],
  ['jwt', SiJsonwebtokens],
  ['vite', SiVite],
  ['prisma', SiPrisma],
  ['graphql', SiGraphql],
  ['bootstrap', SiBootstrap],
  ['sass', SiSass],
  ['npm', SiNpm],
  ['linux', SiLinux],
  ['postman', SiPostman],
  ['java', SiOpenjdk],
  ['cplusplus', SiCplusplus],
  ['c', SiC],
];

export function resolveTechIcon(name: string): IconType | null {
  const key = squash(name);
  if (!key) return null;

  // Exact first, so "react" never resolves through a longer entry.
  for (const [candidate, Icon] of ICONS) if (candidate === key) return Icon;
  // Then containment, which is what catches "nextjsapprouter" and "gitgithub".
  for (const [candidate, Icon] of ICONS) {
    if (candidate.length > 2 && key.includes(candidate)) return Icon;
  }
  return null;
}

/** The mark itself, or nothing. Decorative — the label carries the meaning. */
export function TechIcon({ name, className }: { name: string; className?: string }) {
  const Icon = resolveTechIcon(name);
  if (!Icon) return null;
  return <Icon aria-hidden className={className} />;
}
