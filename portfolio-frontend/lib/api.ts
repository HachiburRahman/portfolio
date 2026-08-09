import type {
  About,
  AdminUser,
  Certification,
  Education,
  Experience,
  Message,
  Project,
  Resume,
  Skill,
  SocialLink,
  UploadedFile,
} from '@/types';
import { siteConfig } from '@/lib/site';

/**
 * Typed API client.
 *
 * One place that knows the API base URL, JSON handling, and credentials. Every
 * read and write goes to the Express service, which is the only thing that
 * talks to MongoDB Atlas — nothing is stored in the browser.
 *
 * Server components call this for public reads; dashboard client components
 * call it for writes, and the HTTP-only JWT cookie travels with every request
 * because of `credentials: 'include'`.
 */

const API = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');

if (!API && process.env.NODE_ENV !== 'production') {
  console.warn(
    '[api] NEXT_PUBLIC_API_URL is not set. Copy .env.example to .env.local and ' +
      'point it at the backend (http://localhost:5000 in development).',
  );
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(path: string, opts: RequestInit = {}): Promise<T> {
  if (!API) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not configured', 0);
  }

  const isWrite = Boolean(opts.method) && opts.method !== 'GET';
  // A multipart body carries its own `multipart/form-data; boundary=…` header.
  // Setting Content-Type ourselves would overwrite it, drop the boundary, and
  // the server would parse zero files out of a perfectly good request.
  const isMultipart = typeof FormData !== 'undefined' && opts.body instanceof FormData;

  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      ...(isMultipart ? {} : { 'Content-Type': 'application/json' }),
      ...opts.headers,
    },
    credentials: 'include', // send the HTTP-only JWT cookie
    // ISR: public content refreshes every 60s. Writes always hit the network.
    ...(isWrite ? { cache: 'no-store' as const } : { next: { revalidate: 60 } }),
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return null as T;
  return (await res.json()) as T;
}

const post = <T>(path: string, body: unknown) =>
  apiFetch<T>(path, { method: 'POST', body: JSON.stringify(body) });
const put = <T>(path: string, body: unknown) =>
  apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(body) });
const del = <T>(path: string) => apiFetch<T>(path, { method: 'DELETE' });

/* -------------------------------------------------------------------------- */
/* Auth                                                                       */
/* -------------------------------------------------------------------------- */

export const login = (email: string, password: string) =>
  post<AdminUser>('/api/auth/login', { email, password });
export const logout = () => post<{ message: string }>('/api/auth/logout', {});
export const getMe = () => apiFetch<AdminUser>('/api/auth/me', { cache: 'no-store' });

/* -------------------------------------------------------------------------- */
/* Public reads                                                               */
/* -------------------------------------------------------------------------- */

export const getProjects = () => apiFetch<Project[]>('/api/projects');
export const getProject = (slug: string) => apiFetch<Project | null>(`/api/projects/${slug}`);
export const getSkills = () => apiFetch<Skill[]>('/api/skills');
export const getExperience = () => apiFetch<Experience[]>('/api/experience');
export const getEducation = () => apiFetch<Education[]>('/api/education');
export const getCertifications = () => apiFetch<Certification[]>('/api/certifications');
export const getSocialLinks = () => apiFetch<SocialLink[]>('/api/social');
export const getAbout = () => apiFetch<About>('/api/about');
export const getResume = () => apiFetch<Resume>('/api/resume');

/* -------------------------------------------------------------------------- */
/* Messages                                                                   */
/* -------------------------------------------------------------------------- */

export const sendMessage = (payload: { name: string; email: string; message: string }) =>
  post<Message>('/api/messages', payload);
export const getMessages = () => apiFetch<Message[]>('/api/messages', { cache: 'no-store' });
export const markMessageRead = (id: string) => put<Message>(`/api/messages/${id}/read`, {});
export const deleteMessage = (id: string) => del<{ ok: true }>(`/api/messages/${id}`);

/* -------------------------------------------------------------------------- */
/* Admin writes — every list resource shares the same five-route shape         */
/* -------------------------------------------------------------------------- */

export const createItem = <T>(resource: string, body: Partial<T>) =>
  post<T>(`/api/${resource}`, body);
export const updateItem = <T>(resource: string, id: string, body: Partial<T>) =>
  put<T>(`/api/${resource}/${id}`, body);
export const deleteItem = (resource: string, id: string) =>
  del<{ ok: true }>(`/api/${resource}/${id}`);
export const listItems = <T>(resource: string) =>
  apiFetch<T[]>(`/api/${resource}`, { cache: 'no-store' });

export const updateAbout = (body: Partial<About>) => put<About>('/api/about', body);
export const updateResume = (body: Partial<Resume>) => put<Resume>('/api/resume', body);

/* -------------------------------------------------------------------------- */
/* Uploads                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Send one or many files to the API, which stores the bytes in Atlas and
 * returns the paths to save on the document.
 */
export const uploadFiles = (files: File[]) => {
  const form = new FormData();
  for (const file of files) form.append('files', file);
  return apiFetch<UploadedFile[]>('/api/uploads', { method: 'POST', body: form });
};

export const listUploads = () => apiFetch<UploadedFile[]>('/api/uploads', { cache: 'no-store' });
export const deleteUpload = (id: string) => del<{ ok: true }>(`/api/uploads/${id}`);

/**
 * Resolve a stored media value to something a browser can load.
 *
 * Uploads are stored as the relative `/api/uploads/<id>` so the API host is
 * never baked into the database — moving the backend is an env var change, not
 * a migration. Anything else (a `/public` path, an external https URL) is
 * already loadable and passes straight through.
 */
export function mediaUrl(src?: string | null): string {
  if (!src) return '';
  if (src.startsWith('/api/uploads/')) return `${API}${src}`;
  return src;
}

/**
 * Same, but always fully qualified.
 *
 * Open Graph tags and JSON-LD are read by crawlers that have no page to resolve
 * a relative path against — a bare `/api/uploads/…` in an og:image is simply
 * ignored, and the link preview falls back to nothing.
 */
export function absoluteMediaUrl(src?: string | null): string {
  const resolved = mediaUrl(src);
  if (!resolved) return '';
  if (/^https?:\/\//i.test(resolved)) return resolved;
  return `${siteConfig.url}${resolved.startsWith('/') ? '' : '/'}${resolved}`;
}

/* -------------------------------------------------------------------------- */
/* Resilient wrapper for public pages                                         */
/* -------------------------------------------------------------------------- */

/**
 * The portfolio should render even if one collection fails or the API is
 * briefly down — a missing skills list is not a reason to 500 the home page.
 */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    const value = await fn();
    return (value ?? fallback) as T;
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[api] falling back:', (err as Error).message);
    }
    return fallback;
  }
}
