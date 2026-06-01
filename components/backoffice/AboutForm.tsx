"use client";

import React, { useState, useEffect } from "react";
import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { AboutMe, CelebrityFavorite } from "@/types/resume";

interface AboutFormProps {
  initialData: AboutMe | null;
  loading: boolean;
  onSaveSuccess: () => void;
}

export default function AboutForm({
  initialData,
  loading,
  onSaveSuccess,
}: AboutFormProps) {
  const [description, setDescription] = useState("");
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [newHobby, setNewHobby] = useState("");
  const [figures, setFigures] = useState<CelebrityFavorite[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description || "");
      setHobbies(initialData.hobbies || []);
      setFigures(initialData.celebrityFavoriteList || []);
    }
  }, [initialData]);

  // Hobbies management
  const handleAddHobby = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHobby.trim() && !hobbies.includes(newHobby.trim())) {
      setHobbies([...hobbies, newHobby.trim()]);
      setNewHobby("");
    }
  };

  const handleRemoveHobby = (hobbyToRemove: string) => {
    setHobbies(hobbies.filter((h) => h !== hobbyToRemove));
  };

  // Inspiring Figures management
  const handleAddFigure = () => {
    const newId =
      figures.length > 0 ? Math.max(...figures.map((f) => f.id)) + 1 : 1;
    setFigures([...figures, { id: newId, name: "", link: "" }]);
  };

  const handleUpdateFigure = (
    id: number,
    field: keyof CelebrityFavorite,
    value: string | number
  ) => {
    setFigures(
      figures.map((fig) => (fig.id === id ? { ...fig, [field]: value } : fig))
    );
  };

  const handleRemoveFigure = (id: number) => {
    setFigures(figures.filter((fig) => fig.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setShowSuccess(false);

    try {
      // Filter out empty figures
      const cleanedFigures = figures.filter((f) => f.name.trim() !== "");
      
      const updatedAbout: AboutMe = {
        description,
        hobbies,
        celebrityFavoriteList: cleanedFigures,
      };

      // Direct write to Firebase Realtime Database path `aboutMe`
      await set(ref(db, "aboutMe"), updatedAbout);

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      onSaveSuccess();
    } catch (err) {
      console.error("Error saving About Me data:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-800 rounded" />
        <div className="h-28 w-full bg-zinc-150 dark:bg-zinc-850 rounded-lg" />
        <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-800 rounded" />
        <div className="h-10 w-full bg-zinc-150 dark:bg-zinc-850 rounded-lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
      {showSuccess && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800 dark:bg-green-950/20 dark:text-green-300">
          ✓ บันทึกข้อมูลประวัติและข้อมูลแนะนำตัวสำเร็จเรียบร้อย!
        </div>
      )}

      {/* Bio / Description */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
          Bio / Description (ประวัติย่อ)
        </label>
        <textarea
          required
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 leading-relaxed"
          placeholder="เขียนอธิบายเกี่ยวกับประวัติส่วนตัว ทัศนคติ หรือสิ่งที่กำลังโฟกัสในปัจจุบัน..."
        />
      </div>

      {/* Hobbies & Interests */}
      <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
          Hobbies & Interests (งานอดิเรกและความสนใจ)
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={newHobby}
            onChange={(e) => setNewHobby(e.target.value)}
            className="flex-1 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เพิ่มงานอดิเรก เช่น ปั่นจักรยาน, พัฒนาโปรเจกต์ Open-source"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleAddHobby(e);
              }
            }}
          />
          <button
            type="button"
            onClick={handleAddHobby}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-zinc-850 dark:hover:bg-zinc-200 transition-colors"
          >
            เพิ่ม
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {hobbies.map((hobby, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-750 transition-colors"
            >
              {hobby}
              <button
                type="button"
                onClick={() => handleRemoveHobby(hobby)}
                className="text-zinc-450 hover:text-zinc-700 dark:hover:text-zinc-300 font-bold ml-0.5 cursor-pointer text-xs"
                aria-label={`ลบงานอดิเรก ${hobby}`}
              >
                ✕
              </button>
            </span>
          ))}
          {hobbies.length === 0 && (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">
              ไม่มีข้อมูลงานอดิเรกในขณะนี้ กรุณาเพิ่มหัวข้อด้านบน
            </p>
          )}
        </div>
      </div>

      {/* Inspiring Figures */}
      <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Inspiring Figures (บุคคลที่เป็นแรงบันดาลใจ)
          </label>
          <button
            type="button"
            onClick={handleAddFigure}
            className="text-xs font-semibold text-zinc-900 dark:text-zinc-150 hover:underline inline-flex items-center gap-1"
          >
            ➕ เพิ่มรายชื่อบุคคล
          </button>
        </div>

        <div className="space-y-3">
          {figures.map((fig) => (
            <div
              key={fig.id}
              className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-zinc-50/50 dark:bg-zinc-950/20 p-3 rounded-lg border border-zinc-150 dark:border-zinc-850"
            >
              <div className="w-full sm:w-1/3">
                <input
                  type="text"
                  required
                  value={fig.name}
                  onChange={(e) =>
                    handleUpdateFigure(fig.id, "name", e.target.value)
                  }
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  placeholder="ชื่อบุคคล (เช่น Linus Torvalds)"
                />
              </div>
              <div className="w-full sm:flex-1">
                <input
                  type="url"
                  value={fig.link}
                  onChange={(e) =>
                    handleUpdateFigure(fig.id, "link", e.target.value)
                  }
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  placeholder="ลิงก์อ้างอิง/ข้อมูลเพิ่มเติม (เช่น https://wikipedia.org/...)"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveFigure(fig.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors self-end sm:self-auto"
              >
                ลบออก
              </button>
            </div>
          ))}
          {figures.length === 0 && (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">
              ไม่มีข้อมูลบุคคลที่เป็นแรงบันดาลใจในขณะนี้ คลิก "เพิ่มรายชื่อบุคคล" เพื่อเพิ่มข้อมูล
            </p>
          )}
        </div>
      </div>

      {/* Form Submission */}
      <div className="flex justify-end pt-4 border-t border-zinc-100 dark:border-zinc-800">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-zinc-850 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
        >
          {isSaving ? "⏳ กำลังบันทึกข้อมูล..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
