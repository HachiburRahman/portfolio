'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu } from 'lucide-react';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { navLinks, siteConfig } from '@/lib/site';
import { cn } from '@/lib/utils';

/**
 * Public navigation.
 *
 * Contains no admin link of any kind — the dashboard is reachable only by
 * typing its URL. Desktop shows an inline pill group; below `md` the links
 * collapse into a sheet with ≥44px touch targets.
 */
export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-300',
        scrolled
          ? 'border-b border-white/[0.06] bg-background/80 backdrop-blur-xl'
          : 'border-b border-transparent',
      )}
    >
      <nav className="container flex h-[4.5rem] items-center justify-between gap-4" aria-label="Main">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-lg"
          aria-label={`${siteConfig.name} — home`}
        >
          <span
            className="grid size-10 place-items-center rounded-xl border border-signal/25 bg-signal/10
                       font-mono text-sm font-bold tracking-tight text-signal
                       transition-colors group-hover:border-signal/50"
          >
            {siteConfig.initials}
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-bold text-foreground">{siteConfig.shortName}</span>
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              {siteConfig.role}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ul className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-surface/60 p-1 md:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={cn(
                    'block rounded-full px-4 py-2 text-[0.8125rem] font-semibold transition-colors',
                    isActive(link.href)
                      ? 'bg-signal/12 text-signal'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/contact"
            className="group hidden h-11 items-center gap-2 rounded-full bg-signal px-5 text-[0.8125rem]
                       font-bold text-primary-foreground transition-all hover:shadow-[0_0_24px_rgba(34,211,238,0.35)]
                       sm:inline-flex"
          >
            Let&apos;s Talk
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex size-11 items-center justify-center rounded-xl border border-white/[0.06]
                         bg-surface/60 text-muted-foreground transition-colors hover:text-foreground md:hidden"
            >
              <Menu className="size-[1.15rem]" />
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col">
              <SheetTitle>Navigation</SheetTitle>
              <SheetDescription>Links to the main sections of the site.</SheetDescription>

              <div className="flex h-[4.5rem] items-center gap-3 border-b border-white/[0.06] px-6">
                <span className="grid size-9 place-items-center rounded-lg border border-signal/25 bg-signal/10 font-mono text-xs font-bold text-signal">
                  {siteConfig.initials}
                </span>
                <span className="text-sm font-bold">{siteConfig.shortName}</span>
              </div>

              <ul className="flex flex-col px-6 py-4">
                {navLinks.map((link, i) => (
                  <li key={link.href} className="border-b border-white/[0.06] last:border-0">
                    <SheetClose asChild>
                      <Link
                        href={link.href}
                        className={cn(
                          'flex items-center gap-4 py-4 text-lg font-semibold transition-colors',
                          isActive(link.href) ? 'text-signal' : 'hover:text-signal',
                        )}
                      >
                        <span className="font-mono text-label text-muted-foreground">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {link.label}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>

              <div className="mt-auto border-t border-white/[0.06] px-6 py-5">
                <SheetClose asChild>
                  <Link
                    href="/contact"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full
                               bg-signal text-sm font-bold text-primary-foreground"
                  >
                    Let&apos;s Talk
                    <ArrowRight className="size-4" />
                  </Link>
                </SheetClose>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="mt-4 block text-sm text-muted-foreground transition-colors hover:text-signal"
                >
                  {siteConfig.email}
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
