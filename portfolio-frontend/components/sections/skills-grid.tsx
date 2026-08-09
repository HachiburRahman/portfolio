import type { Skill } from '@/types';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { RevealGroup, RevealItem } from '@/components/shared/reveal';

/**
 * Skills, grouped by category.
 *
 * A label on the left, the tools on the right, one row per category. No levels
 * and no meters: "React 90%" is a number nobody can check and an argument the
 * page cannot win, and forty-odd of them turned a list into a wall.
 */
export function SkillsGrid({ skills }: { skills: Skill[] }) {
  if (!skills.length) return null;

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    (acc[skill.category || 'Other'] ??= []).push(skill);
    return acc;
  }, {});

  // Keep a stable reading order regardless of how the API returned them.
  const ORDER = ['Languages', 'Frontend', 'Backend', 'Database', 'Tools', 'Practices', 'Other'];
  const rank = (name: string) => (ORDER.indexOf(name) === -1 ? 99 : ORDER.indexOf(name));
  const entries = Object.entries(grouped).sort(([a], [b]) => rank(a) - rank(b));

  return (
    <Section id="skills" tone="elevated">
      <SectionHeading
        icon="⚡"
        eyebrow="What I Work With"
        title="Skills & Technologies"
        intro="The stack I reach for by default, grouped by where it sits in the system."
      />

      <RevealGroup className="mx-auto mt-12 max-w-4xl divide-y divide-border">
        {entries.map(([category, items]) => (
          <RevealItem
            key={category}
            className="grid gap-x-8 gap-y-3 py-6 first:pt-0 last:pb-0 sm:grid-cols-[8rem_1fr]"
          >
            <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-signal sm:pt-2">
              {category}
            </h3>

            <ul className="flex flex-wrap gap-2">
              {items.map((skill) => (
                <li
                  key={skill._id}
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.06]
                             bg-surface px-3.5 py-1.5 text-[0.8125rem] font-medium text-slate-300
                             transition-colors hover:border-signal/25 hover:text-signal"
                >
                  {skill.icon && (
                    <span aria-hidden className="text-[0.875rem] leading-none">
                      {skill.icon}
                    </span>
                  )}
                  {skill.name}
                </li>
              ))}
            </ul>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
