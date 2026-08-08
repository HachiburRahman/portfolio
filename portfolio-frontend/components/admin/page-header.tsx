import type { ReactNode } from 'react';

/** Shared header for every dashboard screen — title, blurb, count, and one action. */
export function AdminPageHeader({
  title,
  description,
  count,
  action,
}: {
  title: string;
  description?: string;
  count?: number;
  action?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
      <div>
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            {title}
          </h1>
          {count !== undefined && (
            <span className="font-mono text-label uppercase text-muted-foreground">
              {String(count).padStart(2, '0')}
            </span>
          )}
        </div>
        {description && (
          <p className="mt-2 max-w-measure text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}
