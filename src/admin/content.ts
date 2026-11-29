// Site content that staff can change: read from content.json, saved through the admin Worker into the repo.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { SITE_ID } from "../data/schools";
import type { SchoolExtra } from "../types/school";
import { addToPrivateList, ApiError, getPrivateList, postContactPhoto, postContent, postFile, putPrivateList, useStaffUser } from "./api";

export interface SiteContent {
  rev: number;
  updatedAt?: string;
  school?: Partial<SchoolExtra>;
  [list: string]: unknown;
}

interface Identified {
  id: string;
}

const CACHE_KEY = `site-content-${SITE_ID}`;
const CHANGED = "site-content-changed";
const LIVE_MINUTES = 2;
const IMAGE_MAX_PX = 1600;
const IMAGE_QUALITY = 0.82;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

let content: SiteContent = { rev: 0 };
let loaded = false;
let toast: string | null = null;
let toastTimer: number | undefined;
// Files uploaded in this tab, shown from memory until the site redeploys with them.
const previews = new Map<string, string>();

function emit() {
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
}

function setContent(next: SiteContent) {
  content = next;
  try {
    // The editor's own newer copy survives a reload while the site is redeploying.
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    // Ignore: only a convenience.
  }
  emit();
}

export function showToast(text: string) {
  toast = text;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast = null;
    emit();
  }, 6000);
  emit();
}

export function useToast(): string | null {
  return useSyncExternalStore(subscribe, () => toast);
}

function failed(e: unknown) {
  alert(e instanceof ApiError ? e.message : "Could not save. Please try again. / सेव नहीं हुआ, फिर से कोशिश करें।");
}

const savedText = () => `✓ Saved. Everyone sees it in about ${LIVE_MINUTES} minutes. / सेव हो गया, ${LIVE_MINUTES} मिनट में सबको दिखेगा।`;

export async function loadContent(): Promise<void> {
  let fetched: SiteContent | null = null;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}content.json`, { cache: "no-store" });
    if (res.ok) fetched = (await res.json()) as SiteContent;
  } catch {
    // Offline: keep what we have.
  }
  let cached: SiteContent | null = null;
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    cached = raw ? (JSON.parse(raw) as SiteContent) : null;
  } catch {
    cached = null;
  }
  const best = [fetched, cached].filter((c): c is SiteContent => Boolean(c)).sort((a, b) => b.rev - a.rev)[0];
  loaded = true;
  if (best) setContent(best);
  else emit();
}

// False until content.json has been read; editors wait for it so they never save over newer details.
export function useContentLoaded(): boolean {
  return useSyncExternalStore(subscribe, () => loaded);
}

export function useContent(): SiteContent {
  return useSyncExternalStore(subscribe, () => content);
}

function list<T>(name: string): T[] {
  return (content[name] as T[] | undefined) ?? [];
}

// Saves a whole public list; items others added meanwhile are kept by the Worker.
export async function saveContentList<T extends Identified>(name: string, next: T[], what: string): Promise<boolean> {
  try {
    const known = list<Identified>(name).map((i) => i.id);
    const res = await postContent<{ content: SiteContent }>({ lists: { [name]: { items: next, known } }, what });
    setContent(res.content);
    showToast(savedText());
    return true;
  } catch (e) {
    failed(e);
    return false;
  }
}

export async function saveSchoolDetails(changes: Partial<SchoolExtra>, what: string): Promise<boolean> {
  try {
    const res = await postContent<{ content: SiteContent }>({ school: changes, what });
    setContent(res.content);
    showToast(savedText());
    return true;
  } catch (e) {
    failed(e);
    return false;
  }
}

export function useContentList<T extends Identified>(name: string): [T[], (next: T[], what?: string) => Promise<boolean>] {
  const c = useContent();
  const items = (c[name] as T[] | undefined) ?? [];
  const save = useCallback((next: T[], what = `Update ${name}`) => saveContentList(name, next, what), [name]);
  return [items, save];
}

// Shrinks large photos before upload so pages stay fast on mobile data.
function shrinkImage(file: File, alwaysJpeg = false): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, IMAGE_MAX_PX / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => resolve(b && (alwaysJpeg || b.size < file.size) ? b : file), "image/jpeg", IMAGE_QUALITY);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// Saves a visitor's contact-form photo for 30 days and returns its private link.
export async function uploadContactPhoto(file: File): Promise<string> {
  const { url } = await postContactPhoto(await toBase64(await shrinkImage(file, true)));
  return url;
}

export interface UploadedFile {
  path: string;
  type: string;
  size: number;
}

// Uploads one file into the repo; returns its site path (content/files/…), or null on failure.
export async function uploadFile(file: File): Promise<UploadedFile | null> {
  try {
    const isPhoto = /^image\/(jpeg|png|webp)$/.test(file.type);
    const blob = isPhoto ? await shrinkImage(file) : file;
    if (blob.size > MAX_FILE_BYTES) throw new ApiError("File is larger than 5 MB. Please use a smaller file. / फ़ाइल 5 MB से बड़ी है।");
    const name = isPhoto && blob !== file ? file.name.replace(/\.\w+$/, "") + ".jpg" : file.name;
    const { path } = await postFile(name, await toBase64(blob));
    previews.set(path, URL.createObjectURL(blob));
    return { path, type: blob.type || file.type, size: blob.size };
  } catch (e) {
    failed(e);
    return null;
  }
}

export function fileUrl(path: string): string {
  return previews.get(path) ?? `${import.meta.env.BASE_URL}${path}`;
}

// Private list (visitors' questions, scheme-alert sign-ups): only logged-in staff can read it.
export function usePrivateList<T extends Identified>(name: string): [T[], (next: T[]) => Promise<boolean>] {
  const user = useStaffUser();
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    let live = true;
    getPrivateList<T>(name).then(
      (r) => live && setItems(r.items),
      () => live && setItems([]),
    );
    return () => {
      live = false;
    };
  }, [name, user]);
  const save = useCallback(
    async (next: T[]) => {
      try {
        const r = await putPrivateList<T>(name, next, items.map((i) => i.id));
        setItems(r.items);
        return true;
      } catch (e) {
        failed(e);
        return false;
      }
    },
    [name, items],
  );
  return [items, save];
}

// Lets any visitor add to a private list (a question, a scheme-alert sign-up).
export async function addPrivate<T>(name: string, item: T): Promise<boolean> {
  try {
    await addToPrivateList(name, item);
    return true;
  } catch (e) {
    failed(e);
    return false;
  }
}
