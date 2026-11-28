import { useState, type FormEvent } from "react";
import { ApiError, changePassword } from "../admin/api";
import { useLang } from "../i18n";

const input = "w-full rounded-md border border-slate-300 px-3 py-2.5 text-base focus:border-brand-600 focus:outline-none";
const MIN_LENGTH = 8;

export function ChangePasswordForm() {
  const { t } = useLang();
  const [oldPassword, setOld] = useState("");
  const [newPassword, setNew] = useState("");
  const [again, setAgain] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (newPassword !== again) {
      setMessage({ ok: false, text: t("The new passwords do not match.", "नए पासवर्ड मेल नहीं खाते।") });
      return;
    }
    setBusy(true);
    try {
      await changePassword(oldPassword, newPassword);
      setOld("");
      setNew("");
      setAgain("");
      setMessage({ ok: true, text: t("Password changed.", "पासवर्ड बदल गया।") });
    } catch (err) {
      setMessage({ ok: false, text: err instanceof ApiError ? err.message : t("Could not change the password.", "पासवर्ड नहीं बदला।") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid max-w-md gap-3">
      <input required type="password" autoComplete="current-password" placeholder={t("Current password", "अभी का पासवर्ड")} value={oldPassword} onChange={(e) => setOld(e.target.value)} className={input} />
      <input required type="password" autoComplete="new-password" minLength={MIN_LENGTH} placeholder={t(`New password (at least ${MIN_LENGTH} characters)`, `नया पासवर्ड (कम से कम ${MIN_LENGTH} अक्षर)`)} value={newPassword} onChange={(e) => setNew(e.target.value)} className={input} />
      <input required type="password" autoComplete="new-password" minLength={MIN_LENGTH} placeholder={t("New password again", "नया पासवर्ड दोबारा")} value={again} onChange={(e) => setAgain(e.target.value)} className={input} />
      {message && <p className={`text-sm ${message.ok ? "text-green-700" : "text-red-600"}`}>{message.text}</p>}
      <button type="submit" disabled={busy} className="justify-self-start rounded-md bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
        {t("Change password", "पासवर्ड बदलें")}
      </button>
    </form>
  );
}
