import { useStaffUser } from "../admin/api";
import { useLang } from "../i18n";
import type { StaffRole } from "./staff";

export function useRoleLabel(role: StaffRole | null): string {
  const user = useStaffUser();
  const { t } = useLang();
  const title =
    role === "principal" ? t("Principal", "प्रधानाध्यापक") : role === "admin" ? t("Website admin", "वेबसाइट एडमिन") : t("Website in-charge", "वेबसाइट प्रभारी");
  return user ? `${user.name} (${title})` : title;
}
