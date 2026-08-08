import {
  getAbout,
  getEducation,
  getExperience,
  getProjects,
  getResume,
  getSkills,
  getSocialLinks,
  safe,
} from '@/lib/api';
import { emptyAbout, emptyResume } from '@/lib/fallbacks';
import { siteConfig } from '@/lib/site';
import { Hero } from '@/components/sections/hero';
import { AboutSection } from '@/components/sections/about-section';
import { SkillsGrid } from '@/components/sections/skills-grid';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { ExperienceTimeline } from '@/components/sections/experience-timeline';
import { ContactSection } from '@/components/sections/contact-section';

/** ISR — the home page regenerates every 60s. */
export const revalidate = 60;

export default async function HomePage() {
  // Fetched in parallel; each falls back independently so one empty collection
  // cannot take down the page.
  const [about, skills, projects, experience, education, socials, resume] = await Promise.all([
    safe(getAbout, emptyAbout),
    safe(getSkills, []),
    safe(getProjects, []),
    safe(getExperience, []),
    safe(getEducation, []),
    safe(getSocialLinks, []),
    safe(getResume, emptyResume),
  ]);

  // The hero's chip row: the strongest skill from each category, so the row
  // reads as a stack rather than five flavours of frontend.
  const techStack = Object.values(
    skills.reduce<Record<string, typeof skills>>((acc, s) => {
      (acc[s.category] ??= []).push(s);
      return acc;
    }, {}),
  )
    .flatMap((group) => [...group].sort((a, b) => b.proficiency - a.proficiency).slice(0, 2))
    .sort((a, b) => b.proficiency - a.proficiency)
    .slice(0, 8)
    .map((s) => s.name);

  // JSON-LD Person schema.
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    jobTitle: siteConfig.role,
    email: `mailto:${siteConfig.email}`,
    url: siteConfig.url,
    image: `${siteConfig.url}${about.image}`,
    address: { '@type': 'PostalAddress', addressLocality: siteConfig.location },
    sameAs: socials.filter((s) => s.url.startsWith('http')).map((s) => s.url),
    knowsAbout: skills.map((s) => s.name),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
      />

      <Hero about={about} resume={resume} socials={socials} techStack={techStack} />
      <AboutSection about={about} />
      <SkillsGrid skills={skills} />
      <ProjectsShowcase projects={projects} />
      <ExperienceTimeline experience={experience} education={education} />
      <ContactSection socials={socials} />
    </>
  );
}
