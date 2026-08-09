import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowUpRight, Award, Download, Mail, MapPin, Radio } from 'lucide-react';
import {
  getAbout,
  getCertifications,
  getEducation,
  getExperience,
  getResume,
  getSkills,
  mediaUrl,
  safe,
} from '@/lib/api';
import { emptyAbout, emptyResume } from '@/lib/fallbacks';
import { siteConfig } from '@/lib/site';
import { formatMonthYear } from '@/lib/utils';
import { Reveal, RevealGroup, RevealItem } from '@/components/shared/reveal';
import { PageHero, Section, SectionHeading } from '@/components/shared/section-heading';
import { ExperienceTimeline } from '@/components/sections/experience-timeline';
import { EducationSection } from '@/components/sections/education-section';
import { SkillsGrid } from '@/components/sections/skills-grid';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'About',
  description:
    'Md. Hachibur Rahman — full-stack developer in Dhaka. Background, experience, education, certifications, and the tools I work with.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const [about, experience, education, certifications, skills, resume] = await Promise.all([
    safe(getAbout, emptyAbout),
    safe(getExperience, []),
    safe(getEducation, []),
    safe(getCertifications, []),
    safe(getSkills, []),
    safe(getResume, emptyResume),
  ]);

  return (
    <>
      <PageHero
        icon="👤"
        eyebrow="Who I Am"
        title="About Me"
        intro="Get to know the developer behind the code — what I study, what I build, and what keeps me interested in the parts of the job nobody demos."
      />

      {/* ---- Portrait + story ---------------------------------------------- */}
      <Section glow={false} className="pt-10">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal y={22} className="lg:col-span-5">
            <figure className="relative">
              <div
                aria-hidden
                className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border border-signal/20 bg-signal/[0.06]"
              />
              <div className="surface relative overflow-hidden p-2">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-elevated">
                  <Image
                    src={mediaUrl(about.image) || '/hachibur.jpg'}
                    alt={`${siteConfig.name}, ${siteConfig.role}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-[center_22%]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <span className="text-sm font-bold text-white">{siteConfig.name}</span>
                    <span className="font-mono text-label uppercase text-signal">
                      {siteConfig.initials}
                    </span>
                  </figcaption>
                </div>
              </div>
            </figure>

            <div className="mt-9 space-y-3">
              <Fact icon={<MapPin className="size-4" />} label="Based in">
                {about.location || siteConfig.location}
              </Fact>
              <Fact icon={<Radio className="size-4" />} label="Status" accent>
                {about.availability || 'Available'}
              </Fact>
              <Fact icon={<Mail className="size-4" />} label="Email" href={`mailto:${siteConfig.email}`}>
                {siteConfig.email}
              </Fact>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="text-2xl font-bold sm:text-3xl">
                {about.headline || siteConfig.role}
              </h2>
              <div className="prose-dark mt-5">
                {(about.longBio?.length ? about.longBio : [about.bio]).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>

            {resume?.fileUrl && (
              <Reveal delay={0.1}>
                <a
                  href={mediaUrl(resume.fileUrl)}
                  download
                  className="mt-6 inline-flex h-12 items-center gap-2.5 rounded-full bg-signal px-7
                             text-sm font-bold text-primary-foreground transition-all
                             hover:shadow-[0_0_28px_rgba(34,211,238,0.4)]"
                >
                  <Download className="size-4" />
                  Download CV
                  {resume.updatedLabel && (
                    <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] opacity-70">
                      {resume.updatedLabel}
                    </span>
                  )}
                </a>
              </Reveal>
            )}
          </div>
        </div>
      </Section>

      <ExperienceTimeline experience={experience} />

      <EducationSection education={education} languages={about.languages} />

      <SkillsGrid skills={skills} />

      {/* ---- Certifications ------------------------------------------------- */}
      {certifications.length > 0 && (
        <Section id="certifications">
          <SectionHeading
            icon="🏅"
            eyebrow="Credentials"
            title="Certifications"
            intro="Structured learning alongside the projects."
          />

          <RevealGroup as="ul" className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
            {certifications.map((cert) => (
              <RevealItem as="li" key={cert._id}>
                <div className="surface surface-hover flex h-full items-start gap-4 p-5">
                  <span
                    aria-hidden
                    className="grid size-11 shrink-0 place-items-center rounded-xl bg-signal/10 text-signal"
                  >
                    <Award className="size-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <time className="font-mono text-label uppercase text-muted-foreground">
                      {formatMonthYear(cert.issueDate)}
                    </time>
                    <h3 className="mt-1.5 text-base font-bold leading-snug">{cert.name}</h3>
                    <p className="mt-1 text-sm font-semibold text-signal">{cert.issuer}</p>

                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold
                                   text-muted-foreground transition-colors hover:text-foreground"
                      >
                        Verify
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </Section>
      )}
    </>
  );
}

/** One labelled fact tile in the sidebar under the portrait. */
function Fact({
  icon,
  label,
  href,
  accent,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  const body = (
    <>
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-signal/10 text-signal"
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[0.625rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        <span
          className={`mt-0.5 block truncate text-[0.8125rem] font-semibold ${accent ? 'text-signal' : ''}`}
        >
          {children}
        </span>
      </span>
    </>
  );

  const shell = 'surface flex items-center gap-4 p-4';

  return href ? (
    <a href={href} className={`${shell} surface-hover`}>
      {body}
    </a>
  ) : (
    <div className={shell}>{body}</div>
  );
}
