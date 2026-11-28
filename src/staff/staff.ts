// Staff login state; the login itself is checked by the school-admin Worker (see src/admin/api.ts).
import { useStaffUser, type StaffRole } from "../admin/api";

export type { StaffRole };

export const OPEN_LOGIN = "staff-open-login";

export function useStaffRole(): StaffRole | null {
  return useStaffUser()?.role ?? null;
}

export function openStaffLogin(): void {
  window.dispatchEvent(new Event(OPEN_LOGIN));
}
