import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Check, Github } from 'lucide-react';
import { getProject, getProjects, safe } from '@/lib/api';
import { siteConfig } from '@/lib/site';
import { Reveal } from '@/components/shared/reveal';
import { CaseStudy } from '@/components/sections/case-study';
import { ProjectCard } from '@/components/sections/project-card';

export const revalidate = 60;

/** Pre-render every project at build time. */
export async function generateStaticParams() {
  const projects = await safe(getProjects, []);
  return projects.map((p) => ({ slug: p.slug }));
}

async function load(slug: string) {
  const direct = await safe(() => getProject(slug), null);
  if (direct) return direct;
  // Fall back to scanning the list, so a project still resolves if the
  // by-slug lookup is unavailable for any reason.
  const all = await safe(getProjects, []);
  return all.find((p) => p.slug === slug) ?? null;
}

/** Per-project metadata and OG image. */
export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const project = await load(params.slug);
  if (!project) return { title: 'Project not found' };

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'article',
      title: `${project.title} — ${siteConfig.name}`,
      description: project.description,
      url: `${siteConfig.url}/projects/${project.slug}`,
      images: project.images?.length ? [project.images[0]] : [siteConfig.ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — ${siteConfig.name}`,
      description: project.description,
      images: project.images?.length ? [project.images[0]] : [siteConfig.ogImage],
    },
  };
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const project = await load(params.slug);
  if (!project) notFound();

  const all = await safe(getProjects, []);
  const others = all.filter((p) => p.slug !== project.slug).slice(0, 2);

  const workLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url: `${siteConfig.url}/projects/${project.slug}`,
    author: { '@type': 'Person', name: siteConfig.name, url: siteConfig.url },
    keywords: project.techStack.join(', '),
    ...(project.images?.length ? { image: project.images[0] } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(workLd) }}
      />

      <article className="relative overflow-hidden pt-10 md:pt-14">
        <div aria-hidden className="absolute inset-0">
          <div className="glow -top-40 left-1/3 size-[30rem] bg-signal/[0.07]" />
        </div>

        <div className="container relative">
          <Reveal>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 font-mono text-label uppercase text-muted-foreground transition-colors hover:text-signal"
            >
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" />
              All projects
            </Link>
          </Reveal>

          {/* ---- Title block ---------------------------------------------- */}
          <header className="mt-8">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                {[project.category, project.year, project.status].filter(Boolean).map((m) => (
                  <span key={m} className="chip-muted">
                    {m}
                  </span>
                ))}
              </div>

              <h1 className="heading-gradient mt-5 pb-1 text-display font-extrabold">
                {project.title}
              </h1>

              <p className="mt-5 max-w-measure text-base leading-relaxed text-muted-foreground">
                {project.description}
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2.5 rounded-full bg-signal px-7 text-sm
                               font-bold text-primary-foreground transition-all
                               hover:shadow-[0_0_28px_rgba(34,211,238,0.4)]"
                  >
                    <ArrowUpRight className="size-4" />
                    View Live Site
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/10
                               bg-surface px-7 text-sm font-bold transition-colors
                               hover:border-signal/40 hover:text-signal"
                  >
                    <Github className="size-4" />
                    Source
                  </a>
                )}
              </div>
            </Reveal>
          </header>

          {/* ---- Cover ----------------------------------------------------- */}
          {project.images?.[0] && (
            <Reveal delay={0.12} className="mt-12">
              <div className="surface relative aspect-[16/9] overflow-hidden p-2">
                <div className="relative h-full w-full overflow-hidden rounded-xl">
                  <Image
                    src={project.images[0]}
                    alt={`${project.title} interface`}
                    fill
                    priority
                    sizes="(max-width: 1280px) 100vw, 1200px"
                    className="object-cover"
                  />
                </div>
              </div>
            </Reveal>
          )}

          {/* ---- Body + stack ---------------------------------------------- */}
          <div className="mt-16 grid gap-8 lg:grid-cols-12 lg:gap-12">
            <aside className="lg:col-span-4 xl:col-span-3">
              <Reveal>
                <div className="lg:sticky lg:top-24 lg:space-y-4">
                  <div className="surface p-5">
                    <h2 className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                      Stack
                    </h2>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <li key={tech} className="chip">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {project.impact && (
                    <div className="surface mt-4 p-5 lg:mt-0">
                      <h2 className="flex items-center gap-2 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-signal">
                        <span
                          aria-hidden
                          className="grid size-4 place-items-center rounded-full bg-signal/15"
                        >
                          <Check className="size-2.5" />
                        </span>
                        Key Impact
                      </h2>
                      <p className="mt-3 text-[0.8125rem] leading-relaxed text-slate-400">
                        {project.impact}
                      </p>
                    </div>
                  )}
                </div>
              </Reveal>
            </aside>

            <div className="lg:col-span-8 xl:col-span-8 xl:col-start-5">
              <Reveal>
                {project.content ? (
                  <CaseStudy content={project.content} />
                ) : (
                  <p className="prose-dark">A written case study for this project is on the way.</p>
                )}
              </Reveal>
            </div>
          </div>

          {/* ---- Remaining images ------------------------------------------ */}
          {project.images && project.images.length > 1 && (
            <Reveal className="mt-16">
              <h2 className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Gallery
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {project.images.slice(1).map((src, i) => (
                  <div key={src} className="surface relative aspect-[16/10] overflow-hidden p-2">
                    <div className="relative h-full w-full overflow-hidden rounded-xl">
                      <Image
                        src={src}
                        alt={`${project.title} screenshot ${i + 2}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </article>

      {/* ---- Next projects ------------------------------------------------- */}
      {others.length > 0 && (
        <section className="container mt-24 pb-20">
          <div className="mb-8 flex items-center gap-4">
            <h2 className="text-lg font-bold sm:text-xl">Next projects</h2>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </div>
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
            {others.map((p, i) => (
              <ProjectCard key={p._id} project={p} index={i} className="h-full" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
