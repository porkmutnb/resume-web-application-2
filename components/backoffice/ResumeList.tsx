"use client";

import React from "react";
import { ResumeMe } from "@/types/resume";

interface ResumeListProps {
  resumes: ResumeMe[];
  loadingResumes: boolean;
  onEdit: (resume: ResumeMe, index: number) => void;
  onDelete: (resume: ResumeMe) => void;
}

export default function ResumeList({
  resumes,
  loadingResumes,
  onEdit,
  onDelete,
}: ResumeListProps) {
  return (
    <div className="space-y-4 animate-fade-in">
      {loadingResumes ? (
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
        </div>
      ) : resumes.length === 0 ? (
        <div className="text-center py-10 text-sm text-zinc-400">
          ยังไม่มีข้อมูลเอกสาร Resume
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {resumes.map((resume, index) => (
            <div
              key={`${resume.id}-${index}`}
              className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 overflow-hidden">
                {/* PDF Icon Badge */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 dark:bg-red-950/20 dark:text-red-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                  >
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                
                <div className="space-y-0.5 overflow-hidden">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm sm:text-base truncate">
                      {resume.name}
                    </h4>
                    {resume.default && (
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[9px] font-bold text-zinc-650 dark:bg-zinc-850 dark:text-zinc-400">
                        Default
                      </span>
                    )}
                    {!resume.visible && (
                      <span className="rounded-full bg-zinc-55 px-2 py-0.5 text-[9px] font-bold text-zinc-400 dark:bg-zinc-950 dark:text-zinc-500">
                        Hidden
                      </span>
                    )}
                  </div>
                  
                  {resume.link && (
                    <a
                      href={resume.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-zinc-400 hover:underline dark:text-zinc-500 inline-block truncate max-w-xs sm:max-w-md"
                    >
                      🔗 {resume.link}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onEdit(resume, index)}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  title="แก้ไข"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(resume)}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-950/20 dark:bg-red-950/15 dark:text-red-400 dark:hover:bg-red-950/25 cursor-pointer"
                  title="ลบ"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
