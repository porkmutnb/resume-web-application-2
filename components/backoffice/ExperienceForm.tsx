"use client";

import React, { useState, useEffect } from "react";
import { ref, set, get } from "firebase/database";
import { db } from "@/lib/firebase";
import { ExperinceMe } from "@/types/resume";

interface ExperienceFormProps {
  editingExperience: ExperinceMe | null;
  experiences: ExperinceMe[];
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export default function ExperienceForm({
  editingExperience,
  experiences,
  onSaveSuccess,
  onCancel,
}: ExperienceFormProps) {
  const [expName, setExpName] = useState("");
  const [expClient, setExpClient] = useState("");
  const [expPosition, setExpPosition] = useState("");
  const [expStartDate, setExpStartDate] = useState("");
  const [expEndDate, setExpEndDate] = useState("");
  const [expProject, setExpProject] = useState("");
  const [expResponsibility, setExpResponsibility] = useState("");
  const [expVisible, setExpVisible] = useState(true);
  const [savingExp, setSavingExp] = useState(false);

  useEffect(() => {
    if (editingExperience) {
      setExpName(editingExperience.name || "");
      setExpClient(editingExperience.client || "");
      setExpPosition(editingExperience.position || "");
      setExpStartDate(editingExperience.startDate || "");
      setExpEndDate(editingExperience.endDate || "");
      setExpProject(editingExperience.detail?.project || "");
      setExpResponsibility(editingExperience.detail?.responsibility || "");
      setExpVisible(editingExperience.visible !== false);
    } else {
      setExpName("");
      setExpClient("");
      setExpPosition("");
      setExpStartDate("");
      setExpEndDate("");
      setExpProject("");
      setExpResponsibility("");
      setExpVisible(true);
    }
  }, [editingExperience]);

  const handleExpSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExp(true);
    try {
      // Helper function to format database lists reliably
      const formatList = <T,>(val: unknown): T[] => {
        if (!val) return [];
        if (Array.isArray(val)) {
          return val.filter(Boolean) as T[];
        }
        if (typeof val === 'object') {
          return Object.values(val) as T[];
        }
        return [];
      };

      // Fetch the current experiences list dynamically to ensure we get the absolute latest state
      const snapshot = await get(ref(db, "experience"));
      const currentDbList = formatList<ExperinceMe>(snapshot.val());

      if (editingExperience) {
        // Edit Mode: Save to experience/${editingExperience.id} key
        const updatedItem: ExperinceMe = {
          id: editingExperience.id,
          name: expName,
          client: expClient,
          position: expPosition,
          startDate: expStartDate,
          endDate: expEndDate,
          visible: expVisible,
          detail: {
            project: expProject,
            responsibility: expResponsibility,
          },
        };
        await set(ref(db, `experience/${editingExperience.id}`), updatedItem);
      } else {
        // Create Mode: Auto-increment ID based on the max ID in DB
        const maxId = currentDbList.length > 0 ? Math.max(...currentDbList.map((i) => i.id)) : 0;
        const newId = maxId + 1;

        const newItem: ExperinceMe = {
          id: newId,
          name: expName,
          client: expClient,
          position: expPosition,
          startDate: expStartDate,
          endDate: expEndDate,
          visible: expVisible,
          detail: {
            project: expProject,
            responsibility: expResponsibility,
          },
        };

        // Save using newId as the Firebase key
        await set(ref(db, `experience/${newId}`), newItem);
      }

      onSaveSuccess();
    } catch (err) {
      console.error("Error saving experience:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setSavingExp(false);
    }
  };

  return (
    <form onSubmit={handleExpSave} className="space-y-5">
      <div className="border-b pb-2 mb-4 dark:border-zinc-800">
        <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {editingExperience ? "Edit Experience Details" : "Create New Experience"}
        </h4>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Company / Workplace Name
          </label>
          <input
            type="text"
            required
            value={expName}
            onChange={(e) => setExpName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="ชื่อบริษัท หรือสถาบัน"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Position
          </label>
          <input
            type="text"
            required
            value={expPosition}
            onChange={(e) => setExpPosition(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น Senior Frontend Developer"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Start Date
          </label>
          <input
            type="text"
            required
            value={expStartDate}
            onChange={(e) => setExpStartDate(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น ม.ค. 2024"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            End Date
          </label>
          <input
            type="text"
            required
            value={expEndDate}
            onChange={(e) => setExpEndDate(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น ปัจจุบัน หรือ ธ.ค. 2025"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Project / Client (Optional)
          </label>
          <input
            type="text"
            value={expClient}
            onChange={(e) => setExpClient(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="ชื่อโปรเจกต์ หรือลูกค้า"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Project Details / Systems (Optional)
          </label>
          <input
            type="text"
            value={expProject}
            onChange={(e) => setExpProject(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น ระบบการเงิน, โมบายแอปพลิเคชัน"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Responsibility Description
        </label>
        <textarea
          rows={5}
          value={expResponsibility}
          onChange={(e) => setExpResponsibility(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 leading-relaxed"
          placeholder="รายละเอียดหน้าที่รับผิดชอบและการใช้งานเทคโนโลยีหลัก (แนะนำเขียนแยกบรรทัด)..."
        />
      </div>

      <div className="flex items-center gap-2 py-1">
        <input
          type="checkbox"
          id="expVisible"
          checked={expVisible}
          onChange={(e) => setExpVisible(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-900"
        />
        <label htmlFor="expVisible" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
          แสดงข้อมูลส่วนนี้บนหน้าเว็บหลัก (Visible)
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={savingExp}
          className="rounded-xl bg-zinc-900 text-white px-6 py-2.5 text-sm font-semibold hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
        >
          {savingExp ? "Saving..." : "Save Experience"}
        </button>
      </div>
    </form>
  );
}
