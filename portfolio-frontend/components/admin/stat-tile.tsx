import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Overview stat tile — a big number under a small label. */
export function StatTile({
  label,
  value,
  icon: Icon,
  href,
  accent,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  href?: string;
  /** Draws the number in the signal colour — used for unread messages. */
  accent?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">{label}</p>
        <Icon className="size-4 shrink-0 text-muted-foreground" />
      </div>
      <p
        className={cn(
          'mt-5 text-4xl font-extrabold leading-none tabular-nums',
          accent && 'text-signal',
        )}
      >
        {value}
      </p>
    </>
  );

  const className = cn(
    'surface block p-5 transition-all',
    href && 'hover:border-signal/20 hover:shadow-glow',
  );

  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
