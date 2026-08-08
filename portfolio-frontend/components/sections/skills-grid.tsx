import type { Skill } from '@/types';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { RevealGroup, RevealItem } from '@/components/shared/reveal';

/**
 * Skills, grouped by category.
 *
 * Each category gets a labelled band and a grid of chips. Proficiency is drawn
 * as a hairline meter under the name and the number is never printed — "React
 * 90%" invites an argument the page cannot win.
 */
export function SkillsGrid({ skills }: { skills: Skill[] }) {
  if (!skills.length) return null;

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    (acc[skill.category || 'Other'] ??= []).push(skill);
    return acc;
  }, {});

  // Keep a stable reading order regardless of how the API returned them.
  const ORDER = ['Languages', 'Frontend', 'Backend', 'Database', 'Tools', 'Other'];
  const rank = (name: string) => (ORDER.indexOf(name) === -1 ? 99 : ORDER.indexOf(name));
  const entries = Object.entries(grouped).sort(([a], [b]) => rank(a) - rank(b));

  return (
    <Section id="skills" tone="elevated">
      <SectionHeading
        icon="⚡"
        eyebrow="What I Work With"
        title="Skills & Technologies"
        intro="The stack I reach for by default, grouped by where it sits in the system — from the language up through the interface, the API, and the tools around them."
      />

      <div className="mt-14 space-y-11">
        {entries.map(([category, items]) => (
          <div key={category}>
            <div className="mb-5 flex items-center gap-4">
              <h3 className="text-lg font-bold sm:text-xl">{category}</h3>
              <span className="chip-muted">{items.length}</span>
              <span aria-hidden className="h-px flex-1 bg-border" />
            </div>

            <RevealGroup
              as="ul"
              stagger={0.04}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            >
              {items.map((skill) => (
                <RevealItem as="li" key={skill._id}>
                  <div className="surface surface-hover group h-full p-3.5 sm:p-4">
                    <div className="flex items-center gap-3">
                      {skill.icon && (
                        <span
                          aria-hidden
                          className="grid size-9 shrink-0 place-items-center rounded-lg
                                     border border-white/[0.06] bg-white/[0.03] text-base"
                        >
                          {skill.icon}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-300 transition-colors group-hover:text-foreground sm:text-sm">
                        {skill.name}
                      </span>
                    </div>

                    <div
                      className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]"
                      role="img"
                      aria-label={`${skill.name}: ${skill.proficiency} out of 100`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-signal/50 to-signal"
                        style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
                      />
                    </div>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        ))}
      </div>
    </Section>
  );
}
