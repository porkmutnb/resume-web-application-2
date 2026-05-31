"use client";

import React, { useState, useEffect } from "react";
import { subscribeToMyResumes } from "@/services/resumeService";
import { ResumeMe } from "@/types/resume";
import { TimelineSkeleton } from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";

export default function DownloadPage() {
  const [resumes, setResumes] = useState<ResumeMe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToMyResumes((data) => {
        setResumes(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Failed to subscribe to resumes:", err);
      setTimeout(() => {
        setError("ไม่สามารถดึงข้อมูลเอกสารเรซูเม่ได้");
        setLoading(false);
      }, 0);
    }
  }, []);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  // Filter visible items
  const visibleResumes = resumes.filter((r) => r.visible);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-12 transition-colors duration-300">
      <header className="space-y-2 pt-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Downloads
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          ดาวน์โหลดเอกสารประวัติการทำงาน (Resume / CV)
        </p>
      </header>

      {loading ? (
        <TimelineSkeleton />
      ) : visibleResumes.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <p className="text-zinc-500 dark:text-zinc-400">ไม่มีเอกสารพร้อมดาวน์โหลดในขณะนี้</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleResumes.map((resume) => (
            <div
              key={resume.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-zinc-200/60 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-zinc-850 dark:bg-zinc-900"
            >
              {/* File details */}
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500 dark:bg-red-950/20 dark:text-red-400">
                  {/* PDF Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-6 w-6"
                  >
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {resume.name}
                    </h3>
                    {resume.default && (
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:bg-zinc-800 dark:text-zinc-450">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">
                    PDF Document
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <a
                href={resume.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm"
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
                Download PDF
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
