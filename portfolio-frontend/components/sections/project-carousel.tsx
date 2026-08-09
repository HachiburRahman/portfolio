'use client';

import * as React from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { mediaUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useSlider } from '@/components/shared/use-slider';

/**
 * The project's screenshots, as one slider.
 *
 * Replaces the old cover-plus-Gallery-grid split: every image lives in the same
 * frame and you move through them, so a five-screenshot project does not push
 * the case study a full screen down the page.
 *
 * A single image renders as a plain panel — controls for a carousel of one are
 * just noise.
 */
export function ProjectCarousel({ images, title }: { images: string[]; title: string }) {
  const count = images.length;
  const many = count > 1;
  const { index, go, next, prev, onKeyDown, onPointerDown, onPointerUp } = useSlider(count);

  if (!count) return null;

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      tabIndex={many ? 0 : -1}
      onKeyDown={onKeyDown}
      className={cn(
        'surface group relative overflow-hidden p-2',
        many && 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60',
      )}
    >
      {/* ---- Track --------------------------------------------------------- */}
      <div
        className="relative aspect-[16/9] overflow-hidden rounded-xl"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        style={{ touchAction: 'pan-y' }}
      >
        <div
          className="flex h-full w-full transition-transform duration-500 ease-editorial motion-reduce:transition-none"
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
        >
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="relative h-full w-full shrink-0 grow-0 basis-full">
              <Image
                src={mediaUrl(src)}
                alt={count === 1 ? `${title} interface` : `${title} screenshot ${i + 1} of ${count}`}
                fill
                // Only the first is above the fold; the rest would compete with
                // it for bandwidth on load.
                priority={i === 0}
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="select-none object-cover"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {many && (
          <>
            <Arrow side="left" label="Previous screenshot" onClick={prev} />
            <Arrow side="right" label="Next screenshot" onClick={next} />

            <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/70 px-2.5 py-1 font-mono text-[0.6875rem] tabular-nums text-slate-300 backdrop-blur-sm">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {/* ---- Dots ---------------------------------------------------------- */}
      {many && (
        <div className="flex items-center justify-center gap-2 pb-1 pt-3">
          {images.map((src, i) => (
            <button
              key={`dot-${src}-${i}`}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to screenshot ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60',
                i === index ? 'w-6 bg-signal' : 'w-1.5 bg-white/25 hover:bg-white/50',
              )}
            />
          ))}
        </div>
      )}

      {/* Screen readers get the change announced; sighted users see the counter. */}
      <span aria-live="polite" className="sr-only">
        {many ? `Screenshot ${index + 1} of ${count}` : ''}
      </span>
    </div>
  );
}

function Arrow({
  side,
  label,
  onClick,
}: {
  side: 'left' | 'right';
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full',
        'border border-white/10 bg-background/70 text-slate-200 backdrop-blur-sm',
        'transition-all duration-200 hover:border-signal/40 hover:text-signal',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60',
        // Out of the way until the pointer arrives; always visible on touch,
        // where there is no hover to reveal them.
        'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100',
        '[@media(hover:none)]:opacity-100',
        side === 'left' ? 'left-3' : 'right-3',
      )}
    >
      {side === 'left' ? (
        <ChevronLeft className="size-4" />
      ) : (
        <ChevronRight className="size-4" />
      )}
    </button>
  );
}
