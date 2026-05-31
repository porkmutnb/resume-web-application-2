"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { subscribeToPortfolios } from "@/services/resumeService";
import { PortfolioMe } from "@/types/resume";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";

export default function PortfolioPage() {
  const [portfolios, setPortfolios] = useState<PortfolioMe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState<PortfolioMe | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToPortfolios((data) => {
        setPortfolios(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Failed to subscribe to portfolios:", err);
      setTimeout(() => {
        setError("ไม่สามารถดึงข้อมูลผลงานสะสมได้");
        setLoading(false);
      }, 0);
    }
  }, []);

  // Lock body scroll when project detail modal is open
  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedProject]);

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20">
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  // Filter projects by name or detail
  const filteredPortfolios = portfolios.filter(
    (project) =>
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.detail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.info?.describtion?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12 transition-colors duration-300">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pt-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Portfolio
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            รวมรายการผลงานและโปรเจกต์ที่ผ่านมา
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="ค้นหาโปรเจกต์..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-10 pr-4 text-sm text-zinc-900 placeholder-zinc-450 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>
      </header>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filteredPortfolios.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <p className="text-zinc-500 dark:text-zinc-400">ไม่พบข้อมูลโปรเจกต์ที่ต้องการค้นหา</p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPortfolios.map((project) => (
            <div
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-250/50 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md cursor-pointer dark:border-zinc-800/50 dark:bg-zinc-900"
            >
              {/* Cover Image */}
              <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                <Image
                  src={project.imageUrl || "/assets/portfolio-default.webp"}
                  alt={project.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-6 space-y-3">
                <h3 className="text-base font-semibold text-zinc-850 dark:text-zinc-100 group-hover:text-zinc-950 dark:group-hover:text-zinc-50">
                  {project.name}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-405 line-clamp-3 leading-relaxed">
                  {project.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modern Minimalist Project Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Modal Backdrop overlay */}
          <div
            className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedProject(null)}
          />

          {/* Modal Content Card */}
          <div className="relative z-10 w-full max-w-2xl transform overflow-hidden rounded-2xl border border-zinc-200/55 bg-white shadow-2xl transition-all dark:border-zinc-800/55 dark:bg-zinc-900 animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100/80 text-zinc-600 backdrop-blur transition-all duration-200 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:bg-zinc-700"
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

            {/* Modal Cover Image */}
            <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
              <Image
                src={selectedProject.info?.imageUrl || selectedProject.info?.imageUrl || "/assets/portfolio-default.webp"}
                alt={selectedProject.name}
                fill
                sizes="(max-width: 1024px) 100vw, 768px"
                className="object-cover"
              />
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  {selectedProject.name}
                </h2>
                <p className="text-sm font-medium text-zinc-450 dark:text-zinc-405 leading-relaxed whitespace-pre-line">
                  {selectedProject.detail}
                </p>
              </div>

              {selectedProject.info?.describtion && (
                <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-850 pt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Project Details
                  </h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-350 leading-relaxed whitespace-pre-line">
                    {selectedProject.info.describtion}
                  </p>
                </div>
              )}

              {/* Action Links */}
              {selectedProject.info?.linkto?.url && (
                <div className="flex justify-end pt-4 border-t border-zinc-100 dark:border-zinc-850">
                  <a
                    href={selectedProject.info.linkto.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="h-4 w-4"
                    >
                      <path d="M15 3h6v6" />
                      <path d="M10 14 21 3" />
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    </svg>
                    {selectedProject.info.linkto.name || "Visit Website"}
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
