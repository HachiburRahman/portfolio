import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from './reveal';

/**
 * The recurring section header: an emoji pill, a heading that fades white →
 * slate, and an optional standfirst. Centred by default, which is what gives
 * the page its rhythm as you scroll through the bands.
 */
export function SectionHeading({
  icon,
  eyebrow,
  title,
  intro,
  action,
  align = 'center',
  className,
  id,
}: {
  /** Emoji shown inside the pill. */
  icon?: string;
  eyebrow: string;
  title: string;
  intro?: string;
  /** Optional control below the standfirst, e.g. a "View all" link. */
  action?: ReactNode;
  align?: 'center' | 'left';
  className?: string;
  id?: string;
}) {
  const centred = align === 'center';

  return (
    <header
      id={id}
      className={cn('scroll-mt-28', centred && 'text-center', className)}
    >
      <Reveal>
        <p className={cn('eyebrow-badge', centred && 'mx-auto')}>
          {icon && (
            <span aria-hidden className="text-sm leading-none">
              {icon}
            </span>
          )}
          {eyebrow}
        </p>

        <h2
          className={cn(
            'heading-gradient mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl',
            // A gradient clipped to text cuts descenders without a little room.
            'pb-1',
          )}
        >
          {title}
        </h2>

        {intro && (
          <p
            className={cn(
              'mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-base',
              centred ? 'mx-auto max-w-2xl' : 'max-w-measure',
            )}
          >
            {intro}
          </p>
        )}

        {action && <div className={cn('mt-7', centred && 'flex justify-center')}>{action}</div>}
      </Reveal>
    </header>
  );
}

/**
 * The masthead at the top of a sub-page. Same anatomy as `SectionHeading` but
 * renders an `h1` at display size, so every page opens the same way.
 */
export function PageHero({
  icon,
  eyebrow,
  title,
  intro,
  children,
}: {
  icon?: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pb-4 pt-14 md:pt-20">
      <div aria-hidden className="absolute inset-0">
        <div className="glow -top-32 left-1/2 size-[30rem] -translate-x-1/2 bg-signal/[0.08]" />
      </div>

      <div className="container relative text-center">
        <Reveal>
          <p className="eyebrow-badge mx-auto">
            {icon && (
              <span aria-hidden className="text-sm leading-none">
                {icon}
              </span>
            )}
            {eyebrow}
          </p>

          <h1 className="heading-gradient mt-6 pb-1 text-display font-extrabold">{title}</h1>

          {intro && (
            <p className="mx-auto mt-5 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground sm:text-base">
              {intro}
            </p>
          )}

          {children}
        </Reveal>
      </div>
    </section>
  );
}

/**
 * The alternating band every section sits in, with an optional ambient glow.
 * Keeps the vertical rhythm and the two background depths in one place instead
 * of repeated on every section.
 */
export function Section({
  children,
  id,
  tone = 'base',
  glow = true,
  className,
}: {
  children: ReactNode;
  id?: string;
  tone?: 'base' | 'elevated';
  glow?: boolean;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        'relative overflow-hidden py-16 sm:py-20 md:py-24',
        tone === 'elevated' ? 'bg-elevated' : 'bg-background',
        className,
      )}
    >
      {glow && (
        <div aria-hidden className="absolute inset-0">
          <div className="glow -top-32 left-1/4 size-[28rem] bg-signal/[0.06]" />
          <div className="glow -bottom-40 right-0 size-[24rem] bg-indigo-500/[0.05]" />
        </div>
      )}
      <div className="container relative">{children}</div>
    </section>
  );
}
