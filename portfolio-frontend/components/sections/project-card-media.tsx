'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { mediaUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useSlider } from '@/components/shared/use-slider';

/**
 * The image area of a project card.
 *
 * One image renders as one image. Several become a slider, because a card that
 * silently hides three of a project's four screenshots is throwing away the
 * work the images were uploaded for.
 *
 * The link to the case study is a sibling of the arrows, not their parent —
 * buttons inside an anchor are invalid and behave differently in every browser.
 */
export function ProjectCardMedia({
  images,
  slug,
  index: cardIndex,
}: {
  images: string[];
  slug: string;
  /** Position in the grid — drives the big number on the empty-state panel. */
  index: number;
}) {
  const count = images.length;
  const { index, go, next, prev, onKeyDown, onPointerDown, onPointerUp, onClickCapture } =
    useSlider(count);

  const href = `/projects/${slug}`;
  const frame = 'relative block h-52 overflow-hidden sm:h-60 md:h-64';

  /* ---- Nothing uploaded yet --------------------------------------------- */
  if (!count) {
    return (
      <Link href={href} tabIndex={-1} aria-hidden className={frame}>
        {/* A typographic panel beats a grey box, and it keeps every card the
            same height while the images are missing. */}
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
            {String(cardIndex + 1).padStart(2, '0')}
          </span>
        </div>
      </Link>
    );
  }

  /* ---- Exactly one — no controls to justify ------------------------------ */
  if (count === 1) {
    return (
      <Link href={href} tabIndex={-1} aria-hidden className={frame}>
        <Image
          src={mediaUrl(images[0])}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
    );
  }

  /* ---- Several ----------------------------------------------------------- */
  return (
    <div
      className={cn(frame, 'group/media')}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClickCapture={onClickCapture}
      style={{ touchAction: 'pan-y' }}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${slug} screenshots`}
    >
      <div
        className="flex h-full w-full transition-transform duration-500 ease-editorial motion-reduce:transition-none"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="relative h-full w-full shrink-0 grow-0 basis-full">
            <Image
              src={mediaUrl(src)}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="select-none object-cover"
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Covers the frame so the image is still a route to the case study, but
          sits below the controls so the arrows win the click. */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        draggable={false}
        className="absolute inset-0 z-10"
      />

      <CardArrow side="left" label="Previous screenshot" onClick={prev} />
      <CardArrow side="right" label="Next screenshot" onClick={next} />

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-1.5 bg-gradient-to-t from-black/55 to-transparent pb-2.5 pt-6">
        {images.map((src, i) => (
          <button
            key={`dot-${src}-${i}`}
            type="button"
            onClick={() => go(i)}
            aria-label={`Go to screenshot ${i + 1}`}
            aria-current={i === index}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70',
              i === index ? 'w-5 bg-signal' : 'w-1.5 bg-white/40 hover:bg-white/70',
            )}
          />
        ))}
      </div>
    </div>
  );
}

function CardArrow({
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
        'absolute top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full',
        'border border-white/10 bg-background/70 text-slate-200 backdrop-blur-sm',
        'transition-all duration-200 hover:border-signal/40 hover:text-signal',
        'focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70',
        // Revealed on hover on pointer devices; always visible on touch, where
        // there is no hover state to reveal them with.
        'opacity-0 group-hover/media:opacity-100',
        '[@media(hover:none)]:opacity-100',
        side === 'left' ? 'left-2.5' : 'right-2.5',
      )}
    >
      {side === 'left' ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
    </button>
  );
}
