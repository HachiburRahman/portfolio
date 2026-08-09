import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Project } from '@/types';
import { nextProject } from '@/lib/site';
import { Section, SectionHeading } from '@/components/shared/section-heading';
import { RevealGroup, RevealItem } from '@/components/shared/reveal';
import { ProjectCard } from './project-card';
import { NextProjectCard } from './next-project-card';

/** Featured projects on the home page. The full grid lives at /projects. */
export function ProjectsShowcase({ projects }: { projects: Project[] }) {
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const shown = featured.length ? featured : projects.slice(0, 4);

  if (!shown.length) return null;

  return (
    <Section id="projects">
      <SectionHeading
        icon="🚀"
        eyebrow="My Work"
        title="Featured Projects"
        intro="Projects that each forced a real decision. Every one has a written case study — what was hard, what I chose, and what I would change."
      />

      <RevealGroup className="mt-14 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2" stagger={0.09}>
        {shown.map((project, i) => (
          <RevealItem as="div" key={project._id} className="h-full">
            <ProjectCard project={project} index={i} className="h-full" />
          </RevealItem>
        ))}

        {/* Closes the grid with what is coming next. Fixed copy from
            lib/site.ts — it is not a project record. */}
        {nextProject.show && (
          <RevealItem as="div" className="h-full">
            <NextProjectCard className="h-full" />
          </RevealItem>
        )}
      </RevealGroup>

      <div className="mt-12 flex justify-center">
        <Link
          href="/projects"
          className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-white/10
                     bg-surface px-7 text-sm font-bold transition-colors hover:border-signal/40 hover:text-signal"
        >
          View all projects
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </Section>
  );
}
