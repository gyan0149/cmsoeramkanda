import type { Category } from "./schemes";
import { usePrivateList } from "../admin/content";

// A parent who asked for scheme alerts for their child.
export interface AlertSubscriber {
  id: string;
  student: string;
  cls: number;
  girl: boolean;
  cat: Category;
  parent: string;
  phone: string; // 10-digit mobile
  createdAt: number;
}

export interface AlertSent {
  id: string;
  schemeId: string;
  subscriberId: string;
  at: number;
}

// Parents' phone numbers stay private (Worker KV); only logged-in staff can read them.
export function useSubscribers() {
  return usePrivateList<AlertSubscriber>("subscribers");
}

export function useSentLog() {
  return usePrivateList<AlertSent>("sent");
}
