import Link from 'next/link';
import { ArrowRight, Download, Sparkles } from 'lucide-react';
import type { About, Resume, SocialLink } from '@/types';
import { siteConfig } from '@/lib/site';
import { Reveal } from '@/components/shared/reveal';
import { SocialIcon } from '@/components/shared/social-icon';
import { DevIllustration } from '@/components/shared/dev-illustration';

/**
 * Hero.
 *
 * Type on the left, illustration on the right, tech stack and counters
 * underneath. Stacks to a single column below `lg`, where the illustration goes
 * first so the page does not open on a wall of text.
 */
export function Hero({
  about,
  resume,
  socials,
  techStack,
}: {
  about: About;
  resume: Resume | null;
  socials: SocialLink[];
  /** Headline technologies, pulled from the skills collection. */
  techStack: string[];
}) {
  // Split the name so the surname can carry the gradient on its own line.
  const parts = siteConfig.name.trim().split(/\s+/);
  const surname = parts.length > 1 ? parts[parts.length - 1] : '';
  const givenNames = parts.slice(0, -1).join(' ') || parts[0];
  const stats = about.stats ?? [];

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-20 md:pt-16">
      <div aria-hidden className="absolute inset-0">
        <div className="glow -top-40 left-1/2 size-[34rem] -translate-x-1/2 bg-signal/[0.09]" />
        <div className="glow -left-24 top-40 size-[26rem] bg-indigo-500/[0.07]" />
      </div>

      <div className="container relative">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
          {/* ---- Illustration (first on mobile, second on desktop) -------- */}
          <Reveal delay={0.1} y={22} className="order-1 lg:order-2">
            <DevIllustration className="mx-auto max-w-[34rem] lg:max-w-none" />
          </Reveal>

          {/* ---- Type ----------------------------------------------------- */}
          <div className="order-2 lg:order-1">
            {about.availability && (
              <Reveal>
                <p className="eyebrow-badge">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-signal" />
                    <span className="relative inline-flex size-2 rounded-full bg-signal" />
                  </span>
                  {about.availability}
                </p>
              </Reveal>
            )}

            <Reveal delay={0.06}>
              <h1 className="mt-6 text-display font-extrabold">
                <span className="block text-muted-foreground">Hi, I&apos;m {givenNames}</span>
                {surname && <span className="heading-gradient block pb-1">{surname}</span>}
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-3 flex items-center gap-2.5 text-lg font-bold text-signal sm:text-xl">
                <Sparkles className="size-5" aria-hidden />
                {about.headline || siteConfig.role}
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="mt-6 max-w-measure text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-base">
                {about.bio}
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-signal px-7
                             text-sm font-bold text-primary-foreground transition-all
                             hover:shadow-[0_0_28px_rgba(34,211,238,0.4)]"
                >
                  Let&apos;s Talk
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>

                {resume?.fileUrl && (
                  <a
                    href={resume.fileUrl}
                    download
                    className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/10
                               bg-surface px-7 text-sm font-bold transition-colors
                               hover:border-signal/40 hover:text-signal"
                  >
                    <Download className="size-4" />
                    Download My CV
                  </a>
                )}
              </div>
            </Reveal>

            {socials.length > 0 && (
              <Reveal delay={0.26}>
                <div className="mt-10 flex items-center gap-4">
                  <span className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    Connect
                  </span>
                  <span aria-hidden className="h-px w-8 bg-border" />
                  <ul className="flex items-center gap-2">
                    {socials.map((s) => (
                      <li key={s._id}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.platform}
                          className="inline-flex size-11 items-center justify-center rounded-xl border
                                     border-white/[0.06] bg-surface text-muted-foreground transition-all
                                     hover:border-signal/30 hover:text-signal"
                        >
                          <SocialIcon name={s.icon} className="size-[1.1rem]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}
          </div>
        </div>

        {/* ---- Tech stack --------------------------------------------------- */}
        {techStack.length > 0 && (
          <Reveal delay={0.1} className="mt-16">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="mr-1 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Tech Stack
              </span>
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/[0.06] bg-surface px-4 py-2
                             text-[0.8125rem] font-semibold text-slate-300 shadow-soft
                             transition-colors hover:border-signal/25 hover:text-signal"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Reveal>
        )}

        {/* ---- Counters ----------------------------------------------------- */}
        {stats.length > 0 && (
          <Reveal delay={0.16} className="mt-12">
            <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {stats.map((s) => (
                // `dt` has to precede `dd` in the markup, so the visual order is
                // flipped with flex-col-reverse rather than by reordering it.
                <div
                  key={s.label}
                  className="surface surface-hover flex flex-col-reverse px-4 py-6 text-center sm:px-6"
                >
                  <dt className="mt-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {s.label}
                  </dt>
                  <dd className="text-2xl font-extrabold text-signal sm:text-3xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </div>
    </section>
  );
}
