'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { checkSession, signIn } from '@/lib/auth';
import { ADMIN_DASHBOARD_PATH, siteConfig } from '@/lib/site';

/**
 * The secret door.
 *
 * Rendered client-side, linked from nowhere, and excluded from the sitemap.
 * Obscurity is only the outer layer: the API verifies a valid admin JWT on
 * every write regardless of how someone arrived here.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [checking, setChecking] = React.useState(true);

  // Already signed in? Skip the form.
  React.useEffect(() => {
    let cancelled = false;
    void checkSession().then((user) => {
      if (cancelled) return;
      if (user) router.replace(ADMIN_DASHBOARD_PATH);
      else setChecking(false);
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email, password);
      router.replace(ADMIN_DASHBOARD_PATH);
    } catch (err) {
      // Deliberately generic — never reveals which field was wrong.
      setError(err instanceof Error ? err.message : 'Invalid credentials');
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div aria-hidden className="absolute inset-0">
        <div className="glow left-1/2 top-0 size-[32rem] -translate-x-1/2 bg-signal/[0.08]" />
      </div>

      <div className="relative flex h-16 items-center px-6">
        <span className="grid size-10 place-items-center rounded-xl border border-signal/25 bg-signal/10 font-mono text-sm font-bold text-signal">
          {siteConfig.initials}
        </span>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-6 pb-24">
        <div className="surface w-full max-w-sm p-8">
          <div className="grid size-12 place-items-center rounded-xl bg-signal/10">
            <KeyRound className="size-[1.15rem] text-signal" />
          </div>

          <h1 className="heading-gradient mt-6 pb-1 text-3xl font-extrabold tracking-tight">
            Studio
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Content management for {siteConfig.name}. One account, no registration.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!error}
              />
            </div>

            {error && (
              <p role="alert" className="text-[0.8125rem] text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {busy ? 'Signing in' : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
