// Talks to the school-admin Cloudflare Worker (logins, saving content, private lists).
import { useSyncExternalStore } from "react";
import { SITE_ID } from "../data/schools";

const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export type StaffRole = "admin" | "principal" | "incharge";

export interface StaffUser {
  username: string;
  name: string;
  role: StaffRole;
  // True while the user still has the temporary password from the admin.
  mustChange?: boolean;
}

interface StoredSession {
  token: string;
  user: StaffUser;
}

const SESSION_KEY = `staff-session-${SITE_ID}`;
const CHANGED = "staff-session-changed";

function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

let current = readSession();

function setSession(s: StoredSession | null): void {
  current = s;
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Private mode: the login lasts until the tab closes.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
}

export function useStaffUser(): StaffUser | null {
  return useSyncExternalStore(subscribe, () => current?.user ?? null);
}

export function staffUser(): StaffUser | null {
  return current?.user ?? null;
}

export class ApiError extends Error {}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (!ADMIN_URL) throw new ApiError("Staff login is not set up yet (VITE_ADMIN_URL is missing).");
  let res: Response;
  try {
    res = await fetch(`${ADMIN_URL}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(current ? { Authorization: `Bearer ${current.token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("No internet connection. Please try again. / इंटरनेट नहीं है, फिर से कोशिश करें।");
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (res.status === 401 && current) setSession(null);
  if (!res.ok) throw new ApiError(data.error ?? `Error ${res.status}`);
  return data;
}

export async function login(username: string, password: string): Promise<StaffUser> {
  const data = await call<StoredSession>("POST", "/login", { site: SITE_ID, username, password });
  setSession(data);
  return data.user;
}

export function logout(): void {
  setSession(null);
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await call("POST", "/password", { site: SITE_ID, oldPassword, newPassword });
  if (current?.user.mustChange) setSession({ ...current, user: { ...current.user, mustChange: false } });
}

// Emails a reset link if this email has a login; the answer is the same either way.
export function forgotPassword(email: string): Promise<unknown> {
  return call("POST", "/forgot", { site: SITE_ID, username: email });
}

export function resetPassword(token: string, newPassword: string): Promise<unknown> {
  return call("POST", "/reset", { site: SITE_ID, token, newPassword });
}

export function postContent<T>(body: Record<string, unknown>): Promise<T> {
  return call<T>("POST", "/content", { site: SITE_ID, ...body });
}

export function postFile(name: string, data: string): Promise<{ path: string }> {
  return call("POST", "/file", { site: SITE_ID, name, data });
}

export function postContactPhoto(data: string): Promise<{ url: string }> {
  return call("POST", "/photo", { site: SITE_ID, data });
}

export function getPrivateList<T>(name: string): Promise<{ items: T[] }> {
  return call("GET", `/list?site=${SITE_ID}&name=${name}`);
}

export function putPrivateList<T>(name: string, items: T[], known: string[]): Promise<{ items: T[] }> {
  return call("PUT", "/list", { site: SITE_ID, name, items, known });
}

export function addToPrivateList<T>(name: string, item: T): Promise<{ item: T }> {
  return call("POST", "/add", { site: SITE_ID, name, item });
}
