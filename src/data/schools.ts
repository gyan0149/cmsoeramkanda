// School data for this website (source: HM contact list).
import type { School, SchoolBase, SchoolExtra } from "../types/school";

// The school this website belongs to; SITE_ID is also its GitHub repo and domain name.
export const SITE_ID = "cmsoeramkanda";
export const SITE_UDISE = "20010101101";

export const SCHOOL_LIST: SchoolBase[] = [
  { slNo: 24, udise: "20010101101", district: "Garhwa", block: "Ramkanda", name: "CM SoE GOVT UPG +2 HS RAMKANDA", classFrom: 1, classTo: 12, hmName: "Harsh Jyoti Kumar Shukla", hmPhone: "9936153713" },
];

const EXTRAS: Record<string, SchoolExtra> = {
  "20010101101": { village: "Ramkanda", villageHi: "रमकंडा", pinCode: "822125" },
};

export const SCHOOLS: School[] = SCHOOL_LIST.map((s) => ({ ...s, ...EXTRAS[s.udise] }));

const BY_UDISE = new Map(SCHOOLS.map((s) => [s.udise, s]));

export function getSchool(udise: string | undefined): School | undefined {
  return udise ? BY_UDISE.get(udise) : undefined;
}

export function classesLabel(s: School): string {
  return `Class ${s.classFrom} to ${s.classTo}`;
}

export function schoolLevel(s: School): string {
  return s.classTo >= 12 ? "Senior Secondary (up to Class 12)" : "Secondary (up to Class 10)";
}

export function schoolAddress(s: School): string {
  const parts = [s.village, `Block ${s.block}`, `District ${s.district}`, "Jharkhand"].filter(Boolean);
  return parts.join(", ") + (s.pinCode ? ` – ${s.pinCode}` : "");
}

export function schoolAddressHi(s: School): string {
  const parts = [s.village, `प्रखंड ${s.block}`, `ज़िला ${s.district}`, "झारखंड"].filter(Boolean);
  return parts.join(", ") + (s.pinCode ? ` – ${s.pinCode}` : "");
}

export function principalLabel(s: School): string {
  return s.hmName ?? "Headmaster";
}

export function displayPhone(phone: string): string {
  return `${phone.slice(0, 5)} ${phone.slice(5)}`;
}

export function mapQuery(s: School): string {
  return s.coords ? `${s.coords.lat},${s.coords.lng}` : `${s.name}, ${s.block}, ${s.district}, Jharkhand`;
}

export function mapEmbedUrl(s: School): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(mapQuery(s))}&z=${s.coords ? 15 : 13}&output=embed`;
}

export function mapLink(s: School): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(s))}`;
}

export function imageUrl(file: string): string {
  return `${import.meta.env.BASE_URL}images/${file}`;
}
