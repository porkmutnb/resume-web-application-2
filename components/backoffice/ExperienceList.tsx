"use client";

import React from "react";
import { ExperinceMe } from "@/types/resume";

interface ExperienceListProps {
  experiences: ExperinceMe[];
  loadingExperiences: boolean;
  onEdit: (exp: ExperinceMe) => void;
  onDelete: (id: number) => void;
}

export default function ExperienceList({
  experiences,
  loadingExperiences,
  onEdit,
  onDelete,
}: ExperienceListProps) {
  return (
    <div className="space-y-4 animate-fade-in">
      {loadingExperiences ? (
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
        </div>
      ) : experiences.length === 0 ? (
        <div className="text-center py-10 text-sm text-zinc-400">
          ยังไม่มีข้อมูลประสบการณ์ทำงาน
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {experiences.map((exp, index) => (
            <div
              key={`${exp.id}-${index}`}
              className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm sm:text-base">
                    {exp.position}
                  </h4>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                    ({exp.startDate} - {exp.endDate == '' ? 'Present' : exp.endDate})
                  </span>
                  {!exp.visible && (
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[9px] font-bold text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-zinc-650 dark:text-zinc-300">
                  {exp.name} {exp.client && `• Client: ${exp.client}`}
                </p>
                {exp.detail?.responsibility && (
                  <p className="text-xs text-zinc-550 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                    {exp.detail.responsibility}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onEdit(exp)}
                  className="rounded-lg border border-zinc-200 bg-white p-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  title="แก้ไข"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(exp.id)}
                  className="rounded-lg border border-red-200 bg-red-50 p-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-950/20 dark:bg-red-950/15 dark:text-red-400 dark:hover:bg-red-950/25 cursor-pointer"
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
