import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getSocialLinks, safe } from '@/lib/api';
import { navLinks, siteConfig } from '@/lib/site';
import { SocialIcon } from './social-icon';

/**
 * Site footer. Deliberately contains no admin link — the dashboard is reachable
 * only by typing its URL.
 */
export async function Footer() {
  const socials = await safe(getSocialLinks, []);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-elevated">
      <div aria-hidden className="absolute inset-0">
        <div className="glow -bottom-40 left-1/2 size-[30rem] -translate-x-1/2 bg-signal/[0.05]" />
      </div>

      <div className="container relative py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border border-signal/25 bg-signal/10 font-mono text-sm font-bold text-signal">
                {siteConfig.initials}
              </span>
              <span className="text-base font-bold">{siteConfig.name}</span>
            </Link>

            <p className="mt-5 max-w-sm text-[0.875rem] leading-relaxed text-muted-foreground">
              {siteConfig.tagline}
            </p>

            <a
              href={`mailto:${siteConfig.email}`}
              className="mt-5 inline-block text-sm font-semibold text-signal transition-opacity hover:opacity-80"
            >
              {siteConfig.email}
            </a>
            <p className="mt-1 text-sm text-muted-foreground">{siteConfig.location}</p>
          </div>

          <nav className="md:col-span-3" aria-label="Footer">
            <p className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Pages
            </p>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-semibold text-muted-foreground transition-colors hover:text-signal"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {socials.length > 0 && (
            <div className="md:col-span-4">
              <p className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Elsewhere
              </p>
              <ul className="mt-4 space-y-2.5">
                {socials.map((s) => (
                  <li key={s._id}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-signal"
                    >
                      <SocialIcon name={s.icon} className="size-4" />
                      {s.platform}
                      <ArrowUpRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-70" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-3 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-label uppercase text-muted-foreground">
            © {year} {siteConfig.name}
          </p>
          <p className="font-mono text-label uppercase text-muted-foreground">
            Next.js · Tailwind · Express · MongoDB
          </p>
        </div>
      </div>
    </footer>
  );
}
