import { Award, Check, GraduationCap, Languages, MapPin } from 'lucide-react';
import type { Education } from '@/types';
import { formatYearRange } from '@/lib/utils';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { Reveal, RevealGroup, RevealItem } from '@/components/shared/reveal';

/**
 * Educational background.
 *
 * Education used to sit in a narrow column beside the work history, which put a
 * four-year degree and a one-line club membership at the same weight. It gets
 * its own band instead: one continuous rail, newest first, with the result of
 * each qualification called out on the right where a recruiter scans for it.
 */
export function EducationSection({
  education,
  languages = [],
}: {
  education: Education[];
  /** From the About singleton — the CV lists languages directly under study. */
  languages?: string[];
}) {
  if (!education.length) return null;

  return (
    <Section id="education">
      <SectionHeading
        icon="🎓"
        eyebrow="Academic Record"
        title="Educational Background"
        intro="Where the fundamentals came from — the degree in progress, and the school results behind it."
      />

      <div className="relative mx-auto mt-14 max-w-3xl">
        {/* One rail for the whole list, so the entries read as a sequence rather
            than as unrelated cards. Decorative — the dates carry the order. */}
        <span
          aria-hidden
          className="absolute inset-y-4 left-3 w-px bg-gradient-to-b from-signal/40 via-border to-transparent"
        />

        <RevealGroup as="ol" className="space-y-5">
          {education.map((item) => (
            <RevealItem as="li" key={item._id} className="relative pl-10 sm:pl-14">
              <span
                aria-hidden
                className="absolute left-3 top-7 grid size-6 -translate-x-1/2 place-items-center
                           rounded-full border border-signal/25 bg-elevated text-signal"
              >
                <GraduationCap className="size-3" />
              </span>

              <article className="surface surface-hover p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
                  <div className="min-w-0 flex-1 basis-56">
                    <div className="flex flex-wrap items-center gap-2">
                      <time className="font-mono text-label uppercase text-muted-foreground">
                        {formatYearRange(item.startDate, item.endDate)}
                      </time>
                      {!item.endDate && <span className="chip">Ongoing</span>}
                    </div>

                    <h3 className="mt-2 text-base font-bold leading-snug sm:text-lg">
                      {item.degree}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-signal">{item.institution}</p>

                    {item.location && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                        <MapPin aria-hidden className="size-3.5 shrink-0" />
                        {item.location}
                      </p>
                    )}
                  </div>

                  {item.grade && <GradeBadge grade={item.grade} />}
                </div>

                {item.description && (
                  <p className="mt-4 text-[0.875rem] leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                )}

                {item.highlights && item.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <span
                          aria-hidden
                          className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-signal/15"
                        >
                          <Check className="size-2.5 text-signal" />
                        </span>
                        <span className="text-[0.8125rem] leading-relaxed text-slate-400">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </RevealItem>
          ))}
        </RevealGroup>

        {languages.length > 0 && (
          <Reveal delay={0.1}>
            <div className="surface mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 p-5">
              <span className="flex items-center gap-2.5 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-lg bg-signal/10 text-signal"
                >
                  <Languages className="size-4" />
                </span>
                Languages
              </span>
              <ul className="flex flex-wrap gap-2">
                {languages.map((lang) => (
                  <li key={lang} className="chip-muted">
                    {lang}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </div>
    </Section>
  );
}

/**
 * The result, called out beside the qualification.
 *
 * A CGPA out of 4 and a GPA out of 5 are not comparable, so the scale stays
 * attached to the number and the scheme becomes the label above it.
 */
function GradeBadge({ grade }: { grade: string }) {
  const match = grade.trim().match(/^(CGPA|GPA|Grade|Result|Class)\s*[:–—-]?\s*(.+)$/i);
  const label = match ? match[1].toUpperCase() : 'Result';
  const value = match ? match[2] : grade;

  return (
    <div className="flex shrink-0 items-center gap-3 rounded-xl border border-signal/20 bg-signal/[0.06] px-4 py-3">
      <Award aria-hidden className="size-4 shrink-0 text-signal" />
      <span>
        <span className="block text-[0.625rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-signal">
          {value}
        </span>
      </span>
    </div>
  );
}
