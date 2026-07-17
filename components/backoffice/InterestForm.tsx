"use client";

import React, { useState, useEffect } from "react";
import { InterestMe } from "@/types/resume";
import { updateInterests } from "@/services/resumeService";

interface InterestFormProps {
  interestsData: InterestMe | null;
  loadingInterests: boolean;
  onSaveSuccess: () => void;
}

export default function InterestForm({
  interestsData,
  loadingInterests,
  onSaveSuccess,
}: InterestFormProps) {
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Drag and Drop States
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dragDirection, setDragDirection] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    if (interestsData && interestsData.paragraphList) {
      // Ensure we filter out falsy elements
      setParagraphs(interestsData.paragraphList.filter(Boolean));
    } else {
      setParagraphs([""]);
    }
  }, [interestsData]);

  const handleAddParagraph = () => {
    if (paragraphs.length >= 3) {
      alert("ระบบจำกัดจำนวนย่อหน้าได้สูงสุด 3 ย่อหน้าเท่านั้นครับ");
      return;
    }
    setParagraphs([...paragraphs, ""]);
  };

  const handleRemoveParagraph = (index: number) => {
    if (paragraphs.length <= 1) {
      alert("ระบบต้องการข้อมูลความสนใจขั้นต่ำอย่างน้อย 1 ย่อหน้าครับ");
      return;
    }
    setParagraphs(paragraphs.filter((_, idx) => idx !== index));
  };

  const handleTextChange = (index: number, text: string) => {
    setParagraphs(paragraphs.map((p, idx) => (idx === index ? text : p)));
  };

  // HTML5 Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    // For Firefox compatibility
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    setDragOverIndex(index);
    if (index < draggedIndex) {
      setDragDirection("up");
    } else {
      setDragDirection("down");
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
    setDragDirection(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
    setDragDirection(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;

    const updated = [...paragraphs];
    const [draggedItem] = updated.splice(draggedIndex, 1);
    updated.splice(targetIndex, 0, draggedItem);

    setParagraphs(updated);
    handleDragEnd();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Filter out any completely empty paragraphs
    const cleanParagraphs = paragraphs.map((p) => p.trim()).filter(Boolean);
    if (cleanParagraphs.length < 1) {
      alert("กรุณากรอกข้อมูลย่อหน้าความสนใจอย่างน้อย 1 ย่อหน้า");
      return;
    }

    setSaving(true);
    setSaveSuccess(false);
    try {
      const updatedData: InterestMe = {
        paragraphList: cleanParagraphs,
      };

      await updateInterests(updatedData);
      setParagraphs(cleanParagraphs); // Sync clean list
      setSaveSuccess(true);
      onSaveSuccess();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving interest & focus data:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (loadingInterests) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-28 w-full bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
        <div className="h-28 w-full bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in">
      {saveSuccess && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800 dark:bg-green-950/20 dark:text-green-300 animate-fade-in">
          ✓ บันทึกข้อมูลความสนใจเรียบร้อย!
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">
            รายการย่อหน้าความสนใจ ({paragraphs.length}/3 ย่อหน้า)
          </span>
          {paragraphs.length < 3 && (
            <button
              type="button"
              onClick={handleAddParagraph}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
            >
              + Add Paragraph
            </button>
          )}
        </div>

        <div className="space-y-4">
          {paragraphs.map((paragraph, index) => {
            const isDragging = draggedIndex === index;
            const isOver = dragOverIndex === index;
            const borderClasses =
              isOver && dragDirection === "up"
                ? "border-t-2 border-t-zinc-650 dark:border-t-zinc-400 border-dashed"
                : isOver && dragDirection === "down"
                ? "border-b-2 border-b-zinc-650 dark:border-b-zinc-400 border-dashed"
                : "border-zinc-200 dark:border-zinc-850";

            return (
              <div
                key={index}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDragEnd={handleDragEnd}
                onDrop={(e) => handleDrop(e, index)}
                className={`group relative flex gap-4 rounded-xl border bg-zinc-50/10 p-4 transition-all duration-200 ${borderClasses} ${
                  isDragging ? "opacity-40 scale-[0.98] border-zinc-300 dark:border-zinc-700" : ""
                } hover:bg-zinc-50/30 dark:hover:bg-zinc-900/10`}
              >
                {/* Drag Grip Handle */}
                <div className="flex shrink-0 items-center justify-center cursor-grab active:cursor-grabbing select-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="h-5 w-5 text-zinc-400 group-hover:text-zinc-650 dark:text-zinc-650 dark:group-hover:text-zinc-400"
                  >
                    <circle cx="9" cy="5" r="1" />
                    <circle cx="9" cy="12" r="1" />
                    <circle cx="9" cy="19" r="1" />
                    <circle cx="15" cy="5" r="1" />
                    <circle cx="15" cy="12" r="1" />
                    <circle cx="15" cy="19" r="1" />
                  </svg>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5 dark:border-zinc-850">
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      ย่อหน้าที่ {index + 1}
                    </span>
                    {paragraphs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveParagraph(index)}
                        className="text-xs font-semibold text-red-650 hover:text-red-800 dark:text-red-400 dark:hover:text-red-350 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  <textarea
                    required
                    value={paragraph}
                    onChange={(e) => handleTextChange(index, e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-850 dark:bg-zinc-950 dark:text-zinc-100 resize-y"
                    placeholder={`พิมพ์ข้อความบรรยายความสนใจย่อหน้าที่ ${index + 1} เช่น สนใจการสร้าง Front-end ด้วย React และ TypeScript...`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end pt-3 border-t border-zinc-100 dark:border-zinc-850">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
        >
          {saving ? "Saving..." : "Save Interest & Focus"}
        </button>
      </div>
    </form>
  );
}
