import { Briefcase, Check } from 'lucide-react';
import type { Experience } from '@/types';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { RevealGroup, RevealItem } from '@/components/shared/reveal';
import { formatDateRange } from '@/lib/utils';

/**
 * Work history.
 *
 * A rail runs down the left of each entry with a node at the date, so the roles
 * read as one continuous sequence. Education used to share this band; it now
 * has its own section, which stopped a degree and a job competing for the same
 * column width.
 */
export function ExperienceTimeline({ experience }: { experience: Experience[] }) {
  if (!experience.length) return null;

  return (
    <Section id="experience" tone="elevated">
      <SectionHeading
        icon="💼"
        eyebrow="The Path So Far"
        title="Experience"
        intro="The roles I have held, and the work that happened alongside them."
      />

      <div className="mx-auto mt-14 max-w-3xl">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-xl bg-signal/10 text-signal"
          >
            <Briefcase className="size-4" />
          </span>
          <h3 className="text-lg font-bold sm:text-xl">Work</h3>
          <span aria-hidden className="h-px flex-1 bg-border" />
        </div>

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
                        <span className="text-[0.8125rem] leading-relaxed text-slate-400">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </TimelineEntry>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </Section>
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
      {meta && <p className="mt-1 font-mono text-label uppercase text-muted-foreground">{meta}</p>}
      {children}
    </div>
  );
}
