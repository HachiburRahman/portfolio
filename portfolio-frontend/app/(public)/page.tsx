import {
  absoluteMediaUrl,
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
import { EducationSection } from '@/components/sections/education-section';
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

  // The hero's chip row: the first two skills of each category, taken a round
  // at a time, so the row reads as a stack rather than five flavours of
  // frontend. Categories arrive in display order, and "Practices" sits it out
  // because "clean code" is not something to put in a tech-stack chip.
  const byCategory = Object.values(
    skills
      .filter((s) => s.category !== 'Practices')
      .reduce<Record<string, typeof skills>>((acc, s) => {
        (acc[s.category] ??= []).push(s);
        return acc;
      }, {}),
  );

  const techStack = [0, 1]
    .flatMap((i) => byCategory.map((group) => group[i]?.name))
    .filter((name): name is string => Boolean(name))
    .slice(0, 8);

  // JSON-LD Person schema.
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    jobTitle: siteConfig.role,
    email: `mailto:${siteConfig.email}`,
    url: siteConfig.url,
    image: absoluteMediaUrl(about.image) || `${siteConfig.url}${siteConfig.ogImage}`,
    address: { '@type': 'PostalAddress', addressLocality: siteConfig.location },
    sameAs: socials.filter((s) => s.url.startsWith('http')).map((s) => s.url),
    knowsAbout: skills.map((s) => s.name),
    alumniOf: education.map((e) => ({
      '@type': 'EducationalOrganization',
      name: e.institution,
    })),
    knowsLanguage: about.languages ?? [],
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
      <ExperienceTimeline experience={experience} />
      <EducationSection education={education} languages={about.languages} />
      <ContactSection socials={socials} />
    </>
  );
}
