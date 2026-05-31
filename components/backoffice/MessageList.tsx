"use client";

import React, { useState } from "react";

export interface UserMessage {
  key: string;
  name: string;
  email: string;
  message: string;
  timestamp: number;
}

interface MessageListProps {
  messages: UserMessage[];
  loadingMessages: boolean;
  onDelete: (key: string) => void;
}

export default function MessageList({
  messages,
  loadingMessages,
  onDelete,
}: MessageListProps) {
  const [selectedMessage, setSelectedMessage] = useState<UserMessage | null>(null);

  const formatDate = (timestamp: number) => {
    try {
      return new Date(timestamp).toLocaleString("th-TH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return "ไม่ระบุเวลา";
    }
  };

  return (
    <div className="space-y-4 animate-fade-in pt-4 border-t border-zinc-150 dark:border-zinc-850">
      <div className="border-b pb-2 dark:border-zinc-800">
        <h3 className="text-md font-bold text-zinc-800 dark:text-zinc-200">
          ข้อความจากผู้เยี่ยมชม (Visitor Messages)
        </h3>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
          รายการข้อความทั้งหมดที่ผู้เยี่ยมชมติดต่อมาผ่านหน้าเว็บหลัก
        </p>
      </div>

      {loadingMessages ? (
        <div className="animate-pulse space-y-3">
          <div className="h-14 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          <div className="h-14 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
        </div>
      ) : messages.length === 0 ? (
        <div className="text-center py-8 text-sm text-zinc-400">
          ยังไม่มีข้อความติดต่อเข้ามา
        </div>
      ) : (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.key}
              className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200/60 bg-zinc-50/50 p-4 dark:border-zinc-850 dark:bg-zinc-900/40 hover:bg-zinc-50 dark:hover:bg-zinc-900/70 transition-colors duration-150"
            >
              <div className="space-y-1 overflow-hidden">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                    {msg.name}
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    {formatDate(msg.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[250px] sm:max-w-md">
                  {msg.message}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSelectedMessage(msg)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  View
                </button>
                <button
                  onClick={() => onDelete(msg.key)}
                  className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-950/20 dark:bg-red-950/15 dark:text-red-400 dark:hover:bg-red-950/25 cursor-pointer"
                  title="ลบข้อความ"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Message Viewer Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 animate-fade-in">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
              <div>
                <h4 className="font-bold text-zinc-900 dark:text-zinc-50 text-base">
                  จาก: {selectedMessage.name}
                </h4>
                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="text-xs text-zinc-500 dark:text-zinc-400 hover:underline"
                >
                  {selectedMessage.email}
                </a>
              </div>
              <span className="text-[10px] font-mono text-zinc-450 dark:text-zinc-500 shrink-0">
                {formatDate(selectedMessage.timestamp)}
              </span>
            </div>

            <div className="py-4 my-2 text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed max-h-[300px] overflow-y-auto">
              {selectedMessage.message}
            </div>

            <div className="flex justify-end pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => setSelectedMessage(null)}
                className="rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
