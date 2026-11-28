import { useContentList } from "../admin/content";

export interface Teacher {
  id: string;
  name: string;
  designation: string;
  subject: string;
  qualification?: string;
  experience?: string;
  photo?: string; // site path content/files/… (older demo data: a small JPEG data URL)
  incharge?: boolean; // website in-charge teacher
}

export function useTeachers() {
  return useContentList<Teacher>("teachers");
}
