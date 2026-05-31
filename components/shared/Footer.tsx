"use client";

import React, { useState, useEffect } from "react";
import { subscribeToContact } from "@/services/resumeService";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    try {
      const unsubscribe = subscribeToContact((data) => {
        if (data) {
          setEmail(data.email || "");
        }
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Failed to subscribe to contact in Footer:", err);
    }
  }, []);

  return (
    <footer className="w-full border-t border-zinc-200/40 bg-zinc-50/50 py-8 transition-colors duration-300 dark:border-zinc-800/40 dark:bg-zinc-950/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Brand/Credit */}
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              © {currentYear} cherMew. All rights reserved.
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              Built with Next.js (App Router), Tailwind CSS, and Firebase.
            </p>
          </div>

          {/* Dynamic Email Link */}
          {email && (
            <div className="flex items-center gap-6">
              <a
                href={`mailto:${email}`}
                className="text-xs text-zinc-500 transition-colors duration-200 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50 font-medium font-mono"
              >
                {email}
              </a>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
