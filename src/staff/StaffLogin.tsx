import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ApiError, login, logout } from "../admin/api";
import { useLang } from "../i18n";
import { useRoleLabel } from "./roleLabel";
import { useSchoolPath } from "../schoolContext";
import { OPEN_LOGIN, openStaffLogin, useStaffRole } from "./staff";

const input = "w-full rounded-md border border-slate-300 px-3 py-2.5 text-base focus:border-brand-600 focus:outline-none";

// Top-bar button: "Staff login", or who is logged in with a logout link.
export function StaffButton() {
  const role = useStaffRole();
  const to = useSchoolPath();
  const { t } = useLang();
  const label = useRoleLabel(role);
  if (!role) {
    return (
      <button type="button" onClick={openStaffLogin} className="rounded-full bg-white/10 px-2.5 py-1 text-white hover:bg-white/20">
        🔐 {t("Staff login", "स्टाफ़ लॉगिन")}
      </button>
    );
  }
  return (
    <span className="flex items-center gap-2">
      <Link to={to("staff")} className="rounded-full bg-accent-500 px-2.5 py-1 font-semibold text-brand-900" title={label}>
        ✏ {t("Staff panel", "स्टाफ़ पैनल")}
      </Link>
      <button type="button" onClick={logout} className="text-white underline">
        {t("Logout", "लॉगआउट")}
      </button>
    </span>
  );
}

// Login dialog; mounted once in the layout and opened from anywhere with openStaffLogin().
export function StaffLoginDialog() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const show = () => {
      setPassword("");
      setError("");
      setOpen(true);
    };
    window.addEventListener(OPEN_LOGIN, show);
    return () => window.removeEventListener(OPEN_LOGIN, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(username.trim(), password);
      setOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Could not log in. Please try again.", "लॉगिन नहीं हुआ, फिर से कोशिश करें।"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="staff-login-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-xl">
        <h2 id="staff-login-title" className="text-lg font-bold text-brand-800">
          🔐 {t("School staff login", "स्कूल स्टाफ़ लॉगिन")}
        </h2>
        <p className="text-sm text-slate-600">
          {t(
            "The Principal and the teacher in charge of the website can add photos, notices, results, teachers and school details.",
            "प्रधानाध्यापक और वेबसाइट प्रभारी शिक्षक फ़ोटो, सूचनाएँ, रिज़ल्ट, शिक्षक और स्कूल की जानकारी जोड़ और बदल सकते हैं।",
          )}
        </p>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{t("Username", "यूज़रनेम")}</span>
          <input autoFocus required autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{t("Password", "पासवर्ड")}</span>
          <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="flex-1 rounded-md bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
            {busy ? t("Logging in…", "लॉगिन हो रहा है…") : t("Log in", "लॉगिन")}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="rounded-md px-4 py-2.5 font-semibold text-slate-600 ring-1 ring-slate-300">
            {t("Cancel", "रद्द")}
          </button>
        </div>
        <p className="text-xs text-slate-500">{t("Forgot your password? Ask the website admin to set a new one.", "पासवर्ड भूल गए? वेबसाइट एडमिन से नया पासवर्ड बनवाएँ।")}</p>
      </form>
    </div>
  );
}

// Shows children only to logged-in staff; others see an optional small login prompt.
export function StaffOnly({ children, prompt }: { children: ReactNode; prompt?: boolean }) {
  const role = useStaffRole();
  const { t } = useLang();
  if (role) return <>{children}</>;
  if (!prompt) return null;
  return (
    <button type="button" onClick={openStaffLogin} className="text-sm font-medium text-slate-500 hover:text-brand-700 hover:underline">
      🔐 {t("School staff? Log in to add or edit", "स्कूल स्टाफ़? जोड़ने या बदलने के लिए लॉगिन करें")}
    </button>
  );
}
