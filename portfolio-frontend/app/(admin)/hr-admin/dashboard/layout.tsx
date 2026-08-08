'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { checkSession } from '@/lib/auth';
import { getMessages } from '@/lib/api';
import { ADMIN_PATH } from '@/lib/site';
import { AdminSidebar } from '@/components/admin/sidebar';

/**
 * Dashboard shell + auth guard.
 *
 * Calls /auth/me on mount and redirects to the login page if the session is
 * invalid. The API is the actual gate — it verifies the JWT on every write —
 * but this stops the shell rendering for someone who is not signed in.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = React.useState(false);
  const [unread, setUnread] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;

    void (async () => {
      const user = await checkSession();
      if (cancelled) return;

      if (!user) {
        router.replace(ADMIN_PATH);
        return;
      }
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Keep the sidebar's unread badge current, including after edits in another tab.
  const refreshUnread = React.useCallback(async () => {
    try {
      const messages = await getMessages();
      setUnread(messages.filter((m) => !m.read).length);
    } catch {
      /* the badge is not worth surfacing an error for */
    }
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    void refreshUnread();

    // Re-check when the tab regains focus, so the badge is not stale after
    // working in another window.
    const onFocus = () => void refreshUnread();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [ready, refreshUnread]);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Checking session…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <AdminSidebar unread={unread} />
      <div className="lg:pl-60">
        <main className="mx-auto max-w-5xl px-5 py-8 md:px-8 md:py-12">{children}</main>
      </div>
    </div>
  );
}
