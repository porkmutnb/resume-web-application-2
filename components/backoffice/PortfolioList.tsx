"use client";

import React from "react";
import { PortfolioMe } from "@/types/resume";
import Image from "next/image";

interface PortfolioListProps {
  portfolios: PortfolioMe[];
  loadingPortfolios: boolean;
  onEdit: (portfolio: PortfolioMe) => void;
  onDelete: (portfolio: PortfolioMe) => void;
}

export default function PortfolioList({
  portfolios,
  loadingPortfolios,
  onEdit,
  onDelete,
}: PortfolioListProps) {
  return (
    <div className="space-y-4 animate-fade-in">
      {loadingPortfolios ? (
        <div className="animate-pulse space-y-4">
          <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
        </div>
      ) : portfolios.length === 0 ? (
        <div className="text-center py-12 text-sm text-zinc-400">
          ยังไม่มีข้อมูลผลงานสะสม (Portfolio)
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {portfolios.map((project, index) => (
            <div
              key={`${project.id}-${index}`}
              className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4 overflow-hidden">
                <div className="relative aspect-video w-24 sm:w-32 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 shrink-0">
                  <Image
                    src={project.imageUrl || "/assets/portfolio-default.webp"}
                    alt={project.name}
                    fill
                    sizes="(max-width: 640px) 96px, 128px"
                    className="object-cover"
                  />
                </div>
                
                <div className="space-y-1 overflow-hidden">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm sm:text-base truncate">
                      {project.name}
                    </h4>
                    {project.info?.linkto?.url && (
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[9px] font-bold text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
                        🔗 {project.info.linkto.name || "Link"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-402 leading-relaxed line-clamp-2">
                    {project.detail}
                  </p>
                  {project.info?.describtion && (
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-550 leading-relaxed truncate max-w-md hidden sm:block">
                      {project.info.describtion}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onEdit(project)}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                  title="แก้ไข"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(project)}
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
