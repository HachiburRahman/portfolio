import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, Github } from 'lucide-react';
import type { Project } from '@/types';
import { cn } from '@/lib/utils';

/**
 * Project card.
 *
 * Image, summary, stack pills, the one-line outcome, then the links. The title
 * is the only thing that navigates to the case study — wrapping the whole card
 * in an anchor would nest the GitHub and live-site links inside it, which is
 * invalid HTML and behaves unpredictably.
 */
export function ProjectCard({
  project,
  index,
  className,
}: {
  project: Project;
  index: number;
  className?: string;
}) {
  const cover = project.images?.[0];
  const meta = [project.category, project.year, project.status].filter(Boolean);

  return (
    <article className={cn('surface surface-hover group flex flex-col overflow-hidden', className)}>
      {/* ---- Cover ------------------------------------------------------- */}
      <Link
        href={`/projects/${project.slug}`}
        tabIndex={-1}
        aria-hidden={!!cover}
        className="relative block h-52 overflow-hidden sm:h-60 md:h-64"
      >
        {cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          // No cover uploaded yet. A typographic panel beats a grey box, and it
          // keeps every card the same height while the images are missing.
          <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-signal/[0.09] via-elevated to-indigo-500/[0.07]">
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.5]"
              style={{
                backgroundImage:
                  'linear-gradient(hsl(188 94% 53% / 0.06) 1px, transparent 1px), linear-gradient(90deg, hsl(188 94% 53% / 0.06) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />
            <span
              aria-hidden
              className="absolute inset-0 grid place-items-center font-mono text-[6rem]
                         font-bold leading-none text-white/[0.06] transition-transform
                         duration-500 group-hover:scale-110"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        )}
      </Link>

      {/* ---- Body -------------------------------------------------------- */}
      <div className="flex flex-1 flex-col p-5 sm:p-6 md:p-7">
        {meta.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {meta.map((m) => (
              <span key={m} className="chip-muted">
                {m}
              </span>
            ))}
          </div>
        )}

        <h3 className="mb-2 text-xl font-bold sm:text-2xl">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors hover:text-signal focus-visible:text-signal"
          >
            {project.title}
          </Link>
        </h3>

        <p className="text-[0.875rem] leading-relaxed text-slate-400">{project.description}</p>

        {project.techStack.length > 0 && (
          <div className="mt-5">
            <p className="mb-2.5 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Stack
            </p>
            <ul className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        )}

        {project.impact && (
          <div className="mt-5 flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <span
              aria-hidden
              className="grid size-5 shrink-0 place-items-center rounded-full bg-signal/15"
            >
              <Check className="size-3 text-signal" />
            </span>
            <div>
              <p className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-signal">
                Key Impact
              </p>
              <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-slate-400">
                {project.impact}
              </p>
            </div>
          </div>
        )}

        {/* Pushed to the bottom so links line up across a row of cards. */}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6">
          <Link
            href={`/projects/${project.slug}`}
            className="group/link inline-flex items-center gap-1.5 text-[0.8125rem] font-bold text-signal"
          >
            Read case study
            <ArrowUpRight className="size-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
          </Link>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowUpRight className="size-3.5" />
              View Live Site
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <Github className="size-3.5" />
              Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
