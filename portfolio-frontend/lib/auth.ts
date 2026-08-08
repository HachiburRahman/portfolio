'use client';

import { getMe, login as apiLogin, logout as apiLogout } from './api';
import type { AdminUser } from '@/types';

/**
 * Client-side session helpers.
 *
 * The JWT lives in an HTTP-only cookie set by the API and is deliberately
 * unreadable from JavaScript, so "is there a session?" can only be answered by
 * asking the API. `checkSession()` is what the dashboard layout calls on mount.
 */

export async function checkSession(): Promise<AdminUser | null> {
  try {
    return await getMe();
  } catch {
    return null;
  }
}

export async function signIn(email: string, password: string): Promise<AdminUser> {
  return apiLogin(email, password);
}

export async function signOut(): Promise<void> {
  try {
    await apiLogout();
  } catch {
    /* clearing the cookie server-side is best-effort */
  }
}
