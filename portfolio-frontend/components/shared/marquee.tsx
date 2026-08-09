import { cn } from '@/lib/utils';
import { TechIcon } from './tech-icon';

/**
 * A row of tech pills that scrolls forever.
 *
 * The track is built from an even number of identical rows and travels exactly
 * half its own width, so at the moment the animation restarts the second half
 * is already sitting where the first half began — no seam.
 *
 * The subtlety is how many rows. Two is not enough: eight pills come to roughly
 * a thousand pixels, and once that is narrower than the viewport a bare stretch
 * of background scrolls through the gap. So the row is repeated until one half
 * of the track is wider than any realistic screen, and the duration is derived
 * from that width to keep the speed constant however many skills exist.
 */

/** Widest viewport one half of the track has to cover, in px. */
const COVER = 2400;
/** Scroll speed. Constant regardless of how long the list is. */
const PX_PER_SECOND = 55;

/** Rough rendered width of one pill: text + icon + padding. */
const pillWidth = (label: string) => label.length * 8 + 78;

export function Marquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  if (!items.length) return null;

  const setWidth = items.reduce((sum, item) => sum + pillWidth(item), 0);
  /** Copies per half of the track — enough that a half always fills the screen. */
  const perHalf = Math.max(2, Math.ceil(COVER / setWidth));
  const rows = perHalf * 2;
  const duration = Math.round((perHalf * setWidth) / PX_PER_SECOND);

  return (
    <div
      className={cn(
        'group relative overflow-hidden',
        // Fades the pills into the page edges instead of guillotining them.
        '[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]',
        'motion-reduce:[mask-image:none]',
        className,
      )}
    >
      <div
        style={{ '--marquee-duration': `${duration}s` } as React.CSSProperties}
        className={cn(
          'flex w-max animate-marquee',
          'group-hover:[animation-play-state:paused]',
          // With motion reduced nothing moves, so the track has to behave like
          // the ordinary centred row it replaced.
          'motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-2.5',
        )}
      >
        {Array.from({ length: rows }, (_, i) => (
          <Row
            key={i}
            items={items}
            // Only the first copy is real content. The rest exist to fill the
            // loop, so they are hidden from assistive tech and dropped entirely
            // when the animation is off — otherwise the list is read N times.
            {...(i === 0 ? {} : { 'aria-hidden': true, className: 'motion-reduce:hidden' })}
          />
        ))}
      </div>
    </div>
  );
}

function Row({
  items,
  className,
  ...rest
}: { items: string[]; className?: string } & React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      {...rest}
      className={cn(
        // `pr-2.5` supplies the gap that would otherwise be missing between the
        // last pill of one copy and the first of the next.
        'flex shrink-0 items-center gap-2.5 pr-2.5',
        'motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0',
        className,
      )}
    >
      {items.map((item, i) => (
        <li
          key={`${item}-${i}`}
          className="group/pill flex items-center gap-2 whitespace-nowrap rounded-full border
                     border-white/[0.06] bg-surface px-4 py-2 text-[0.8125rem] font-semibold
                     text-slate-300 shadow-soft transition-colors
                     hover:border-signal/25 hover:text-signal"
        >
          <TechIcon
            name={item}
            className="size-[1.05em] shrink-0 text-slate-400 transition-colors group-hover/pill:text-signal"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
