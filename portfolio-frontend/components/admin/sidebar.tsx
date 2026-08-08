'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutGrid,
  Link2,
  LogOut,
  Mail,
  Menu,
  User,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { signOut } from '@/lib/auth';
import { ADMIN_DASHBOARD_PATH, ADMIN_PATH, siteConfig } from '@/lib/site';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '', label: 'Overview', icon: LayoutGrid },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/skills', label: 'Skills', icon: Wrench },
  { href: '/experience', label: 'Experience', icon: Briefcase },
  { href: '/education', label: 'Education', icon: GraduationCap },
  { href: '/certifications', label: 'Certifications', icon: Award },
  { href: '/about', label: 'About', icon: User },
  { href: '/resume', label: 'Resume / CV', icon: FileText },
  { href: '/social', label: 'Social links', icon: Link2 },
  { href: '/messages', label: 'Messages', icon: Mail },
] as const;

function NavList({
  unread,
  onNavigate,
}: {
  unread: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <ul className="space-y-0.5">
      {NAV.map((item) => {
        const href = `${ADMIN_DASHBOARD_PATH}${item.href}`;
        const active = item.href === '' ? pathname === href : pathname.startsWith(href);
        const Icon = item.icon;

        const link = (
          <Link
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
              active
                ? 'bg-signal/12 text-signal'
                : 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground',
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="flex-1">{item.label}</span>
            {item.label === 'Messages' && unread > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-signal px-1.5 py-0.5 font-mono text-[0.625rem] leading-none text-primary-foreground">
                {unread}
              </span>
            )}
          </Link>
        );

        return <li key={item.href}>{onNavigate ? <SheetClose asChild>{link}</SheetClose> : link}</li>;
      })}
    </ul>
  );
}

export function AdminSidebar({ unread }: { unread: number }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  async function handleLogout() {
    await signOut();
    toast.success('Signed out');
    router.replace(ADMIN_PATH);
    router.refresh();
  }

  const footer = (
    <div className="space-y-1 border-t border-white/[0.06] p-3">
      <Link
        href="/"
        target="_blank"
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
      >
        <ExternalLink className="size-4" />
        View live site
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
      >
        <LogOut className="size-4" />
        Log out
      </button>
    </div>
  );

  const brand = (
    <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
      <span className="grid size-9 place-items-center rounded-lg border border-signal/25 bg-signal/10 font-mono text-xs font-bold text-signal">
        {siteConfig.initials}
      </span>
      <span className="font-mono text-label uppercase text-muted-foreground">Studio</span>
    </div>
  );

  return (
    <>
      {/* ---- Desktop rail ---------------------------------------------- */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-white/[0.06] bg-elevated lg:flex">
        {brand}
        <nav className="flex-1 overflow-y-auto p-3" aria-label="Dashboard">
          <NavList unread={unread} />
        </nav>
        {footer}
      </aside>

      {/* ---- Mobile bar ------------------------------------------------ */}
      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/[0.06] bg-background/90 px-4 backdrop-blur-xl lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="Open dashboard menu"
            className="inline-flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col p-0">
            <SheetTitle>Dashboard navigation</SheetTitle>
            <SheetDescription>Links to each content type.</SheetDescription>
            {brand}
            <nav className="flex-1 overflow-y-auto p-3" aria-label="Dashboard">
              <NavList unread={unread} onNavigate={() => setOpen(false)} />
            </nav>
            {footer}
          </SheetContent>
        </Sheet>

        <span className="font-mono text-label uppercase text-muted-foreground">
          {siteConfig.initials} · Studio
        </span>
      </div>
    </>
  );
}
