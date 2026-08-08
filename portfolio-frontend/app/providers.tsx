'use client';

import { Toaster } from 'sonner';
import type { ReactNode } from 'react';

/**
 * The site is dark-only, so there is no theme provider — the tokens in
 * globals.css are the only palette. This is left as the single place to hang
 * anything else that needs to wrap the tree.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          classNames: {
            toast:
              'border border-white/[0.06] bg-surface text-foreground rounded-xl font-sans text-sm shadow-soft',
            description: 'text-muted-foreground',
          },
        }}
      />
    </>
  );
}
