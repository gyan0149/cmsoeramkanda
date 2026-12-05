import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LangProvider } from "./components/LangProvider";
import { SchoolLayout, SchoolNotFound } from "./components/Layout";
import { AboutPage } from "./pages/AboutPage";
import { AcademicsPage } from "./pages/AcademicsPage";
import { AdmissionsPage } from "./pages/AdmissionsPage";
import { ContactPage } from "./pages/ContactPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage } from "./pages/HomePage";
import { PrincipalPage } from "./pages/PrincipalPage";
import { SchoolInfoPage } from "./pages/SchoolInfoPage";
import { UploadsPage } from "./pages/UploadsPage";
import { ActivitiesPage } from "./pages/ActivitiesPage";
import { SchemesPage } from "./pages/SchemesPage";
import { StaffPage } from "./pages/StaffPage";
import { TeachersPage } from "./pages/TeachersPage";
import { AiChatPage } from "./pages/ai/AiChatPage";
import { AiHubPage } from "./pages/ai/AiHubPage";
import { EnglishPage } from "./pages/ai/EnglishPage";
import { PlannerPage } from "./pages/ai/PlannerPage";
import { QuizPage } from "./pages/ai/QuizPage";
import { InfrastructurePage } from "./pages/guideline/InfrastructurePage";
import { MandatoryDisclosurePage } from "./pages/guideline/MandatoryDisclosurePage";
import { CertificatesPage } from "./pages/guideline/CertificatesPage";
import { AchievementsPage, AlumniPage, CommitteePage, FeesPage, HolidaysPage, HousesPage } from "./pages/guideline/SimpleListPages";
import { VisionMissionPage } from "./pages/guideline/VisionMissionPage";
import { SchoolDetailsPage } from "./pages/staff/SchoolDetailsPage";
import { ResetPasswordPage } from "./pages/staff/ResetPasswordPage";

export default function App() {
  return (
    <LangProvider>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<SchoolLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="school-information" element={<SchoolInfoPage />} />
          <Route path="academics" element={<AcademicsPage />} />
          <Route path="admissions" element={<AdmissionsPage />} />
          <Route path="principal" element={<PrincipalPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="notices" element={<UploadsPage kind="notice" />} />
          <Route path="results" element={<UploadsPage kind="result" />} />
          <Route path="downloads" element={<UploadsPage kind="download" />} />
          <Route path="schemes" element={<SchemesPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="staff" element={<StaffPage />} />
          <Route path="staff/school-details" element={<SchoolDetailsPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="ai" element={<AiHubPage />} />
          <Route path="ai/quiz" element={<QuizPage />} />
          <Route path="ai/planner" element={<PlannerPage />} />
          <Route path="ai/english" element={<EnglishPage />} />
          <Route path="ai/:tool" element={<AiChatPage />} />
          <Route path="vision-mission" element={<VisionMissionPage />} />
          <Route path="management-committee" element={<CommitteePage />} />
          <Route path="mandatory-disclosure" element={<MandatoryDisclosurePage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="houses" element={<HousesPage />} />
          <Route path="holidays" element={<HolidaysPage />} />
          <Route path="fees" element={<FeesPage />} />
          <Route path="infrastructure" element={<InfrastructurePage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="alumni" element={<AlumniPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<SchoolNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </LangProvider>
  );
}
