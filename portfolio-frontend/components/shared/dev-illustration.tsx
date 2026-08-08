import { cn } from '@/lib/utils';

/**
 * The hero illustration: a developer at an isometric desk, ringed by floating
 * tech badges.
 *
 * Drawn rather than sourced so it uses the site's own palette instead of the
 * stock-blue it is modelled on, stays sharp at any size, and carries no licence.
 * Decorative only — `aria-hidden`, with the meaning carried by the hero copy
 * beside it.
 *
 * The float animation is CSS, so `prefers-reduced-motion` already stops it via
 * the global rule in globals.css.
 */

/** Badge label, position, and hue. Hues are the only colour variation allowed. */
const BADGES = [
  { label: 'JS', x: 24, y: 150, hue: '38 92% 58%', delay: '0s' },
  { label: 'TS', x: 96, y: 62, hue: '213 94% 60%', delay: '0.8s' },
  { label: '⚛', x: 214, y: 16, hue: '188 94% 53%', delay: '1.6s' },
  { label: '{ }', x: 356, y: 22, hue: '265 89% 70%', delay: '0.4s' },
  { label: 'DB', x: 470, y: 74, hue: '142 70% 49%', delay: '2.1s' },
  { label: '</>', x: 536, y: 178, hue: '330 81% 65%', delay: '1.2s' },
] as const;

/** Widths of the fake code lines on the monitor, in px, by row. */
const CODE_ROWS = [
  [26, 54, 30],
  [40, 66],
  [18, 44, 22, 34],
  [52, 28],
  [24, 60, 20],
  [38, 46],
] as const;

export function DevIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 620 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="presentation"
      aria-hidden="true"
      className={cn('h-auto w-full', className)}
    >
      <defs>
        <linearGradient id="di-desk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(221 46% 20%)" />
          <stop offset="100%" stopColor="hsl(221 46% 13%)" />
        </linearGradient>
        <linearGradient id="di-screen" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="hsl(220 50% 9%)" />
          <stop offset="100%" stopColor="hsl(222 47% 5%)" />
        </linearGradient>
        <linearGradient id="di-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(265 60% 60%)" />
          <stop offset="100%" stopColor="hsl(265 55% 44%)" />
        </linearGradient>
        <linearGradient id="di-chair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(215 30% 26%)" />
          <stop offset="100%" stopColor="hsl(215 32% 17%)" />
        </linearGradient>
        <radialGradient id="di-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="hsl(188 94% 53%)" stopOpacity="0.28" />
          <stop offset="60%" stopColor="hsl(188 94% 53%)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="hsl(188 94% 53%)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="di-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="hsl(188 94% 53%)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="hsl(188 94% 53%)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ---- Ambient wash ------------------------------------------------- */}
      <circle cx="310" cy="270" r="250" fill="url(#di-halo)" />

      {/* ---- Floor disc --------------------------------------------------- */}
      <ellipse cx="310" cy="452" rx="212" ry="62" fill="hsl(188 94% 53%)" opacity="0.07" />
      <ellipse
        cx="310"
        cy="452"
        rx="212"
        ry="62"
        stroke="hsl(188 94% 53%)"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <ellipse cx="310" cy="452" rx="148" ry="42" fill="hsl(188 94% 53%)" opacity="0.05" />

      {/* ---- Connector lines, badge → centre ------------------------------ */}
      <g stroke="hsl(188 94% 53%)" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 6">
        {BADGES.map((b) => (
          <line key={b.label} x1={b.x + 25} y1={b.y + 25} x2="310" y2="250" />
        ))}
      </g>

      {/* ---- Desk --------------------------------------------------------- */}
      <g>
        {/* legs, drawn first so the top overlaps them */}
        <path d="M182 372 h9 v58 h-9 z" fill="hsl(221 40% 15%)" />
        <path d="M429 372 h9 v58 h-9 z" fill="hsl(221 40% 15%)" />
        {/* top face */}
        <path d="M310 320 L474 366 L310 412 L146 366 Z" fill="url(#di-desk)" />
        <path
          d="M310 320 L474 366 L310 412 L146 366 Z"
          stroke="hsl(188 94% 53%)"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        {/* front edge, split so the two faces catch different light */}
        <path d="M146 366 L310 412 L310 426 L146 380 Z" fill="hsl(221 44% 12%)" />
        <path d="M310 412 L474 366 L474 380 L310 426 Z" fill="hsl(221 44% 9%)" />
      </g>

      {/* ---- Monitor ------------------------------------------------------ */}
      <g transform="rotate(-3 396 240)">
        {/* stand */}
        <path d="M388 316 h18 v26 h-18 z" fill="hsl(215 30% 22%)" />
        <ellipse cx="397" cy="344" rx="34" ry="9" fill="hsl(215 32% 18%)" />
        {/* bezel */}
        <rect x="302" y="158" width="190" height="140" rx="10" fill="hsl(215 30% 24%)" />
        <rect x="309" y="165" width="176" height="118" rx="6" fill="url(#di-screen)" />
        {/* code */}
        <g>
          {CODE_ROWS.map((row, r) => {
            let x = 320;
            return row.map((w, i) => {
              const el = (
                <rect
                  key={`${r}-${i}`}
                  x={x}
                  y={177 + r * 17}
                  width={w}
                  height={6}
                  rx="3"
                  fill={
                    i === 0
                      ? 'hsl(265 89% 70%)'
                      : i === 1
                        ? 'hsl(188 94% 53%)'
                        : 'hsl(215 20% 45%)'
                  }
                  opacity={i === 0 ? 0.9 : i === 1 ? 0.75 : 0.5}
                />
              );
              x += w + 8;
              return el;
            });
          })}
        </g>
        {/* cursor block on the last line */}
        <rect x="320" y="279" width="8" height="6" rx="2" fill="hsl(188 94% 53%)" />
        {/* screen light spilling forward */}
        <ellipse cx="397" cy="300" rx="120" ry="26" fill="url(#di-glow)" opacity="0.5" />
      </g>

      {/* ---- Chair -------------------------------------------------------- */}
      <g>
        <path d="M292 424 h10 v34 h-10 z" fill="hsl(215 30% 18%)" />
        <ellipse cx="297" cy="460" rx="42" ry="12" fill="hsl(215 32% 15%)" />
        <rect
          x="228"
          y="268"
          width="26"
          height="132"
          rx="13"
          fill="url(#di-chair)"
          transform="rotate(-6 241 334)"
        />
      </g>

      {/* ---- Developer, seen from behind ---------------------------------- */}
      <g>
        {/* torso */}
        <path
          d="M258 316 q-6 -32 24 -38 h24 q30 6 24 38 l6 62 q-32 10 -84 0 z"
          fill="url(#di-shirt)"
        />
        {/* left arm reaching to the keyboard */}
        <path
          d="M262 306 q-22 14 -22 40 q0 12 14 16 l16 4 q8 -12 -2 -18 l-10 -4 q-2 -18 12 -28 z"
          fill="hsl(265 55% 52%)"
        />
        {/* right arm */}
        <path
          d="M326 306 q22 14 22 40 q0 12 -14 16 l-16 4 q-8 -12 2 -18 l10 -4 q2 -18 -12 -28 z"
          fill="hsl(265 55% 48%)"
        />
        {/* hands */}
        <ellipse cx="272" cy="368" rx="11" ry="8" fill="hsl(28 45% 72%)" />
        <ellipse cx="318" cy="368" rx="11" ry="8" fill="hsl(28 45% 72%)" />
        {/* neck */}
        <path d="M284 268 h22 v22 h-22 z" fill="hsl(28 42% 66%)" />
        {/* head */}
        <circle cx="295" cy="252" r="32" fill="hsl(28 45% 72%)" />
        {/* hair — back of the head, so it covers most of it */}
        <path
          d="M263 250 q0 -34 32 -34 q32 0 32 34 q0 14 -6 22 q-4 -26 -26 -26 q-22 0 -26 26 q-6 -8 -6 -22 z"
          fill="hsl(25 32% 22%)"
        />
        {/* headphone band, a small signal-coloured accent */}
        <path
          d="M266 248 q4 -30 29 -30 q25 0 29 30"
          stroke="hsl(188 94% 53%)"
          strokeOpacity="0.75"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="258" y="242" width="12" height="22" rx="6" fill="hsl(188 94% 53%)" opacity="0.8" />
        <rect x="320" y="242" width="12" height="22" rx="6" fill="hsl(188 94% 53%)" opacity="0.8" />
      </g>

      {/* ---- Desk objects ------------------------------------------------- */}
      <g>
        {/* keyboard */}
        <path d="M248 372 L342 372 L358 388 L232 388 Z" fill="hsl(215 30% 24%)" />
        <path d="M254 375 L336 375 L348 385 L242 385 Z" fill="hsl(215 28% 32%)" opacity="0.7" />
        {/* mouse */}
        <ellipse cx="378" cy="382" rx="12" ry="8" fill="hsl(215 30% 26%)" />
        {/* mug */}
        <rect x="196" y="352" width="20" height="22" rx="4" fill="hsl(188 94% 53%)" opacity="0.8" />
        <path
          d="M216 358 q9 0 9 6 q0 6 -9 6"
          stroke="hsl(188 94% 53%)"
          strokeOpacity="0.8"
          strokeWidth="3"
          fill="none"
        />
        {/* steam */}
        <path
          d="M203 346 q4 -6 0 -12 M210 346 q4 -6 0 -12"
          stroke="hsl(188 94% 53%)"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* ---- Floating tech badges ----------------------------------------- */}
      {BADGES.map((b) => (
        <g
          key={b.label}
          className="animate-float"
          style={{ animationDelay: b.delay, transformOrigin: `${b.x + 25}px ${b.y + 25}px` }}
        >
          <rect
            x={b.x}
            y={b.y}
            width="50"
            height="50"
            rx="14"
            fill={`hsl(${b.hue} / 0.14)`}
            stroke={`hsl(${b.hue} / 0.45)`}
            strokeWidth="1.5"
          />
          <text
            x={b.x + 25}
            y={b.y + 25}
            textAnchor="middle"
            dominantBaseline="central"
            fill={`hsl(${b.hue})`}
            fontSize="16"
            fontWeight="700"
            fontFamily="var(--font-mono), monospace"
          >
            {b.label}
          </text>
        </g>
      ))}

      {/* ---- Drifting particles ------------------------------------------- */}
      <g fill="hsl(188 94% 53%)">
        <circle cx="88" cy="330" r="3" opacity="0.4" className="animate-float" />
        <circle
          cx="546"
          cy="350"
          r="2.5"
          opacity="0.35"
          className="animate-float"
          style={{ animationDelay: '1.4s' }}
        />
        <circle
          cx="170"
          cy="210"
          r="2"
          opacity="0.3"
          className="animate-float"
          style={{ animationDelay: '2.2s' }}
        />
        <circle
          cx="470"
          cy="270"
          r="2"
          opacity="0.3"
          className="animate-float"
          style={{ animationDelay: '0.6s' }}
        />
      </g>
    </svg>
  );
}
