"use client";

import { useEffect, useState } from "react";

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if the user has already made a choice
    const savedConsent = localStorage.getItem("cookie-consent");
    if (!savedConsent) {
      // Display the banner after a 1.5 second delay for a smooth entrance
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleChoice = (choice: "accepted" | "declined") => {
    localStorage.setItem("cookie-consent", choice);
    setShowBanner(false);

    // Dispatch custom event to notify GoogleAnalytics component in real-time
    const event = new CustomEvent("cookie-consent-change", { detail: choice });
    window.dispatchEvent(event);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-[calc(100vw-3rem)] sm:w-96 transform animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/90 p-5 shadow-2xl backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90 transition-all duration-300">
        
        {/* Glow Blue Highlight to match Lightblue Color System */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-400 via-sky-400 to-indigo-400" />
        
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            {/* Cookie icon */}
            <div className="rounded-xl bg-zinc-100 p-2 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300 shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
                <path d="M8.5 8.5v.01" />
                <path d="M16 15.5v.01" />
                <path d="M12 12v.01" />
                <path d="M11 17v.01" />
                <path d="M7 14v.01" />
              </svg>
            </div>
            
            <div className="space-y-1 text-left">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                นโยบายการใช้คุกกี้ (Cookie Policy)
              </h4>
              <p className="text-xs text-zinc-650 dark:text-zinc-405 leading-relaxed">
                เราใช้คุกกี้เพื่อวัดประสิทธิภาพการเข้าชมและวิเคราะห์ข้อมูลเว็บไซต์อย่างปลอดภัยตามมาตรฐาน 
                คุณสามารถเลือกยินยอมหรือปฏิเสธการเก็บข้อมูลคุกกี้เพื่อวัดสถิติได้ครับ
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-zinc-100 dark:border-zinc-900">
            <button
              onClick={() => handleChoice("declined")}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              ปฏิเสธ
            </button>
            <button
              onClick={() => handleChoice("accepted")}
              className="px-4 py-1.5 rounded-lg bg-zinc-900 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors cursor-pointer shadow-sm"
            >
              ยอมรับทั้งหมด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
