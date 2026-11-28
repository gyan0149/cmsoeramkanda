// School uploads (notices, results, downloads, photos): listed in content.json, files in content/files/.
import { useMemo } from "react";
import { fileUrl, saveContentList, uploadFile, useContent } from "../admin/content";

export type UploadKind = "notice" | "result" | "download" | "photo";

export interface UploadItem {
  id: string;
  kind: UploadKind;
  title: string;
  date: string; // YYYY-MM-DD
  details?: string;
  // Site path of the file, e.g. content/files/<id>.pdf.
  file?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  createdAt: number;
}

const LIST = "uploads";

function current(content: Record<string, unknown>): UploadItem[] {
  return (content[LIST] as UploadItem[] | undefined) ?? [];
}

// Uploads the file (if any), then adds the item; returns false when either step fails.
export async function addUpload(
  items: UploadItem[],
  item: Omit<UploadItem, "id" | "createdAt" | "file" | "fileType" | "fileSize">,
  file?: File,
): Promise<boolean> {
  const uploaded = file ? await uploadFile(file) : null;
  if (file && !uploaded) return false;
  const next: UploadItem = {
    ...item,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    ...(uploaded ? { file: uploaded.path, fileType: uploaded.type, fileSize: uploaded.size } : {}),
  };
  return saveContentList(LIST, [...items, next], `Add ${item.kind}: ${item.title}`);
}

export function deleteUpload(items: UploadItem[], id: string): Promise<boolean> {
  const item = items.find((i) => i.id === id);
  return saveContentList(LIST, items.filter((i) => i.id !== id), `Delete ${item?.kind ?? "item"}: ${item?.title ?? id}`);
}

// All uploads of this site (newest first), optionally of one kind.
export function useUploads(kind?: UploadKind): UploadItem[] {
  const content = useContent();
  return useMemo(
    () =>
      current(content)
        .filter((i) => !kind || i.kind === kind)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [content, kind],
  );
}

export function useAllUploads(): UploadItem[] {
  return current(useContent());
}

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function fileSize(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function itemFileUrl(item: UploadItem): string | undefined {
  return item.file ? fileUrl(item.file) : undefined;
}
