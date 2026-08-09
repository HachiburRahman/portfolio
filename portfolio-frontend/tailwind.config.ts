import type { Config } from 'tailwindcss';

const config: Config = {
  // The site is dark-only, so there is no `dark:` variant to switch — the
  // tokens in globals.css are already the dark set.
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', md: '3.5rem', lg: '5rem' },
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        /** One step above the page — alternating section bands. */
        elevated: 'hsl(var(--elevated))',
        /** Two steps above — cards, chips, inputs. */
        surface: 'hsl(var(--surface))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        success: 'hsl(var(--success))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        /** Alias for the cyan accent, used by `text-signal` / `bg-signal`. */
        signal: 'hsl(var(--signal))',
      },
      borderRadius: {
        '2xl': 'var(--radius)',
        xl: 'calc(var(--radius) - 0.25rem)',
        lg: 'calc(var(--radius) - 0.5rem)',
        md: 'calc(var(--radius) - 0.625rem)',
        sm: 'calc(var(--radius) - 0.75rem)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        // Hero display sizes. Tight leading is what stops a heavy weight from
        // reading as a wall.
        'display-sm': ['clamp(2rem, 5vw, 2.75rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        display: ['clamp(2.5rem, 7vw, 4rem)', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
        'display-lg': [
          'clamp(3rem, 9vw, 5.25rem)',
          { lineHeight: '1', letterSpacing: '-0.03em' },
        ],
        label: ['0.6875rem', { lineHeight: '1', letterSpacing: '0.14em' }],
      },
      boxShadow: {
        // The card shadow from the reference: a deep drop plus a one-pixel
        // inner highlight that gives the panel an edge against the background.
        soft: '0 4px 32px 0 rgba(0, 0, 0, 0.6), inset 0 1px 0 0 rgba(255, 255, 255, 0.04)',
        glow: '0 8px 48px rgba(0, 0, 0, 0.5), 0 0 20px rgba(34, 211, 238, 0.06)',
      },
      maxWidth: {
        measure: '70ch',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        // The track holds two identical copies of the row, so travelling
        // exactly half its width lands on the start of the second copy — which
        // is why the loop has no visible seam.
        marquee: {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        float: 'float 6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        marquee: 'marquee var(--marquee-duration, 34s) linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
