// Staff login state; the login itself is checked by the school-admin Worker (see src/admin/api.ts).
import { useStaffUser, type StaffRole } from "../admin/api";

export type { StaffRole };

export const OPEN_LOGIN = "staff-open-login";

// Null until the user has set their own password (see SetOwnPasswordDialog).
export function useStaffRole(): StaffRole | null {
  const user = useStaffUser();
  return user && !user.mustChange ? user.role : null;
}

export function openStaffLogin(): void {
  window.dispatchEvent(new Event(OPEN_LOGIN));
}
