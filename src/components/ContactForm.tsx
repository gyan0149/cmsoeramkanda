// Visitor message form: it opens WhatsApp with the message ready to send to the school's phone number.
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { ApiError } from "../admin/api";
import { uploadContactPhoto } from "../admin/content";
import { useLang } from "../i18n";
import { useSchool } from "../schoolContext";

const input = "w-full rounded-md border border-slate-300 px-3 py-2.5 text-base focus:border-brand-600 focus:outline-none";
const MAX_PHOTO_MB = 10;

export function ContactForm() {
  const { t } = useLang();
  const school = useSchool();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function choose(file: File | undefined) {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t("Please choose a photo (image file).", "कृपया फ़ोटो (इमेज फ़ाइल) चुनें।"));
      return;
    }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      setError(t(`The photo is larger than ${MAX_PHOTO_MB} MB.`, `फ़ोटो ${MAX_PHOTO_MB} MB से बड़ी है।`));
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview("");
    if (fileInput.current) fileInput.current.value = "";
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files[0]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (mobile && !/^[6-9]\d{9}$/.test(mobile)) {
      setError(t("Please write a 10-digit mobile number.", "कृपया 10 अंकों का मोबाइल नंबर लिखें।"));
      return;
    }
    setError("");
    // Open the tab now: browsers block a new tab that opens after a wait.
    const tab = window.open("", "_blank");
    setBusy(true);
    try {
      const photoUrl = photo ? await uploadContactPhoto(photo) : "";
      const text = [
        `Message from the website ${location.hostname}`,
        `Name: ${name}`,
        mobile && `Mobile: +91 ${mobile}`,
        `Message: ${message}`,
        photoUrl && `Photo: ${photoUrl}`,
      ]
        .filter(Boolean)
        .join("\n");
      const link = `https://wa.me/91${school.hmPhone}?text=${encodeURIComponent(text)}`;
      if (tab) tab.location.href = link;
      else location.href = link;
      setName("");
      setMobile("");
      setMessage("");
      removePhoto();
    } catch (err) {
      tab?.close();
      setError(err instanceof ApiError ? err.message : t("Could not send the photo. Please try again.", "फ़ोटो नहीं भेजी जा सकी। फिर से कोशिश करें।"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid max-w-2xl gap-4">
      <p className="text-slate-600">{t("Send us a message if you need help or want to give feedback.", "मदद चाहिए या सुझाव देना है, तो हमें संदेश भेजें।")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          {t("Your name", "आपका नाम")} *
          <input required maxLength={80} className={input} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          {t("Mobile number", "मोबाइल नंबर")}
          <span className="flex">
            <span className="flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-slate-600">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="98765 43210"
              className={`${input} rounded-l-none`}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
            />
          </span>
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-slate-700">
        {t("Message", "संदेश")} *
        <textarea required rows={5} maxLength={1500} className={input} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>

      {preview ? (
        <div className="flex items-center gap-3 rounded-md border border-slate-200 p-3">
          <img src={preview} alt="" className="h-20 w-20 rounded object-cover" />
          <span className="flex-1 truncate text-sm text-slate-600">{photo?.name}</span>
          <button type="button" onClick={removePhoto} className="rounded-md px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
            {t("Remove", "हटाएँ")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`rounded-md border-2 border-dashed p-6 text-center text-slate-500 transition ${dragging ? "border-brand-600 bg-brand-50" : "border-slate-300 hover:border-brand-600 hover:bg-slate-50"}`}
        >
          📷 {t("Click or drag a photo here to attach it (optional)", "फ़ोटो जोड़ने के लिए यहाँ क्लिक करें या खींचकर लाएँ (वैकल्पिक)")}
        </button>
      )}
      <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => choose(e.target.files?.[0])} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-slate-500">{t("We use your number only to reply to your message.", "आपका नंबर केवल आपके संदेश का जवाब देने के लिए इस्तेमाल होगा।")}</p>
      <button type="submit" disabled={busy} className="justify-self-start rounded-md bg-[#25D366] px-6 py-3 font-semibold text-white hover:bg-[#1ebe5b] disabled:opacity-60">
        {busy ? t("Please wait…", "कृपया रुकें…") : t("Send on WhatsApp", "WhatsApp पर भेजें")}
      </button>
    </form>
  );
}
