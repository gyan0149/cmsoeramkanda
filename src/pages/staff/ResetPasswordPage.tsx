// Opened from the password-reset email: the user sets a new password with the one-time token.
import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ApiError, resetPassword } from "../../admin/api";
import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { PageBody, Section } from "../../components/ui";
import { useLang } from "../../i18n";
import { openStaffLogin } from "../../staff/staff";

const input = "w-full rounded-md border border-slate-300 px-3 py-2.5 text-base focus:border-brand-600 focus:outline-none";
const MIN_LENGTH = 8;

export function ResetPasswordPage() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== again) {
      setError(t("The passwords do not match.", "पासवर्ड मेल नहीं खाते।"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("Could not set the password.", "पासवर्ड नहीं बना।"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SchoolPageHeader title={t("Set a new password", "नया पासवर्ड बनाएँ")} subtitle={t("Staff login", "स्टाफ़ लॉगिन")} />
      <PageBody>
        <Section title={t("New password", "नया पासवर्ड")}>
          {!token ? (
            <p className="text-red-600">{t("This link is not complete. Please open the link from the email again.", "यह लिंक अधूरा है। ईमेल वाला लिंक फिर से खोलें।")}</p>
          ) : done ? (
            <div className="space-y-3">
              <p className="rounded-md bg-green-50 p-3 text-green-800 ring-1 ring-green-200">{t("Your new password is set.", "आपका नया पासवर्ड बन गया है।")}</p>
              <button type="button" onClick={openStaffLogin} className="rounded-md bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800">
                🔐 {t("Log in now", "अब लॉगिन करें")}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid max-w-md gap-3">
              <input required type="password" autoComplete="new-password" minLength={MIN_LENGTH} placeholder={t(`New password (at least ${MIN_LENGTH} characters)`, `नया पासवर्ड (कम से कम ${MIN_LENGTH} अक्षर)`)} value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
              <input required type="password" autoComplete="new-password" minLength={MIN_LENGTH} placeholder={t("New password again", "नया पासवर्ड दोबारा")} value={again} onChange={(e) => setAgain(e.target.value)} className={input} />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={busy} className="justify-self-start rounded-md bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
                {busy ? t("Saving…", "सेव हो रहा है…") : t("Set password", "पासवर्ड बनाएँ")}
              </button>
            </form>
          )}
        </Section>
      </PageBody>
    </>
  );
}
