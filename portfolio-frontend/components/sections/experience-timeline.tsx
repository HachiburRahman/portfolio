import { Briefcase, Check, GraduationCap } from 'lucide-react';
import type { Education, Experience } from '@/types';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { RevealGroup, RevealItem } from '@/components/shared/reveal';
import { formatDateRange } from '@/lib/utils';

/**
 * Experience and education.
 *
 * A single rail runs down the left with a node per entry, so the sequence reads
 * as one continuous timeline rather than two lists that happen to be stacked.
 */
export function ExperienceTimeline({
  experience,
  education,
}: {
  experience: Experience[];
  education: Education[];
}) {
  if (!experience.length && !education.length) return null;

  return (
    <Section id="experience">
      <SectionHeading
        icon="💼"
        eyebrow="The Path So Far"
        title="Experience & Education"
        intro="Roles, study, and the work that happened alongside both."
      />

      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {experience.length > 0 && (
          <div className="lg:col-span-7">
            <TrackHeading icon={<Briefcase className="size-4" />}>Experience</TrackHeading>

            <RevealGroup as="ul" className="mt-6 space-y-4">
              {experience.map((item) => (
                <RevealItem as="li" key={item._id}>
                  <TimelineEntry
                    date={formatDateRange(item.startDate, item.endDate)}
                    title={item.role}
                    subtitle={item.company}
                    meta={item.location}
                  >
                    {item.description && (
                      <p className="mt-3 text-[0.875rem] leading-relaxed text-slate-400">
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
                            <span className="text-[0.8125rem] leading-relaxed text-slate-400">
                              {h}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </TimelineEntry>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        )}

        {education.length > 0 && (
          <div className="lg:col-span-5">
            <TrackHeading icon={<GraduationCap className="size-4" />}>Education</TrackHeading>

            <RevealGroup as="ul" className="mt-6 space-y-4">
              {education.map((item) => (
                <RevealItem as="li" key={item._id}>
                  <TimelineEntry
                    date={formatDateRange(item.startDate, item.endDate)}
                    title={item.degree}
                    subtitle={item.institution}
                    meta={item.grade}
                  />
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        )}
      </div>
    </Section>
  );
}

function TrackHeading({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden className="grid size-9 place-items-center rounded-xl bg-signal/10 text-signal">
        {icon}
      </span>
      <h3 className="text-lg font-bold sm:text-xl">{children}</h3>
      <span aria-hidden className="h-px flex-1 bg-border" />
    </div>
  );
}

function TimelineEntry({
  date,
  title,
  subtitle,
  meta,
  children,
}: {
  date: string;
  title: string;
  subtitle: string;
  meta?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <div className="surface surface-hover relative p-5 pl-8 sm:p-6 sm:pl-10">
      {/* The rail and its node. Decorative — the date carries the sequence. */}
      <span aria-hidden className="absolute inset-y-6 left-4 w-px bg-border sm:left-5" />
      <span
        aria-hidden
        className="absolute left-4 top-6 size-2.5 -translate-x-1/2 rounded-full bg-signal
                   ring-4 ring-signal/15 sm:left-5"
      />

      <time className="font-mono text-label uppercase text-muted-foreground">{date}</time>
      <h4 className="mt-2 text-base font-bold leading-snug sm:text-lg">{title}</h4>
      <p className="mt-1 text-sm font-semibold text-signal">{subtitle}</p>
      {meta && (
        <p className="mt-1 font-mono text-label uppercase text-muted-foreground">{meta}</p>
      )}
      {children}
    </div>
  );
}
