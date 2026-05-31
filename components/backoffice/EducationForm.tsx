"use client";

import React, { useState, useEffect } from "react";
import { ref, set, get } from "firebase/database";
import { db } from "@/lib/firebase";
import { EducationMe } from "@/types/resume";

interface EducationFormProps {
  editingEducation: EducationMe | null;
  educations: EducationMe[];
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export default function EducationForm({
  editingEducation,
  educations,
  onSaveSuccess,
  onCancel,
}: EducationFormProps) {
  const [eduName, setEduName] = useState("");
  const [eduDepart, setEduDepart] = useState("");
  const [eduStudiesYear, setEduStudiesYear] = useState("");
  const [eduGraduateYear, setEduGraduateYear] = useState("");
  const [eduGpa, setEduGpa] = useState("");
  const [eduVisible, setEduVisible] = useState(true);
  const [savingEdu, setSavingEdu] = useState(false);

  useEffect(() => {
    if (editingEducation) {
      setEduName(editingEducation.name || "");
      setEduDepart(editingEducation.depart || "");
      setEduStudiesYear(editingEducation.studiesYear || "");
      setEduGraduateYear(editingEducation.graduateYear || "");
      setEduGpa(editingEducation.gpa || "");
      setEduVisible(editingEducation.visible !== false);
    } else {
      setEduName("");
      setEduDepart("");
      setEduStudiesYear("");
      setEduGraduateYear("");
      setEduGpa("");
      setEduVisible(true);
    }
  }, [editingEducation]);

  const handleEduSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEdu(true);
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

      // Fetch the current educations list dynamically to prevent duplicates
      const snapshot = await get(ref(db, "education"));
      const currentDbList = formatList<EducationMe>(snapshot.val());

      if (editingEducation) {
        // Edit Mode: Save to education/${editingEducation.id} key
        const updatedItem: EducationMe = {
          id: editingEducation.id,
          name: eduName,
          depart: eduDepart,
          studiesYear: eduStudiesYear,
          graduateYear: eduGraduateYear,
          gpa: eduGpa,
          visible: eduVisible,
        };
        await set(ref(db, `education/${editingEducation.id}`), updatedItem);
      } else {
        // Create Mode: Auto-increment ID based on the max ID in DB
        const maxId = currentDbList.length > 0 ? Math.max(...currentDbList.map((i) => i.id)) : 0;
        const newId = maxId + 1;

        const newItem: EducationMe = {
          id: newId,
          name: eduName,
          depart: eduDepart,
          studiesYear: eduStudiesYear,
          graduateYear: eduGraduateYear,
          gpa: eduGpa,
          visible: eduVisible,
        };

        // Save using newId as the Firebase key
        await set(ref(db, `education/${newId}`), newItem);
      }

      onSaveSuccess();
    } catch (err) {
      console.error("Error saving education:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setSavingEdu(false);
    }
  };

  return (
    <form onSubmit={handleEduSave} className="space-y-5">
      <div className="border-b pb-2 mb-4 dark:border-zinc-800">
        <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {editingEducation ? "Edit Education Details" : "Create New Education"}
        </h4>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Institution Name
          </label>
          <input
            type="text"
            required
            value={eduName}
            onChange={(e) => setEduName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="ชื่อสถาบันการศึกษา"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Degree / Major
          </label>
          <input
            type="text"
            required
            value={eduDepart}
            onChange={(e) => setEduDepart(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="คณะ / สาขาวิชา"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Studies Year (Start)
          </label>
          <input
            type="text"
            required
            value={eduStudiesYear}
            onChange={(e) => setEduStudiesYear(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น 2018"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Graduate Year (End)
          </label>
          <input
            type="text"
            required
            value={eduGraduateYear}
            onChange={(e) => setEduGraduateYear(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น 2022"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            GPA (Optional)
          </label>
          <input
            type="text"
            value={eduGpa}
            onChange={(e) => setEduGpa(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น 3.50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 py-1">
        <input
          type="checkbox"
          id="eduVisible"
          checked={eduVisible}
          onChange={(e) => setEduVisible(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-900"
        />
        <label htmlFor="eduVisible" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
          แสดงข้อมูลการศึกษานี้บนหน้าเว็บหลัก (Visible)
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
          disabled={savingEdu}
          className="rounded-xl bg-zinc-900 text-white px-6 py-2.5 text-sm font-semibold hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
        >
          {savingEdu ? "Saving..." : "Save Education"}
        </button>
      </div>
    </form>
  );
}
