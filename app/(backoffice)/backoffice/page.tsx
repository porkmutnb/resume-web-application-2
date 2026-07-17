"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/backoffice/Sidebar";
import { getProfile, getExperiences, getEducations, getContact, getSkills, getPortfolios, getAwards, getMyResumes, getAbout, deleteEducation, saveEducationOrder, deleteExperience, saveExperienceOrder, deleteAward, saveAwardOrder, deletePortfolio, savePortfolioOrder, deleteResume, getInterests, updateInterests } from "@/services/resumeService";
import { ref, set, get } from "firebase/database";
import { db } from "@/lib/firebase";
import { ExperinceMe, EducationMe, ContactMe, SkillMe, PortfolioMe, AwardAndCertificateMe, ResumeMe, ProfileMe, AboutMe, InterestMe } from "@/types/resume";
import ExperienceForm from "@/components/backoffice/ExperienceForm";
import ExperienceList from "@/components/backoffice/ExperienceList";
import EducationForm from "@/components/backoffice/EducationForm";
import EducationList from "@/components/backoffice/EducationList";
import ContactForm from "@/components/backoffice/ContactForm";
import MessageList from "@/components/backoffice/MessageList";
import SkillsForm from "@/components/backoffice/SkillsForm";
import PortfolioForm from "@/components/backoffice/PortfolioForm";
import PortfolioList from "@/components/backoffice/PortfolioList";
import AwardForm from "@/components/backoffice/AwardForm";
import AwardList from "@/components/backoffice/AwardList";
import ResumeForm from "@/components/backoffice/ResumeForm";
import ResumeList from "@/components/backoffice/ResumeList";
import ProfileForm from "@/components/backoffice/ProfileForm";
import AboutForm from "@/components/backoffice/AboutForm";
import InterestForm from "@/components/backoffice/InterestForm";
import { deleteImageByUrl } from "@/lib/imageUtils";
import AnalyticsWidget from "@/components/backoffice/AnalyticsWidget";

type TabKey =
  | "profile"
  | "about"
  | "interests"
  | "education"
  | "experience"
  | "skills"
  | "awards"
  | "portfolio"
  | "resumes"
  | "contact"
  | "analytics";

export default function BackofficeDashboard() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Experience Form States
  const [experiences, setExperiences] = useState<ExperinceMe[]>([]);
  const [loadingExperiences, setLoadingExperiences] = useState(true);
  const [editingExperience, setEditingExperience] = useState<ExperinceMe | null>(null);
  const [editingIndexExp, setEditingIndexExp] = useState<number | null>(null);
  const [isExpFormOpen, setIsExpFormOpen] = useState(false);

  const fetchExperiences = async () => {
    setLoadingExperiences(true);
    try {
      const data = await getExperiences();
      setExperiences(data);
    } catch (err) {
      console.error("Error loading experiences:", err);
    } finally {
      setLoadingExperiences(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "experience") {
      const timer = setTimeout(() => {
        fetchExperiences();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  const handleOpenAddExp = () => {
    setEditingExperience(null);
    setEditingIndexExp(null);
    setIsExpFormOpen(true);
  };

  const handleOpenEditExp = (exp: ExperinceMe, index: number) => {
    setEditingExperience(exp);
    setEditingIndexExp(index);
    setIsExpFormOpen(true);
  };

  const handleExpDelete = async (id: number) => {
    if (!confirm("คุณต้องการลบข้อมูลประสบการณ์นี้ใช่หรือไม่?")) return;
    try {
      await deleteExperience(id);
      fetchExperiences();
    } catch (err) {
      console.error("Error deleting experience:", err);
      alert("ลบข้อมูลไม่สำเร็จ");
    }
  };

  const handleSaveOrderExp = async (newOrder: ExperinceMe[]) => {
    try {
      await saveExperienceOrder(newOrder);
      fetchExperiences();
    } catch (err) {
      console.error("Error saving experience order:", err);
      alert("บันทึกลำดับไม่สำเร็จ");
    }
  };

  // Education Form States
  const [educations, setEducations] = useState<EducationMe[]>([]);
  const [loadingEducations, setLoadingEducations] = useState(true);
  const [editingEducation, setEditingEducation] = useState<EducationMe | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isEduFormOpen, setIsEduFormOpen] = useState(false);

  const fetchEducations = async () => {
    setLoadingEducations(true);
    try {
      const data = await getEducations();
      setEducations(data);
    } catch (err) {
      console.error("Error loading educations:", err);
    } finally {
      setLoadingEducations(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "education") {
      const timer = setTimeout(() => {
        fetchEducations();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  const handleOpenAddEdu = () => {
    setEditingEducation(null);
    setEditingIndex(null);
    setIsEduFormOpen(true);
  };

  const handleOpenEditEdu = (edu: EducationMe, index: number) => {
    setEditingEducation(edu);
    setEditingIndex(index);
    setIsEduFormOpen(true);
  };

  const handleEduDelete = async (id: number) => {
    if (!confirm("คุณต้องการลบข้อมูลการศึกษานี้ใช่หรือไม่?")) return;
    try {
      await deleteEducation(id);
      fetchEducations();
    } catch (err) {
      console.error("Error deleting education:", err);
      alert("ลบข้อมูลไม่สำเร็จ");
    }
  };

  const handleSaveOrder = async (newOrder: EducationMe[]) => {
    try {
      await saveEducationOrder(newOrder);
      fetchEducations();
    } catch (err) {
      console.error("Error saving education order:", err);
      alert("บันทึกลำดับไม่สำเร็จ");
    }
  };

  // Contact & Messages States
  const [contactData, setContactData] = useState<ContactMe | null>(null);
  const [loadingContact, setLoadingContact] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);

  const fetchContactData = async () => {
    setLoadingContact(true);
    try {
      const res = await getContact();
      setContactData(res);
    } catch (err) {
      console.error("Error loading contact data:", err);
    } finally {
      setLoadingContact(false);
    }
  };

  const fetchMessages = async () => {
    setLoadingMessages(true);
    try {
      // Helper function to format database lists reliably
      const formatList = <T,>(val: unknown): T[] => {
        if (!val) return [];
        if (Array.isArray(val)) {
          return val.filter(Boolean) as T[];
        }
        if (typeof val === 'object') {
          return Object.entries(val).map(([key, item]: [string, any]) => ({
            ...item,
            key,
          })) as T[];
        }
        return [];
      };

      const snapshot = await get(ref(db, "userMessages"));
      const formatted = formatList<any>(snapshot.val()).sort(
        (a, b) => (b.timestamp || 0) - (a.timestamp || 0)
      );
      setMessages(formatted);
    } catch (err) {
      console.error("Error loading visitor messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "contact") {
      const timer = setTimeout(() => {
        fetchContactData();
        fetchMessages();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  const handleMessageDelete = async (messageKey: string) => {
    if (!confirm("คุณต้องการลบข้อความนี้ใช่หรือไม่?")) return;
    try {
      await set(ref(db, `userMessages/${messageKey}`), null);
      fetchMessages();
    } catch (err) {
      console.error("Error deleting message:", err);
      alert("ลบข้อมูลไม่สำเร็จ");
    }
  };

  // Skills States
  const [skillsData, setSkillsData] = useState<SkillMe | null>(null);
  const [loadingSkills, setLoadingSkills] = useState(true);

  const fetchSkillsData = async () => {
    setLoadingSkills(true);
    try {
      const res = await getSkills();
      setSkillsData(res);
    } catch (err) {
      console.error("Error loading skills:", err);
    } finally {
      setLoadingSkills(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "skills") {
      const timer = setTimeout(() => {
        fetchSkillsData();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  // Portfolio States
  const [portfolios, setPortfolios] = useState<PortfolioMe[]>([]);
  const [loadingPortfolios, setLoadingPortfolios] = useState(true);
  const [editingPortfolio, setEditingPortfolio] = useState<PortfolioMe | null>(null);
  const [editingIndexPortfolio, setEditingIndexPortfolio] = useState<number | null>(null);
  const [isPortfolioFormOpen, setIsPortfolioFormOpen] = useState(false);

  const fetchPortfolios = async () => {
    setLoadingPortfolios(true);
    try {
      const data = await getPortfolios();
      setPortfolios(data);
    } catch (err) {
      console.error("Error loading portfolios:", err);
    } finally {
      setLoadingPortfolios(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "portfolio") {
      const timer = setTimeout(() => {
        fetchPortfolios();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  const handleOpenAddPortfolio = () => {
    setEditingPortfolio(null);
    setEditingIndexPortfolio(null);
    setIsPortfolioFormOpen(true);
  };

  const handleOpenEditPortfolio = (project: PortfolioMe, index: number) => {
    setEditingPortfolio(project);
    setEditingIndexPortfolio(index);
    setIsPortfolioFormOpen(true);
  };

  const handlePortfolioDelete = async (project: PortfolioMe) => {
    if (!confirm("คุณต้องการลบข้อมูลผลงานนี้ใช่หรือไม่?")) return;
    try {
      await deletePortfolio(project.id);
      fetchPortfolios();
    } catch (err) {
      console.error("Error deleting portfolio project:", err);
      alert("ลบข้อมูลไม่สำเร็จ");
    }
  };

  const handleSaveOrderPortfolio = async (newOrder: PortfolioMe[]) => {
    try {
      await savePortfolioOrder(newOrder);
      fetchPortfolios();
    } catch (err) {
      console.error("Error saving portfolio order:", err);
      alert("บันทึกลำดับไม่สำเร็จ");
    }
  };

  // Awards States
  const [awards, setAwards] = useState<AwardAndCertificateMe[]>([]);
  const [loadingAwards, setLoadingAwards] = useState(true);
  const [editingAward, setEditingAward] = useState<AwardAndCertificateMe | null>(null);
  const [editingIndexAward, setEditingIndexAward] = useState<number | null>(null);
  const [isAwardFormOpen, setIsAwardFormOpen] = useState(false);

  const fetchAwards = async () => {
    setLoadingAwards(true);
    try {
      const data = await getAwards();
      setAwards(data);
    } catch (err) {
      console.error("Error loading awards:", err);
    } finally {
      setLoadingAwards(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "awards") {
      const timer = setTimeout(() => {
        fetchAwards();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  const handleOpenAddAward = () => {
    setEditingAward(null);
    setEditingIndexAward(null);
    setIsAwardFormOpen(true);
  };

  const handleOpenEditAward = (award: AwardAndCertificateMe, index: number) => {
    setEditingAward(award);
    setEditingIndexAward(index);
    setIsAwardFormOpen(true);
  };

  const handleAwardDelete = async (award: AwardAndCertificateMe) => {
    if (!confirm("คุณต้องการลบข้อมูลเกียรติบัตรนี้ใช่หรือไม่?")) return;
    try {
      await deleteAward(award.id);
      fetchAwards();
    } catch (err) {
      console.error("Error deleting award:", err);
      alert("ลบข้อมูลไม่สำเร็จ");
    }
  };

  const handleSaveOrderAward = async (newOrder: AwardAndCertificateMe[]) => {
    try {
      await saveAwardOrder(newOrder);
      fetchAwards();
    } catch (err) {
      console.error("Error saving award order:", err);
      alert("บันทึกลำดับไม่สำเร็จ");
    }
  };

  // Resume States
  const [resumes, setResumes] = useState<ResumeMe[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [editingResume, setEditingResume] = useState<ResumeMe | null>(null);
  const [editingIndexResume, setEditingIndexResume] = useState<number | null>(null);
  const [isResumeFormOpen, setIsResumeFormOpen] = useState(false);

  const fetchResumes = async () => {
    setLoadingResumes(true);
    try {
      const data = await getMyResumes();
      setResumes(data);
    } catch (err) {
      console.error("Error loading resumes:", err);
    } finally {
      setLoadingResumes(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "resumes") {
      const timer = setTimeout(() => {
        fetchResumes();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  const handleOpenAddResume = () => {
    setEditingResume(null);
    setEditingIndexResume(null);
    setIsResumeFormOpen(true);
  };

  const handleOpenEditResume = (resume: ResumeMe, index: number) => {
    setEditingResume(resume);
    setEditingIndexResume(index);
    setIsResumeFormOpen(true);
  };

  const handleResumeDelete = async (resume: ResumeMe) => {
    if (!confirm("คุณต้องการลบข้อมูล Resume นี้ใช่หรือไม่?")) return;
    try {
      await deleteResume(resume.id);
      fetchResumes();
    } catch (err) {
      console.error("Error deleting resume document:", err);
      alert("ลบข้อมูลไม่สำเร็จ");
    }
  };

  // Profile Form States
  const [profileData, setProfileData] = useState<ProfileMe | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const fetchProfileData = async () => {
    try {
      const res = await getProfile();
      setProfileData(res);
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  // Fetch Profile Data on user authenticated
  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        setLoadingProfile(true);
        fetchProfileData();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user]);

  // About Form States
  const [aboutData, setAboutData] = useState<AboutMe | null>(null);
  const [loadingAbout, setLoadingAbout] = useState(true);

  const fetchAboutData = async () => {
    setLoadingAbout(true);
    try {
      const res = await getAbout();
      setAboutData(res);
    } catch (err) {
      console.error("Error loading about data:", err);
    } finally {
      setLoadingAbout(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "about") {
      const timer = setTimeout(() => {
        fetchAboutData();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  // Interest Form States
  const [interestsData, setInterestsData] = useState<InterestMe | null>(null);
  const [loadingInterests, setLoadingInterests] = useState(true);

  const fetchInterestsData = async () => {
    setLoadingInterests(true);
    try {
      const res = await getInterests();
      setInterestsData(res);
    } catch (err) {
      console.error("Error loading interests:", err);
    } finally {
      setLoadingInterests(false);
    }
  };

  useEffect(() => {
    if (user && activeTab === "interests") {
      const timer = setTimeout(() => {
        fetchInterestsData();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, activeTab]);

  // Route Protection: Redirect to /login if user is not authenticated
  useEffect(() => {
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";
    if (!loading && (!user || user.email !== adminEmail)) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (err) {
      console.error("Failed to logout:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="animate-pulse space-y-4 text-center">
          <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-800 rounded mx-auto" />
          <div className="h-4 w-48 bg-zinc-200 dark:bg-zinc-800 rounded mx-auto" />
        </div>
      </div>
    );
  }

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";
  if (!user || user.email !== adminEmail) {
    return null; // Prevents flashing of content before redirect completes
  }

  return (
    <div className="relative flex min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        profileData={profileData}
        loadingProfile={loadingProfile}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto w-full">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="flex items-center justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-850">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 capitalize">
                Manage {activeTab}
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                ปรับปรุงแก้ไขข้อมูลในส่วน {activeTab} ของเว็บบอร์ดผลงาน
              </p>
            </div>

            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
          </header>

          {/* Conditional rendering of active tab content placeholders */}
          <div className="rounded-2xl border border-zinc-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900 sm:p-8 animate-fade-in">
            {activeTab === "profile" && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">
                    ข้อมูลผู้ใช้งาน (Profile)
                  </h3>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                    แก้ไขประวัติส่วนตัวทั่วไปที่แสดงในหน้าแรก
                  </p>
                </div>

                <ProfileForm
                  initialData={profileData}
                  loading={loadingProfile}
                  onSaveSuccess={fetchProfileData}
                />
              </div>
            )}

            {activeTab === "about" && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">
                    ข้อมูลประวัติส่วนตัว (About Me)
                  </h3>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                    แก้ไขประวัติย่อ งานอดิเรก และบุคคลสร้างแรงบันดาลใจที่แสดงในหน้าประวัติ
                  </p>
                </div>

                <AboutForm
                  initialData={aboutData}
                  loading={loadingAbout}
                  onSaveSuccess={fetchAboutData}
                />
              </div>
            )}

            {activeTab === "interests" && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <h3 className="text-lg font-bold text-zinc-850 dark:text-zinc-200">
                    ข้อมูลความสนใจและจุดเน้นหลัก (Interest & Focus)
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    ระบุข้อมูลความสนใจส่วนตัว เทคโนโลยีที่เน้นศึกษา หรือแนวทางพัฒนาการทำงานของคุณ (กำหนดได้ 1 - 3 ย่อหน้า)
                  </p>
                </div>

                <InterestForm
                  interestsData={interestsData}
                  loadingInterests={loadingInterests}
                  onSaveSuccess={fetchInterestsData}
                />
              </div>
            )}

            {activeTab === "education" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-850 dark:text-zinc-200">
                      ประวัติการศึกษา (Education)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      เพิ่ม ปรับปรุง หรือลบประวัติการศึกษาของคุณที่แสดงในหน้าหลัก
                    </p>
                  </div>
                  {!isEduFormOpen && (
                    <button
                      onClick={handleOpenAddEdu}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
                    >
                      + Add Education
                    </button>
                  )}
                </div>

                {isEduFormOpen ? (
                  <EducationForm
                    editingEducation={editingEducation}
                    editingIndex={editingIndex}
                    educations={educations}
                    onSaveSuccess={() => {
                      setIsEduFormOpen(false);
                      setEditingIndex(null);
                      fetchEducations();
                    }}
                    onCancel={() => {
                      setIsEduFormOpen(false);
                      setEditingIndex(null);
                    }}
                  />
                ) : (
                  <EducationList
                    educations={educations}
                    loadingEducations={loadingEducations}
                    onEdit={handleOpenEditEdu}
                    onDelete={handleEduDelete}
                    onSaveOrder={handleSaveOrder}
                  />
                )}
              </div>
            )}

            {activeTab === "experience" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-850 dark:text-zinc-200">
                      ประสบการณ์ทำงาน (Experience)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      เพิ่ม ปรับปรุง หรือลบประวัติการทำงานของคุณที่แสดงในหน้าหลัก
                    </p>
                  </div>
                  {!isExpFormOpen && (
                    <button
                      onClick={handleOpenAddExp}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
                    >
                      + Add Experience
                    </button>
                  )}
                </div>

                {isExpFormOpen ? (
                  <ExperienceForm
                    editingExperience={editingExperience}
                    editingIndex={editingIndexExp}
                    experiences={experiences}
                    onSaveSuccess={() => {
                      setIsExpFormOpen(false);
                      setEditingIndexExp(null);
                      fetchExperiences();
                    }}
                    onCancel={() => {
                      setIsExpFormOpen(false);
                      setEditingIndexExp(null);
                    }}
                  />
                ) : (
                  <ExperienceList
                    experiences={experiences}
                    loadingExperiences={loadingExperiences}
                    onEdit={handleOpenEditExp}
                    onDelete={handleExpDelete}
                    onSaveOrder={handleSaveOrderExp}
                  />
                )}
              </div>
            )}

            {activeTab === "skills" && (
              <div className="space-y-6">
                <SkillsForm
                  skillsData={skillsData}
                  loadingSkills={loadingSkills}
                  onSaveSuccess={fetchSkillsData}
                />
              </div>
            )}

            {activeTab === "awards" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-850 dark:text-zinc-200">
                      เกียรติบัตร & ใบรับรอง (Awards & Certifications)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      เพิ่ม แก้ไข หรือลบเกียรติบัตรและใบรับรองต่าง ๆ ที่จะแสดงในหน้าหลัก
                    </p>
                  </div>
                  {!isAwardFormOpen && (
                    <button
                      onClick={handleOpenAddAward}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
                    >
                      + Add Award & Cert
                    </button>
                  )}
                </div>

                {isAwardFormOpen ? (
                  <AwardForm
                    editingAward={editingAward}
                    editingIndex={editingIndexAward}
                    awards={awards}
                    onSaveSuccess={() => {
                      setIsAwardFormOpen(false);
                      setEditingIndexAward(null);
                      fetchAwards();
                    }}
                    onCancel={() => {
                      setIsAwardFormOpen(false);
                      setEditingIndexAward(null);
                    }}
                  />
                ) : (
                  <AwardList
                    awards={awards}
                    loadingAwards={loadingAwards}
                    onEdit={handleOpenEditAward}
                    onDelete={handleAwardDelete}
                    onSaveOrder={handleSaveOrderAward}
                  />
                )}
              </div>
            )}

            {activeTab === "portfolio" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-850 dark:text-zinc-200">
                      ผลงานสะสม (Portfolio Projects)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      เพิ่ม แก้ไข หรือลบผลงาน/โปรเจกต์ของคุณที่จะแสดงในหน้าผลงานหลัก
                    </p>
                  </div>
                  {!isPortfolioFormOpen && (
                    <button
                      onClick={handleOpenAddPortfolio}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
                    >
                      + Add Portfolio Project
                    </button>
                  )}
                </div>

                {isPortfolioFormOpen ? (
                  <PortfolioForm
                    editingPortfolio={editingPortfolio}
                    editingIndex={editingIndexPortfolio}
                    portfolios={portfolios}
                    onSaveSuccess={() => {
                      setIsPortfolioFormOpen(false);
                      setEditingIndexPortfolio(null);
                      fetchPortfolios();
                    }}
                    onCancel={() => {
                      setIsPortfolioFormOpen(false);
                      setEditingIndexPortfolio(null);
                    }}
                  />
                ) : (
                  <PortfolioList
                    portfolios={portfolios}
                    loadingPortfolios={loadingPortfolios}
                    onEdit={handleOpenEditPortfolio}
                    onDelete={handlePortfolioDelete}
                    onSaveOrder={handleSaveOrderPortfolio}
                  />
                )}
              </div>
            )}

            {activeTab === "resumes" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-850 dark:text-zinc-200">
                      จัดการเรซูเม่ (Resume Management)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      อัปโหลด ปรับปรุง หรือลบไฟล์เอกสารประวัติการทำงาน (Resume / CV) ในระบบ
                    </p>
                  </div>
                  {!isResumeFormOpen && (
                    <button
                      onClick={handleOpenAddResume}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
                    >
                      + Upload New Resume
                    </button>
                  )}
                </div>

                {isResumeFormOpen ? (
                  <ResumeForm
                    editingResume={editingResume}
                    editingIndex={editingIndexResume}
                    resumes={resumes}
                    onSaveSuccess={() => {
                      setIsResumeFormOpen(false);
                      setEditingIndexResume(null);
                      fetchResumes();
                    }}
                    onCancel={() => {
                      setIsResumeFormOpen(false);
                      setEditingIndexResume(null);
                    }}
                  />
                ) : (
                  <ResumeList
                    resumes={resumes}
                    loadingResumes={loadingResumes}
                    onEdit={handleOpenEditResume}
                    onDelete={handleResumeDelete}
                  />
                )}
              </div>
            )}

            {activeTab === "contact" && (
              <div className="space-y-6">
                <ContactForm
                  contactData={contactData}
                  loadingContact={loadingContact}
                  onSaveSuccess={fetchContactData}
                />
                <MessageList
                  messages={messages}
                  loadingMessages={loadingMessages}
                  onDelete={handleMessageDelete}
                />
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="space-y-6">
                <AnalyticsWidget />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
