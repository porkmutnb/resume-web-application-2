"use client";

import React from "react";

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

interface SidebarProps {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  user: { email: string | null } | null;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
  profileData?: { firstName: string; nickName: string } | null;
  loadingProfile?: boolean;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  isOpen,
  onClose,
  profileData,
  loadingProfile = false,
}: SidebarProps) {
  const menuItems = [
    { key: "profile", label: "Profile", icon: "👤" },
    { key: "about", label: "About Info", icon: "ℹ️" },
    { key: "interests", label: "Interest & Focus", icon: "🎯" },
    { key: "education", label: "Education", icon: "🎓" },
    { key: "experience", label: "Experience", icon: "💼" },
    { key: "skills", label: "Skills", icon: "⚡" },
    { key: "awards", label: "Awards & Certs", icon: "🏆" },
    { key: "portfolio", label: "Portfolio", icon: "📁" },
    { key: "resumes", label: "Resumes", icon: "📄" },
    { key: "contact", label: "Contact Info", icon: "📞" },
    { key: "analytics", label: "Analytics (สถิติ)", icon: "📊" },
  ] as const;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm transition-opacity md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-zinc-200 bg-white p-6 transition-transform duration-300 ease-in-out dark:border-zinc-850 dark:bg-zinc-900 flex flex-col justify-between shrink-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:flex`}
      >
        <div className="space-y-6">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-zinc-150 pb-4 dark:border-zinc-800">
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-base dark:bg-zinc-100 select-none">
                💻
              </span>
              <div className="overflow-hidden">
                {loadingProfile ? (
                  <div className="h-4 w-28 bg-zinc-100 dark:bg-zinc-800 rounded animate-pulse" />
                ) : (
                  <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[140px]" title={profileData?.firstName ? `${profileData.firstName} (${profileData.nickName || ""})` : "Admin Panel"}>
                    {profileData?.firstName ? `${profileData.firstName} (${profileData.nickName || ""})` : "Admin Panel"}
                  </h2>
                )}
                <span className="text-[10px] font-mono text-zinc-450 dark:text-zinc-500">
                  Backoffice
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="md:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-650 dark:border-zinc-800 dark:text-zinc-400 cursor-pointer"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key);
                    onClose(); // Close on mobile click
                  }}
                  className={`w-full flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm"
                      : "text-zinc-550 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-200"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="border-t border-zinc-150 pt-4 dark:border-zinc-800 space-y-3">
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
              {user?.email || "Unknown User"}
            </div>
            <div className="text-[10px] text-zinc-400 dark:text-zinc-500">
              Role: System Administrator
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200/80 bg-red-50/50 py-2 text-xs font-semibold text-red-650 transition-colors duration-200 hover:bg-red-50 hover:text-red-700 dark:border-red-950/20 dark:bg-red-950/10 dark:text-red-400 dark:hover:bg-red-950/25 cursor-pointer"
          >
            Logout Dashboard
          </button>
        </div>
      </aside>
    </>
  );
}
