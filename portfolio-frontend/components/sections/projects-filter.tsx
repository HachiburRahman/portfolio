'use client';

import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Project } from '@/types';
import { ProjectCard } from './project-card';
import { cn } from '@/lib/utils';

/**
 * Filterable project grid — Section 04 (`/projects`, filterable by tech/tag).
 *
 * Filtering happens on the client over an already-fetched list, so the page
 * itself stays statically generated and there is no request per keystroke.
 */
export function ProjectsFilter({ projects }: { projects: Project[] }) {
  const [active, setActive] = React.useState<string>('All');
  const reduce = useReducedMotion();

  // Every tech that appears in at least one project, most common first.
  const tags = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const t of p.techStack) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    return [
      'All',
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([tag]) => tag),
    ];
  }, [projects]);

  const filtered = React.useMemo(
    () => (active === 'All' ? projects : projects.filter((p) => p.techStack.includes(active))),
    [projects, active],
  );

  return (
    <>
      <div className="surface p-4 sm:p-5">
        <div
          role="group"
          aria-label="Filter projects by technology"
          className="flex flex-wrap items-center gap-2"
        >
          {tags.map((tag) => {
            const isActive = tag === active;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActive(tag)}
                aria-pressed={isActive}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition-colors',
                  isActive
                    ? 'border-signal/40 bg-signal/15 text-signal'
                    : 'border-white/[0.06] bg-white/[0.02] text-muted-foreground hover:border-white/15 hover:text-foreground',
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="mt-5 font-mono text-label uppercase text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
        {active !== 'All' && ` using ${active}`}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((project, i) => (
            <motion.div
              key={project._id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              <ProjectCard project={project} index={i} className="h-full" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          Nothing built with {active} yet.
        </p>
      )}
    </>
  );
}
