import Image from 'next/image';
import { nextProject } from '@/lib/site';
import { cn } from '@/lib/utils';
import { DevIllustration } from '@/components/shared/dev-illustration';

/**
 * The placeholder tile that closes the home page project grid.
 *
 * Matches the real cards' proportions so the row does not go ragged, but reads
 * as unfinished on purpose: dashed edge, no cover image, and — importantly — no
 * links. A "coming soon" card with a dead button is worse than no card, so it
 * has no anchor at all and nothing here is focusable.
 *
 * Its copy lives in `lib/site.ts`, not the database. See the note there.
 */
export function NextProjectCard({ className }: { className?: string }) {
  const { eyebrow, title, description, image, note } = nextProject;

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl',
        'border border-dashed border-white/[0.12] bg-surface/40',
        'transition-colors duration-300 hover:border-signal/25',
        className,
      )}
    >
      {/* ---- Cover stand-in ------------------------------------------------ */}
      {/* Same heights as ProjectCard's cover, so this sits level with a real
          card beside it instead of floating short. */}
      <div className="relative h-52 overflow-hidden sm:h-60 md:h-64">
        <div className="absolute inset-0 bg-gradient-to-br from-signal/[0.07] via-elevated to-indigo-500/[0.06]" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'linear-gradient(hsl(188 94% 53% / 0.06) 1px, transparent 1px), linear-gradient(90deg, hsl(188 94% 53% / 0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Fixed artwork — contained rather than cropped, so a square asset is
            shown whole instead of having its edges cut off by the card. */}
        <div className="absolute inset-0 grid place-items-center p-5">
          {image ? (
            <Image
              src={image}
              alt=""
              width={440}
              height={440}
              className="h-full w-auto max-w-full object-contain"
            />
          ) : (
            <DevIllustration className="max-h-full w-auto max-w-[78%]" />
          )}
        </div>

        <span className="absolute left-4 top-4 inline-flex items-center gap-2.5 rounded-full border border-signal/20 bg-background/70 px-3.5 py-1.5 backdrop-blur-sm">
          {/* Two rings: one steady dot, one expanding halo. Reads as "live and
              ongoing" without a spinner, which would imply waiting. */}
          <span aria-hidden className="relative grid size-2 place-items-center">
            <span className="absolute size-2 rounded-full bg-signal" />
            <span className="absolute size-2 animate-pulse-ring rounded-full bg-signal/70 motion-reduce:animate-none" />
          </span>
          <span className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-signal">
            {eyebrow}
          </span>
        </span>
      </div>

      {/* ---- Body ---------------------------------------------------------- */}
      <div className="flex flex-1 flex-col p-5 sm:p-6 md:p-7">
        <h3 className="mb-2 text-xl font-bold text-slate-200 sm:text-2xl">{title}</h3>

        <p className="text-[0.875rem] leading-relaxed text-slate-400">{description}</p>

        {/* Sits where the real cards put their links, so the row's baseline
            stays even — but it is text, not something to click. */}
        <p className="mt-auto pt-6 text-[0.8125rem] font-medium text-muted-foreground">{note}</p>
      </div>
    </article>
  );
}
