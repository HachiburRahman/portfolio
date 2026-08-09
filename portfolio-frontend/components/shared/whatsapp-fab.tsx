'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { siteConfig } from '@/lib/site';
import { cn } from '@/lib/utils';

/**
 * Floating WhatsApp launcher — bottom right of every public page.
 *
 * The contact form writes to the database and waits on an inbox check. This is
 * the other half: a visitor who wants an answer today taps once and lands in a
 * real conversation, with whatever they typed already in the compose box.
 *
 * `wa.me` is the official deep link. On a phone it opens the installed app; on
 * a desktop it opens WhatsApp Web. Nothing here needs an SDK, a script tag, or
 * a third-party widget — which is why the whole thing costs one component.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

/** How long before the teaser bubble nudges. Long enough not to interrupt. */
const TEASER_DELAY_MS = 4500;

/** Remembering the dismissal per tab keeps the nudge from becoming nagging. */
const TEASER_KEY = 'wa-teaser-dismissed';

const DEFAULT_MESSAGE = `Hi ${siteConfig.shortName}, I found your portfolio and would like to talk about a project.`;

/** WhatsApp's own glyph. Inlined so the widget pulls in no icon package. */
function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 6.987 2.896 9.83 9.83 0 0 1 2.893 6.994c-.003 5.45-4.437 9.886-9.884 9.886m8.413-18.297A11.82 11.82 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.9 11.9 0 0 0 5.688 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.82 11.82 0 0 0 20.464 3.488" />
    </svg>
  );
}

export function WhatsAppFab() {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [teaser, setTeaser] = React.useState(false);
  const [message, setMessage] = React.useState(DEFAULT_MESSAGE);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const href = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    message.trim() || DEFAULT_MESSAGE,
  )}`;

  const dismissTeaser = React.useCallback(() => {
    setTeaser(false);
    try {
      sessionStorage.setItem(TEASER_KEY, '1');
    } catch {
      /* private mode — the nudge simply repeats next visit */
    }
  }, []);

  // The nudge, once per tab. Read in an effect rather than during render so the
  // server and the first client pass agree on the markup.
  React.useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(TEASER_KEY) === '1';
    } catch {
      /* ignore */
    }
    if (dismissed) return;

    const id = window.setTimeout(() => setTeaser(true), TEASER_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);

  // Escape closes, and a click anywhere outside does too — the panel floats over
  // the page, so leaving it open while the visitor scrolls away is just clutter.
  React.useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  // Land the caret in the message box, at the end of the prefilled text. This
  // belongs in an effect rather than inside the setState updater — an updater
  // has to stay pure, and React runs it twice in development to prove it is.
  React.useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 120);
    return () => window.clearTimeout(id);
  }, [open]);

  function toggle() {
    dismissTeaser();
    setOpen((v) => !v);
  }

  return (
    <div
      ref={rootRef}
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
    >
      {/* Mounted only while open, with no exit animation and deliberately no
          AnimatePresence.

          An exit animation keeps the node in the tree until it finishes, and a
          mounted panel is a live panel: this one is 315x432, so at zero opacity
          it became an invisible click-blocker over the corner of every page,
          plus three phantom tab stops and a dialog the screen reader still
          announced. Closing has to actually remove it. */}
      {open && (
        <motion.div
          role="dialog"
          aria-label="Chat on WhatsApp"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: EASE }}
          style={{ transformOrigin: 'bottom right' }}
          className="surface w-[min(20.5rem,calc(100vw-2.5rem))] overflow-hidden p-0"
        >
          {/* Header — the green band is the one place the brand colour reads
                as identity rather than decoration. */}
          <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 font-mono text-sm font-bold text-white">
              {siteConfig.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{siteConfig.name}</p>
              <p className="flex items-center gap-1.5 text-xs text-white/70">
                <span className="size-1.5 rounded-full bg-[#25D366]" />
                Usually replies within a few hours
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp chat"
              className="grid size-7 shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            {/* Incoming-message bubble, tail on the left, the way the app
                  itself renders the other person's line. */}
            <div className="relative max-w-[15rem] rounded-xl rounded-tl-sm bg-white/[0.06] px-3.5 py-2.5">
              <p className="text-[0.8125rem] leading-relaxed text-foreground">
                Hi there 👋 <br />
                Ask me anything about my work, or send over a project brief.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="wa-message" className="eyebrow">
                Your message
              </label>
              <textarea
                ref={textareaRef}
                id="wa-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={cn(
                  'w-full resize-none rounded-xl border border-white/[0.08] bg-black/30 px-3 py-2.5',
                  'text-[0.8125rem] leading-relaxed text-foreground placeholder:text-muted-foreground',
                  'transition-colors focus:border-[#25D366]/50 focus:outline-none',
                )}
                placeholder="Write your message…"
              />
            </div>

            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3',
                'text-sm font-semibold text-[#04140a] transition-all duration-300',
                'hover:bg-[#1fbe5a] hover:shadow-[0_0_24px_rgba(37,211,102,0.28)]',
              )}
            >
              <WhatsAppGlyph className="size-[1.05rem]" />
              Chat on WhatsApp
            </a>

            <p className="text-center text-[0.6875rem] text-muted-foreground">
              Opens WhatsApp · {siteConfig.phone}
            </p>
          </div>
        </motion.div>
      )}

      {/* The teaser. Suppressed once the panel has been opened, so it never
          competes with the thing it was advertising.

          It animates in but not out, and is deliberately NOT wrapped in
          AnimatePresence: an exit animation leaves the node mounted at zero
          opacity until it finishes, and anything mounted is still tabbable and
          still read aloud. A dismissed nudge that a screen reader announces is
          worse than one that simply disappears. */}
      {teaser && !open && (
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16, scale: 0.94 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: EASE }}
          className="surface flex items-center gap-2 py-2 pl-3.5 pr-2"
        >
          <button
            type="button"
            onClick={toggle}
            className="text-[0.8125rem] font-medium text-foreground"
          >
            Need a quick answer? Message me.
          </button>
          <button
            type="button"
            onClick={dismissTeaser}
            aria-label="Dismiss"
            className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </motion.div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? 'Close WhatsApp chat' : 'Chat on WhatsApp'}
        className={cn(
          'relative grid size-14 place-items-center rounded-full bg-[#25D366]',
          'text-[#04140a] shadow-[0_8px_30px_rgba(37,211,102,0.35)]',
          'transition-transform duration-300 ease-editorial hover:scale-105 active:scale-95',
        )}
      >
        {/* Attention ring. Purely decorative, and it stops once the panel is
            open so an open chat does not keep pulsing at the visitor. */}
        {!open && !reduce && (
          <span
            aria-hidden
            className="absolute inset-0 rounded-full bg-[#25D366]/60 animate-pulse-ring"
          />
        )}
        {/* Changing the key remounts the span, so the entrance animation replays
            on every swap — the spin without the leaked exit node. */}
        <motion.span
          key={open ? 'close' : 'open'}
          initial={reduce ? false : { opacity: 0, rotate: open ? -90 : 90 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 0.18 }}
          className="relative"
        >
          {open ? <X className="size-6" strokeWidth={2.5} /> : <WhatsAppGlyph className="size-7" />}
        </motion.span>
      </button>
    </div>
  );
}
