import { flatNavItems } from "./navigation";
import { SITE_ID, imageUrl, schoolAddress } from "./data/schools";
import type { School } from "./types/school";

// Live address of the site; pages are served with a trailing slash.
export const SITE_URL = `https://${SITE_ID}.in`;

function titleCase(s: string): string {
  return s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bCm\b/g, "CM").replace(/\bSoe\b/g, "SoE").replace(/\bHs\b/g, "HS").replace(/\bUpg\b/g, "UPG").replace(/\(raj\)/i, "(Raj)");
}

// Names people type into Google for this school.
export function schoolNames(s: School) {
  const place = s.village ?? s.block;
  const placeHi = s.villageHi ?? place;
  return {
    short: `CM SoE ${place}`,
    long: `CM School of Excellence ${place}`,
    official: titleCase(s.name),
    hindi: `सीएम स्कूल ऑफ एक्सीलेंस ${placeHi}`,
    hindiShort: `सीएम एसओई ${placeHi}`,
  };
}

// Pages whose menu entry has a different path (or none).
const EXTRA_LABELS: Record<string, string> = { infrastructure: "Infrastructure", staff: "Staff Corner", schemes: "Welfare Schemes", ai: "AI Help" };

function pageLabel(path: string): string | undefined {
  return flatNavItems.find((item) => item.path === path)?.label ?? EXTRA_LABELS[path];
}

export function pageUrl(path: string): string {
  return path ? `${SITE_URL}/${path}/` : `${SITE_URL}/`;
}

export function pageMeta(s: School, path: string) {
  const n = schoolNames(s);
  const where = `${s.block}, ${s.district}, Jharkhand`;
  const label = pageLabel(path);
  const title = path && label ? `${label} | ${n.short} – ${n.official}` : `${n.short} – Official Website | ${n.official}, ${s.district}`;
  const description = path && label
    ? `${label} of ${n.official} (${n.long}), ${where}. U-DISE ${s.udise}.`
    : `Official website of ${n.official} (${n.long}, ${n.hindi}), ${where}. U-DISE ${s.udise}. Teachers, admissions, results, notices, photos and contact.`;
  return { title, description, url: pageUrl(path) };
}

// School details in the schema.org format that Google reads.
export function schoolJsonLd(s: School) {
  const n = schoolNames(s);
  const photo = s.bannerPhoto ? `${SITE_URL}${imageUrl(s.bannerPhoto)}` : undefined;
  return {
    "@context": "https://schema.org",
    "@type": ["School", "EducationalOrganization"],
    "@id": `${SITE_URL}/#school`,
    name: n.official,
    alternateName: [n.short, n.long, n.hindi, n.hindiShort, s.name],
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/favicon.svg`,
    ...(photo && { image: photo }),
    telephone: `+91${s.hmPhone}`,
    ...(s.email && { email: s.email }),
    ...(s.established && { foundingDate: String(s.established) }),
    identifier: { "@type": "PropertyValue", propertyID: "UDISE", value: s.udise },
    description: `${n.official}, a Chief Minister School of Excellence (CM SoE) for ${s.classFrom === 0 ? "Balvatika" : `Class ${s.classFrom}`} to Class ${s.classTo}. ${schoolAddress(s)}.`,
    address: {
      "@type": "PostalAddress",
      ...(s.village && { addressLocality: s.village }),
      addressRegion: "Jharkhand",
      ...(s.pinCode && { postalCode: s.pinCode }),
      addressCountry: "IN",
      streetAddress: `Block ${s.block}, District ${s.district}`,
    },
    ...(s.coords && { geo: { "@type": "GeoCoordinates", latitude: s.coords.lat, longitude: s.coords.lng } }),
  };
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

// Writes title, description, canonical, share-card tags and school data into <head>.
export function applySeo(s: School, path: string) {
  const { title, description, url } = pageMeta(s, path);
  document.title = title;
  setMeta("name", "description", description);
  setLink("canonical", url);
  setMeta("property", "og:type", "website");
  setMeta("property", "og:site_name", schoolNames(s).short);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", url);
  setMeta("property", "og:locale", "en_IN");
  if (s.bannerPhoto) setMeta("property", "og:image", `${SITE_URL}${imageUrl(s.bannerPhoto)}`);
  setMeta("name", "twitter:card", "summary_large_image");
  let ld = document.getElementById("school-jsonld");
  if (!ld) {
    ld = document.createElement("script");
    ld.id = "school-jsonld";
    ld.setAttribute("type", "application/ld+json");
    document.head.appendChild(ld);
  }
  ld.textContent = JSON.stringify(schoolJsonLd(s));
}
