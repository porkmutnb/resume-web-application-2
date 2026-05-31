"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { subscribeToAllResumeData } from "@/services/resumeService";
import { ResumeData, AwardAndCertificateMe } from "@/types/resume";
import { ProfileSkeleton, TimelineSkeleton, SkillsSkeleton, CardGridSkeleton } from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";

export default function HomePage() {
  const [data, setData] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAward, setSelectedAward] = useState<AwardAndCertificateMe | null>(null);

  useEffect(() => {
    if (selectedAward) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedAward]);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToAllResumeData((resumeData) => {
        setData(resumeData);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Failed to subscribe to resume data:", err);
      setTimeout(() => {
        setError("ไม่สามารถดึงข้อมูลจากระบบได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต");
        setLoading(false);
      }, 0);
    }
  }, []);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  // Filter visible items
  const educations = data?.education?.filter((item) => item.visible) || [];
  const experiences = data?.experince?.filter((item) => item.visible) || [];
  const awards = data?.awardAndCertificateList?.filter((item) => item.visible) || [];
  const profile = data?.profile;
  const skills = data?.skill;
  const interests = data?.interest;
  const defaultResume = data?.myResumeList?.find((r) => r.default && r.visible) || data?.myResumeList?.find((r) => r.visible);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-24 transition-colors duration-300">
      {/* 1. Profile / Hero Section */}
      <section id="profile" className="pt-8">
        {loading ? (
          <ProfileSkeleton />
        ) : (
          <div className="flex flex-col items-center gap-8 md:flex-row md:items-start text-center md:text-left">
            <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 shadow-md dark:border-zinc-800/80 dark:bg-zinc-900">
              <Image
                src={profile?.profile || "/assets/user.webp"}
                alt={profile ? `${profile.firstName} ${profile.lastName}` : "User Profile"}
                fill
                sizes="128px"
                className="object-cover"
                priority
              />
            </div>
            <div className="flex-1 space-y-4">
              <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
                  {profile?.firstName} {profile?.lastName}
                  {profile?.nickName && (
                    <span className="text-xl font-normal text-zinc-400 dark:text-zinc-500 ml-2">
                      ({profile.nickName})
                    </span>
                  )}
                </h1>
                <p className="text-lg font-medium text-zinc-500 dark:text-zinc-400">
                  {profile?.position || "Software Developer & Creator"}
                </p>
              </div>
              <p className="text-base leading-7 text-zinc-650 dark:text-zinc-300 max-w-2xl whitespace-pre-line">
                {profile?.introduce}
              </p>

              {defaultResume && (
                <div className="pt-2">
                  <a
                    href={defaultResume.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="h-4 w-4"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download Resume
                  </a>
                </div>
              )}

              {/* Interests Subsection */}
              {interests?.paragraphList && interests.paragraphList.length > 0 && (
                <div className="pt-4 border-t border-zinc-200/50 dark:border-zinc-800/50 text-left">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">
                    Interests & Focus
                  </h3>
                  <div className="space-y-2">
                    {interests.paragraphList.map((p, index) => (
                      <p key={index} className="text-sm text-zinc-600 dark:text-zinc-400">
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2. Experience Section */}
      <section id="experience" className="space-y-6">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-zinc-500"
          >
            <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Work Experience
          </h2>
        </div>

        {loading ? (
          <TimelineSkeleton />
        ) : experiences.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 pl-7">ไม่มีข้อมูลประสบการณ์ทำงาน</p>
        ) : (
          <div className="space-y-8 pl-4">
            {experiences.map((exp, index) => (
              <div
                key={`${exp.id}-${index}`}
                className="relative pl-8 border-l border-zinc-200 dark:border-zinc-800 group"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[6px] top-1.5 h-3 w-3 rounded-full border-2 border-zinc-50 bg-zinc-200 transition-colors duration-300 group-hover:bg-zinc-800 dark:border-zinc-950 dark:bg-zinc-800 dark:group-hover:bg-zinc-100" />
                
                <div className="space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
                      {exp.position}
                    </h3>
                    <span className="text-xs font-mono text-zinc-450 dark:text-zinc-555">
                      {exp.startDate} - {exp.endDate === "" ? "Present" : exp.endDate}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-zinc-500 dark:text-zinc-405">
                    {exp.name} {exp.client && `• Client: ${exp.client}`}
                  </div>
                  
                  {exp.detail && (
                    <div className="pt-2 text-sm text-zinc-650 dark:text-zinc-350 space-y-1">
                      {exp.detail.project && (
                        <p>
                          <strong className="text-zinc-700 dark:text-zinc-200">Project:</strong>{" "}
                          {exp.detail.project}
                        </p>
                      )}
                      {exp.detail.responsibility && (
                        <p className="whitespace-pre-line">
                          <strong className="text-zinc-700 dark:text-zinc-200">Responsibility:</strong>{" "}
                          {exp.detail.responsibility}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Education Section */}
      <section id="education" className="space-y-6">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-zinc-500"
          >
            <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
            <path d="M6 12.5v5a3 3 0 0 0 6 0v-5" />
          </svg>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Education
          </h2>
        </div>

        {loading ? (
          <TimelineSkeleton />
        ) : educations.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 pl-7">ไม่มีข้อมูลการศึกษา</p>
        ) : (
          <div className="space-y-8 pl-4">
            {educations.map((edu, index) => (
              <div
                key={`${edu.id}-${index}`}
                className="relative pl-8 border-l border-zinc-200 dark:border-zinc-800 group"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[6px] top-1.5 h-3 w-3 rounded-full border-2 border-zinc-50 bg-zinc-200 transition-colors duration-300 group-hover:bg-zinc-800 dark:border-zinc-950 dark:bg-zinc-800 dark:group-hover:bg-zinc-100" />

                <div className="space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
                      {edu.name}
                    </h3>
                    <span className="text-xs font-mono text-zinc-450 dark:text-zinc-555">
                      {edu.studiesYear} - {edu.graduateYear}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-405">
                    <span>{edu.depart}</span>
                    {edu.gpa && (
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-650 dark:bg-zinc-900 dark:text-zinc-350">
                        GPA {edu.gpa}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Skills Section */}
      <section id="skills" className="space-y-6">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-zinc-500"
          >
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Skills & Frameworks
          </h2>
        </div>

        {loading ? (
          <SkillsSkeleton />
        ) : !skills ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 pl-7">ไม่มีข้อมูลทักษะ</p>
        ) : (
          <div className="space-y-6 pl-4">
            {skills.tools && skills.tools.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Tools & Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skills.tools.map((tool, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-zinc-200/80 bg-white px-3 py-1 text-sm font-medium text-zinc-800 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {skills.workflows && skills.workflows.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Workflows & Methodologies
                </h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {skills.workflows.map((flow, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-zinc-650 dark:text-zinc-350">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {flow}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. Awards & Certificates Section */}
      <section id="awards" className="space-y-6">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-zinc-500"
          >
            <circle cx="12" cy="8" r="7" />
            <path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12" />
          </svg>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Awards & Certifications
          </h2>
        </div>

        {loading ? (
          <CardGridSkeleton count={2} />
        ) : awards.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 pl-7">ไม่มีข้อมูลรางวัลและใบรับรอง</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 pl-4">
            {awards.map((award) => (
              <div
                key={award.id}
                className="group relative flex flex-col rounded-xl border border-zinc-200/60 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-zinc-800/60 dark:bg-zinc-900"
              >
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-zinc-950 dark:group-hover:text-zinc-50">
                    {award.name}
                  </h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-405 leading-relaxed">
                    {award.description}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-850">
                  <button
                    onClick={() => setSelectedAward(award)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-850 dark:text-zinc-200 hover:underline cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                    >
                      <path d="M15 3h6v6" />
                      <path d="M10 14 21 3" />
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    </svg>
                    ดูหลักฐานอ้างอิง
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Awards Modal */}
      {selectedAward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop overlay */}
          <div
            className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedAward(null)}
          />

          {/* Modal Card content */}
          <div className="relative z-10 w-full max-w-md transform overflow-hidden rounded-2xl border border-zinc-200/55 bg-white shadow-2xl transition-all dark:border-zinc-800/55 dark:bg-zinc-900 animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setSelectedAward(null)}
              className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100/80 text-zinc-650 backdrop-blur transition-all duration-200 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:bg-zinc-700 cursor-pointer"
              aria-label="Close modal"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="h-4.5 w-4.5"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 pr-8">
                {selectedAward.name}
              </h2>
              
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60">
                <Image
                  src={selectedAward.file || "/assets/report-card.webp"}
                  alt={selectedAward.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 400px"
                  className="object-contain"
                />
              </div>

              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {selectedAward.description}
              </p>

              {selectedAward.file && (
                <div className="flex justify-end pt-2">
                  <a
                    href={selectedAward.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:underline"
                  >
                    ดูไฟล์อ้างอิงจริง
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
