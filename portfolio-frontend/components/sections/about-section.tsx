import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Clock, MapPin } from 'lucide-react';
import type { About } from '@/types';
import { mediaUrl } from '@/lib/api';
import { siteConfig } from '@/lib/site';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { Reveal, RevealGroup, RevealItem } from '@/components/shared/reveal';

/** Condensed about block for the home page. The full version lives at /about. */
export function AboutSection({ about }: { about: About }) {
  const story = (about.longBio ?? []).slice(0, 2);

  return (
    <Section id="about" tone="elevated">
      <SectionHeading
        icon="👤"
        eyebrow="Who I Am"
        title="About Me"
        intro="The developer behind the code — where I study, what I build, and the parts of the job I actually enjoy."
      />

      <div className="mt-14 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* ---- Portrait ----------------------------------------------------- */}
        <Reveal y={22} className="lg:col-span-5">
          <figure className="relative">
            {/* Offset frame — one flat accent panel behind the photo, which is
                what keeps a single portrait from floating on a dark page. */}
            <div
              aria-hidden
              className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border border-signal/20 bg-signal/[0.06]"
            />
            <div className="surface relative overflow-hidden p-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-elevated">
                <Image
                  src={mediaUrl(about.image) || '/hachibur.jpg'}
                  alt={`${siteConfig.name}, ${siteConfig.role}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-[center_22%]"
                />
                {/* Bottom fade so the caption sits on the image without a bar. */}
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                  <span className="text-sm font-bold text-white">{siteConfig.name}</span>
                  <span className="font-mono text-label uppercase text-signal">
                    {siteConfig.initials}
                  </span>
                </figcaption>
              </div>
            </div>
          </figure>
        </Reveal>

        {/* ---- Story + facts ------------------------------------------------ */}
        <div className="lg:col-span-7">
          <Reveal>
            <div className="surface p-6 sm:p-8">
              <h3 className="text-xl font-bold sm:text-2xl">My Story</h3>
              <div className="prose-dark mt-4">
                {story.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Fact icon={<MapPin className="size-4" />} label="Location">
                  {about.location || siteConfig.location}
                </Fact>
                <Fact icon={<Clock className="size-4" />} label="Response time">
                  Within 24 hours
                </Fact>
              </div>
            </div>
          </Reveal>

          {about.highlights.length > 0 && (
            <>
              <Reveal delay={0.08}>
                <p className="mb-4 mt-8 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  What I work with
                </p>
              </Reveal>
              <RevealGroup as="ul" className="grid gap-3 sm:grid-cols-2" stagger={0.05}>
                {about.highlights.map((h) => (
                  <RevealItem as="li" key={h}>
                    <div className="surface flex h-full items-start gap-3 p-4">
                      <span
                        aria-hidden
                        className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-signal/15"
                      >
                        <Check className="size-3 text-signal" />
                      </span>
                      <span className="text-[0.8125rem] leading-relaxed text-slate-400">{h}</span>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </>
          )}

          <Reveal delay={0.12}>
            <Link
              href="/about"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-bold text-signal"
            >
              Read the full story
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

/** One labelled fact tile — location, response time, and friends. */
function Fact({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-signal/10 text-signal">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[0.625rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-[0.8125rem] font-semibold">{children}</span>
      </span>
    </div>
  );
}
