"use client";

import React, { useState, useEffect } from "react";
import { subscribeToAbout } from "@/services/resumeService";
import { AboutMe } from "@/types/resume";
import { ProfileSkeleton } from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";

export default function AboutPage() {
  const [about, setAbout] = useState<AboutMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToAbout((data) => {
        setAbout(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Failed to subscribe to about data:", err);
      setTimeout(() => {
        setError("ไม่สามารถดึงข้อมูลประวัติส่วนตัวได้");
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-12 transition-colors duration-300">
      <header className="space-y-2 pt-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          About Me
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          ข้อมูลและประวัติโดยสังเขป
        </p>
      </header>

      {loading ? (
        <ProfileSkeleton />
      ) : !about ? (
        <p className="text-zinc-500 dark:text-zinc-400">ไม่มีข้อมูลประวัติส่วนตัวในระบบ</p>
      ) : (
        <div className="space-y-10">
          {/* Main Description */}
          <div className="prose prose-zinc dark:prose-invert max-w-none">
            <p className="text-base leading-8 text-zinc-650 dark:text-zinc-355 whitespace-pre-line">
              {about.description}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 pt-6 border-t border-zinc-200/50 dark:border-zinc-800/50">
            {/* Hobbies Subsection */}
            {about.hobbies && about.hobbies.length > 0 && (
              <div className="space-y-4">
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
                    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  <h3 className="text-md font-semibold text-zinc-900 dark:text-zinc-100">
                    Hobbies & Interests
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {about.hobbies.map((hobby, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-zinc-100 px-3.5 py-1 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:bg-zinc-200/60 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      {hobby}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Inspiring Figures Subsection */}
            {about.celebrityFavoriteList && about.celebrityFavoriteList.length > 0 && (
              <div className="space-y-4">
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
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <h3 className="text-md font-semibold text-zinc-900 dark:text-zinc-100">
                    Inspiring Figures
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {about.celebrityFavoriteList.map((celeb) => (
                    <li key={celeb.id} className="text-sm">
                      {celeb.link ? (
                        <a
                          href={celeb.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-zinc-850 hover:text-zinc-950 dark:text-zinc-250 dark:hover:text-zinc-50 hover:underline"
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
                          {celeb.name}
                        </a>
                      ) : (
                        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                          {celeb.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
