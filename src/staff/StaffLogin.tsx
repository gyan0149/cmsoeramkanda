import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ApiError, forgotPassword, login, logout, useStaffUser } from "../admin/api";
import { ChangePasswordForm } from "./ChangePasswordForm";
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
  // "forgot": ask for the email to send a reset link to; "sent": link sent.
  const [mode, setMode] = useState<"login" | "forgot" | "sent">("login");

  useEffect(() => {
    const show = () => {
      setPassword("");
      setError("");
      setMode("login");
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
      if (mode === "forgot") {
        await forgotPassword(username.trim());
        setMode("sent");
        return;
      }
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
        {mode === "sent" ? (
          <p className="rounded-md bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">
            {t(
              "If this email has a staff login, we have sent it a link to set a new password. Check the inbox and the spam folder. The link works for 30 minutes.",
              "अगर इस ईमेल का स्टाफ़ लॉगिन है, तो उस पर नया पासवर्ड बनाने का लिंक भेज दिया गया है। इनबॉक्स और स्पैम फ़ोल्डर देखें। लिंक 30 मिनट तक काम करेगा।",
            )}
          </p>
        ) : (
          <>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">{t("Email", "ईमेल")}</span>
              <input autoFocus required type="email" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} className={input} />
            </label>
            {mode === "login" && (
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">{t("Password", "पासवर्ड")}</span>
                <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
              </label>
            )}
          </>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          {mode !== "sent" && (
            <button type="submit" disabled={busy} className="flex-1 rounded-md bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
              {mode === "forgot"
                ? busy ? t("Sending…", "भेजा जा रहा है…") : t("Send reset link", "रीसेट लिंक भेजें")
                : busy ? t("Logging in…", "लॉगिन हो रहा है…") : t("Log in", "लॉगिन")}
            </button>
          )}
          <button type="button" onClick={() => setOpen(false)} className="rounded-md px-4 py-2.5 font-semibold text-slate-600 ring-1 ring-slate-300">
            {mode === "sent" ? t("Close", "बंद करें") : t("Cancel", "रद्द")}
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setError("");
            setMode(mode === "login" ? "forgot" : "login");
          }}
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          {mode === "login" ? t("Forgot password?", "पासवर्ड भूल गए?") : t("Back to login", "लॉगिन पर वापस जाएँ")}
        </button>
      </form>
    </div>
  );
}

// Shown after login with a temporary password: the user must choose their own before editing.
export function SetOwnPasswordDialog() {
  const user = useStaffUser();
  const { t } = useLang();
  if (!user?.mustChange) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="set-password-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl">
        <h2 id="set-password-title" className="text-lg font-bold text-brand-800">
          🔑 {t("Set your own password", "अपना पासवर्ड बनाएँ")}
        </h2>
        <p className="text-sm text-slate-600">
          {t(
            `Welcome, ${user.name}. You logged in with a temporary password. Type it once more, then choose your own password.`,
            `स्वागत है, ${user.name}। आपने अस्थायी पासवर्ड से लॉगिन किया है। उसे एक बार फिर लिखें, फिर अपना पासवर्ड चुनें।`,
          )}
        </p>
        <ChangePasswordForm />
        <button type="button" onClick={logout} className="text-sm text-slate-500 underline">
          {t("Log out", "लॉगआउट")}
        </button>
      </div>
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
