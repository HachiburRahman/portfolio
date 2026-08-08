import type { Metadata } from 'next';
import { getProjects, safe } from '@/lib/api';
import { PageHero } from '@/components/shared/section-heading';
import { ProjectsFilter } from '@/components/sections/projects-filter';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Full-stack projects by Md. Hachibur Rahman — a job marketplace, a real-time chat app with a streaming AI assistant, and more. Each with a written case study.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage() {
  const projects = await safe(getProjects, []);

  return (
    <>
      <PageHero
        icon="🚀"
        eyebrow="My Work"
        title="Projects"
        intro="Everything I've built and kept. Filter by the tools if you're looking for something specific — each project opens into a case study covering the decisions, not just the screenshots."
      />

      <div className="container pb-20 pt-8">
        <ProjectsFilter projects={projects} />
      </div>
    </>
  );
}
