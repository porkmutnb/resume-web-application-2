"use client";

import React, { useState, useEffect } from "react";
import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { SkillMe } from "@/types/resume";

interface SkillsFormProps {
  skillsData: SkillMe | null;
  loadingSkills: boolean;
  onSaveSuccess: () => void;
}

export default function SkillsForm({
  skillsData,
  loadingSkills,
  onSaveSuccess,
}: SkillsFormProps) {
  const [tools, setTools] = useState<string[]>([]);
  const [workflows, setWorkflows] = useState<string[]>([]);
  const [newTool, setNewTool] = useState("");
  const [newWorkflow, setNewWorkflow] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (skillsData) {
      // Helper function to format list safely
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

      setTools(formatList<string>(skillsData.tools));
      setWorkflows(formatList<string>(skillsData.workflows));
    }
  }, [skillsData]);

  const handleAddTool = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTool = newTool.trim();
    if (cleanTool && !tools.includes(cleanTool)) {
      setTools([...tools, cleanTool]);
      setNewTool("");
    }
  };

  const handleRemoveTool = (tool: string) => {
    setTools(tools.filter((t) => t !== tool));
  };

  const handleAddWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFlow = newWorkflow.trim();
    if (cleanFlow && !workflows.includes(cleanFlow)) {
      setWorkflows([...workflows, cleanFlow]);
      setNewWorkflow("");
    }
  };

  const handleRemoveWorkflow = (flow: string) => {
    setWorkflows(workflows.filter((w) => w !== flow));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    try {
      await set(ref(db, "skills"), {
        tools,
        workflows,
      });
      setSaveSuccess(true);
      onSaveSuccess();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving skills:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (loadingSkills) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
        <div className="h-28 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in">
      <div className="border-b pb-2 dark:border-zinc-800">
        <h3 className="text-md font-bold text-zinc-800 dark:text-zinc-200">
          ทักษะและความสามารถ (Skills & Frameworks)
        </h3>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
          จัดการรายการเครื่องมือทางเทคโนโลยีและขั้นตอนวิธีการทำงานที่แสดงในหน้าหลัก
        </p>
      </div>

      {saveSuccess && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800 dark:bg-green-950/20 dark:text-green-300">
          ✓ บันทึกข้อมูลทักษะสำเร็จเรียบร้อย!
        </div>
      )}

      {/* 1. Tools & Technologies Section */}
      <div className="space-y-3 bg-zinc-50/50 border border-zinc-150 p-5 rounded-2xl dark:border-zinc-850 dark:bg-zinc-900/10">
        <div>
          <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            Tools & Technologies
          </h4>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            เครื่องมือเขียนโปรแกรม เฟรมเวิร์ก หรือ Library (เช่น React, Next.js, Firebase)
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newTool}
            onChange={(e) => setNewTool(e.target.value)}
            className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น React, Tailwind CSS"
          />
          <button
            type="button"
            onClick={handleAddTool}
            className="rounded-lg bg-zinc-900 text-white px-4 py-2 text-xs font-semibold hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer"
          >
            Add
          </button>
        </div>

        {tools.length === 0 ? (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 italic py-1 pl-1">
            ยังไม่มีรายการเครื่องมือ
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 pt-2">
            {tools.map((tool) => (
              <span
                key={tool}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white pl-3 pr-2 py-1 text-xs font-medium text-zinc-850 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-250 animate-fade-in"
              >
                {tool}
                <button
                  type="button"
                  onClick={() => handleRemoveTool(tool)}
                  className="rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                  aria-label={`Remove ${tool}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="h-3 w-3"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 2. Workflows & Methodologies Section */}
      <div className="space-y-3 bg-zinc-50/50 border border-zinc-150 p-5 rounded-2xl dark:border-zinc-850 dark:bg-zinc-900/10">
        <div>
          <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
            Workflows & Methodologies
          </h4>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            ขั้นตอนการพัฒนา หรือระเบียบวิธีที่เชี่ยวชาญ (เช่น Scrum, Responsive Web Design)
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newWorkflow}
            onChange={(e) => setNewWorkflow(e.target.value)}
            className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น Mobile-First Responsive Design"
          />
          <button
            type="button"
            onClick={handleAddWorkflow}
            className="rounded-lg bg-zinc-900 text-white px-4 py-2 text-xs font-semibold hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer"
          >
            Add
          </button>
        </div>

        {workflows.length === 0 ? (
          <p className="text-xs text-zinc-400 dark:text-zinc-500 italic py-1 pl-1">
            ยังไม่มีรายการขั้นตอนการทำงาน
          </p>
        ) : (
          <div className="space-y-2 pt-2 max-h-[220px] overflow-y-auto pr-1">
            {workflows.map((flow, index) => (
              <div
                key={flow}
                className="flex items-center justify-between gap-3 p-3.5 bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl animate-fade-in"
              >
                <div className="flex items-start gap-2.5">
                  <span className="text-[10px] font-mono text-zinc-400 mt-1">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    {flow}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveWorkflow(flow)}
                  className="text-xs font-bold text-red-600 hover:text-red-850 dark:text-red-400 dark:hover:text-red-350 cursor-pointer shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-3 border-t border-zinc-100 dark:border-zinc-850">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
        >
          {saving ? "Saving..." : "Save Skills"}
        </button>
      </div>
    </form>
  );
}
