import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh items-center overflow-hidden">
      <div aria-hidden className="absolute inset-0">
        <div className="glow left-1/2 top-1/4 size-[30rem] -translate-x-1/2 bg-signal/[0.08]" />
      </div>

      <div className="container relative text-center">
        <p className="eyebrow-badge mx-auto">Error 404</p>

        <h1 className="heading-gradient mt-6 pb-1 text-display font-extrabold">Nothing here.</h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
          That page either moved or never existed. The projects index is probably what you were
          after.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-signal px-7 text-sm
                       font-bold text-primary-foreground transition-all
                       hover:shadow-[0_0_28px_rgba(34,211,238,0.4)]"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Back home
          </Link>
          <Link
            href="/projects"
            className="inline-flex h-12 items-center rounded-full border border-white/10 bg-surface px-7
                       text-sm font-bold transition-colors hover:border-signal/40 hover:text-signal"
          >
            View projects
          </Link>
        </div>
      </div>
    </div>
  );
}
