import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "Jan 2025" — used across the experience and education timelines. */
export function formatMonthYear(date?: string | null): string {
  if (!date) return 'Present';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/** "Jan 2024 — Present" */
export function formatDateRange(start: string, end?: string | null): string {
  return `${formatMonthYear(start)} — ${formatMonthYear(end)}`;
}

/** "12 Mar 2026, 14:30" — used in the admin inbox. */
export function formatDateTime(date?: string): string {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Turns a title into the URL slug used by /projects/[slug]. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/** Two-digit section number, e.g. 1 -> "01". */
export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
