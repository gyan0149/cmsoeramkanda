export interface SchoolBase {
  slNo: number;
  udise: string;
  district: string;
  block: string;
  name: string;
  classFrom: number;
  classTo: number;
  hmName: string | null;
  hmPhone: string;
}

export interface SchoolPhoto {
  src: string;
  caption: string;
}

export interface Landmark {
  name: string;
  type: string;
  distance: string;
}

// Optional details known only for some schools.
export interface SchoolExtra {
  established?: number;
  totalTeachers?: number;
  pinCode?: string;
  village?: string;
  // Village name in Hindi, for search names like सीएम स्कूल ऑफ एक्सीलेंस हिरणपुर.
  villageHi?: string;
  coords?: { lat: number; lng: number };
  landmarks?: Landmark[];
  // Real photos (file names under public/images/); bannerPhoto replaces the demo gate picture.
  bannerPhoto?: string;
  photos?: SchoolPhoto[];
  story?: SchoolStory;
  // Content for the JEPC guideline pages; a page shows "Coming soon" while its field is empty.
  email?: string;
  // Principal's message paragraphs; the site shows a sample message until this is set.
  principalMessage?: string[];
  vision?: string;
  mission?: string[];
  committee?: CommitteeMember[];
  houses?: House[];
  holidays?: Holiday[];
  fees?: FeeItem[];
  achievements?: Achievement[];
  alumni?: Alumnus[];
  infrastructure?: Partial<Record<InfraKey, InfraItem>>;
  // Answers for the CBSE mandatory disclosure table, keyed by question id (see MandatoryDisclosurePage).
  disclosure?: Record<string, string>;
  // Certificates shown together on the Certificates page.
  certificates?: Certificate[];
}

export interface CommitteeMember {
  name: string;
  designation: string;
  category?: string;
}

export interface House {
  name: string;
  colour: string;
  motto?: string;
}

export interface Holiday {
  date: string;
  occasion: string;
}

export interface FeeItem {
  item: string;
  amount: string;
}

export interface Achievement {
  year: string;
  title: string;
  detail?: string;
}

export interface Alumnus {
  name: string;
  batch: string;
  now: string;
}

export type InfraKey = "building" | "playground" | "library" | "laboratory" | "hand-washing" | "toilets" | "hm-room" | "other-rooms";

export interface InfraItem {
  text?: string;
  // File name under public/images/.
  photo?: string;
}

export interface Milestone {
  year: string;
  text: string;
}

export interface Distance {
  place: string;
  distance: string;
}

// The school's own write-up: location, history and aims.
export interface SchoolStory {
  location: string;
  distances: Distance[];
  history: Milestone[];
  objective: string;
  commitment: string;
}

export type School = SchoolBase & SchoolExtra;

export interface GovLink {
  label: string;
  url: string;
}

export interface Scheme {
  name: string;
  details: string;
}

export interface SubjectGroup {
  from: number;
  to: number;
  subjects: string[];
}

export interface Certificate {
  // Matches an expected certificate id on the Certificates page, for example "building".
  id: string;
  title: string;
  titleHi?: string;
  number?: string;
  date?: string;
  issuer?: string;
  validity?: string;
  // File name under public/images/, a content/ path or a full URL.
  file: string;
}
