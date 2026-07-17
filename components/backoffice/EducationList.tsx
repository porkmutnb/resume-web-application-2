"use client";

import React, { useState, useEffect } from "react";
import { EducationMe } from "@/types/resume";

interface EducationListProps {
  educations: EducationMe[];
  loadingEducations: boolean;
  onEdit: (edu: EducationMe, index: number) => void;
  onDelete: (id: number) => void;
  onSaveOrder: (newOrder: EducationMe[]) => Promise<void>;
}

export default function EducationList({
  educations,
  loadingEducations,
  onEdit,
  onDelete,
  onSaveOrder,
}: EducationListProps) {
  const [localEducations, setLocalEducations] = useState<EducationMe[]>([]);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  useEffect(() => {
    setLocalEducations(educations);
  }, [educations]);

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault(); // Necessary to allow dropping
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    // Triggered when leaving a drag target
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedId === null) return;

    setLocalEducations((prev) => {
      const draggedIndex = prev.findIndex((item) => item.id === draggedId);
      if (draggedIndex === -1 || draggedIndex === targetIndex) return prev;

      const updatedList = [...prev];
      const [draggedItem] = updatedList.splice(draggedIndex, 1);
      updatedList.splice(targetIndex, 0, draggedItem);

      return updatedList;
    });

    setDraggedId(null);
    setDragOverIndex(null);
  };

  const isOrderChanged =
    JSON.stringify(localEducations.map((e) => e.id)) !==
    JSON.stringify(educations.map((e) => e.id));

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    try {
      await onSaveOrder(localEducations);
    } catch (err) {
      console.error("Failed to save education order:", err);
      alert("ไม่สามารถบันทึกลำดับข้อมูลได้");
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Save Order Banner */}
      {isOrderChanged && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 dark:bg-zinc-950 dark:border-zinc-800 gap-3 text-xs sm:text-sm animate-fade-in shadow-sm">
          <span className="text-zinc-650 dark:text-zinc-455 font-semibold flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="h-4.5 w-4.5 text-zinc-500 dark:text-zinc-400"
            >
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            ลำดับการแสดงผลเปลี่ยนไป (ย้ายตำแหน่งแล้ว)
          </span>
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                setLocalEducations(educations);
                setDraggedId(null);
              }}
              disabled={savingOrder}
              className="rounded-lg px-3 py-1.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer font-bold text-xs transition-colors disabled:opacity-50"
            >
              Reset
            </button>
            <button
              onClick={handleSaveOrder}
              disabled={savingOrder}
              className="rounded-lg px-4 py-1.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer font-bold text-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              {savingOrder ? (
                <span>Saving...</span>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="h-3 w-3"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>บันทึกลำดับการแสดงผล</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {loadingEducations ? (
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
        </div>
      ) : localEducations.length === 0 ? (
        <div className="text-center py-10 text-sm text-zinc-400">
          ยังไม่มีข้อมูลประวัติการศึกษา
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border-t border-b border-transparent">
          {localEducations.map((edu, index) => {
            const currentDraggedIndex = localEducations.findIndex((item) => item.id === draggedId);
            const isDragOver = dragOverIndex === index && draggedId !== edu.id;
            const borderIndicator = isDragOver
              ? currentDraggedIndex !== -1 && currentDraggedIndex < index
                ? "border-b-2 border-dashed border-zinc-400 dark:border-zinc-650 pb-2"
                : "border-t-2 border-dashed border-zinc-400 dark:border-zinc-650 pt-2"
              : "";

            return (
              <div
                key={edu.id}
                draggable={!savingOrder}
                onDragStart={(e) => handleDragStart(e, edu.id)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 transition-all duration-150 select-none ${
                  draggedId === edu.id
                    ? "opacity-30 bg-zinc-50 dark:bg-zinc-800/30 scale-[0.99] rounded-xl px-2 border border-zinc-250 dark:border-zinc-800"
                    : ""
                } ${borderIndicator}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* Grip Handle */}
                  <div
                    className="flex items-center p-1.5 text-zinc-400 hover:text-zinc-650 dark:text-zinc-700 dark:hover:text-zinc-500 cursor-grab active:cursor-grabbing transition-colors shrink-0"
                    title="ลากเพื่อสลับลำดับ"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                    >
                      <circle cx="9" cy="5" r="1" />
                      <circle cx="9" cy="12" r="1" />
                      <circle cx="9" cy="19" r="1" />
                      <circle cx="15" cy="5" r="1" />
                      <circle cx="15" cy="12" r="1" />
                      <circle cx="15" cy="19" r="1" />
                    </svg>
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm sm:text-base truncate">
                        {edu.name}
                      </h4>
                      <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
                        ({edu.studiesYear} - {edu.graduateYear})
                      </span>
                      {!edu.visible && (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[9px] font-bold text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400 shrink-0">
                          Hidden
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="truncate">{edu.depart}</span>
                      {edu.gpa && (
                        <span className="rounded-full bg-zinc-105 px-2 py-0.5 text-[10px] font-semibold text-zinc-650 dark:bg-zinc-950 dark:text-zinc-400 shrink-0">
                          GPA {edu.gpa}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onEdit(edu, index)}
                    disabled={isOrderChanged || savingOrder}
                    className={`rounded-lg border border-zinc-200 bg-white p-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-opacity ${
                      isOrderChanged || savingOrder
                        ? "opacity-40 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    title={
                      isOrderChanged
                        ? "กรุณาบันทึกลำดับข้อมูลก่อนทำการแก้ไข"
                        : "แก้ไข"
                    }
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(edu.id)}
                    disabled={isOrderChanged || savingOrder}
                    className={`rounded-lg border border-red-200 bg-red-50 p-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-950/20 dark:bg-red-950/15 dark:text-red-400 dark:hover:bg-red-950/25 transition-opacity ${
                      isOrderChanged || savingOrder
                        ? "opacity-40 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    title={
                      isOrderChanged
                        ? "กรุณาบันทึกลำดับข้อมูลก่อนทำการลบ"
                        : "ลบ"
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
