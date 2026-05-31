"use client";

import React, { useState, useEffect, useRef } from "react";
import { ref, set, get } from "firebase/database";
import { db } from "@/lib/firebase";
import { ResumeMe } from "@/types/resume";
import { uploadResumePdf, deleteImageByUrl } from "@/lib/imageUtils";

interface ResumeFormProps {
  editingResume: ResumeMe | null;
  resumes: ResumeMe[];
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export default function ResumeForm({
  editingResume,
  resumes,
  onSaveSuccess,
  onCancel,
}: ResumeFormProps) {
  const [name, setName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [visible, setVisible] = useState(true);
  const [currentFileUrl, setCurrentFileUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "saving">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingResume) {
      setName(editingResume.name || "");
      setIsDefault(editingResume.default === true);
      setVisible(editingResume.visible !== false);
      setCurrentFileUrl(editingResume.link || "");
      setSelectedFile(null);
    } else {
      setName("");
      setIsDefault(false);
      setVisible(true);
      setCurrentFileUrl("");
      setSelectedFile(null);
    }
  }, [editingResume]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        alert("ขออภัยครับ ระบบรองรับเฉพาะไฟล์เอกสาร PDF (.pdf) เท่านั้น");
        e.target.value = "";
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // File validation: File is required on creation
    if (!currentFileUrl && !selectedFile) {
      alert("กรุณาเลือกไฟล์เอกสาร Resume (.pdf) ก่อนกดบันทึก");
      return;
    }

    setUploadStatus("uploading");
    try {
      // Helper function to format database lists reliably
      const formatList = <T,>(val: unknown): T[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val.filter(Boolean) as T[];
        if (typeof val === 'object') return Object.values(val) as T[];
        return [];
      };

      // 1. Upload Resume PDF to /file_resume
      let finalFileUrl = currentFileUrl;
      if (selectedFile) {
        // Uploads and automatically formats filename to [yyyyMMdd]_Resume_Pornthep_Wtp.pdf
        const newUrl = await uploadResumePdf(selectedFile);
        
        // Clean up old file from storage if updating
        if (editingResume && currentFileUrl) {
          await deleteImageByUrl(currentFileUrl);
        }
        
        finalFileUrl = newUrl;
      }

      setUploadStatus("saving");

      // 2. Fetch current list to determine auto-increment ID
      const snapshot = await get(ref(db, "myResumeList"));
      const currentDbList = formatList<ResumeMe>(snapshot.val());

      const targetId = editingResume 
        ? editingResume.id 
        : (currentDbList.length > 0 ? Math.max(...currentDbList.map((i) => i.id)) + 1 : 1);

      // 3. If this resume is set as default, we need to set all other resumes to default: false
      if (isDefault) {
        for (const item of currentDbList) {
          if (item.id !== targetId && item.default) {
            await set(ref(db, `myResumeList/${item.id}/default`), false);
          }
        }
      }

      const updatedItem: ResumeMe = {
        id: targetId,
        name,
        link: finalFileUrl,
        default: isDefault,
        visible,
      };

      await set(ref(db, `myResumeList/${targetId}`), updatedItem);
      onSaveSuccess();
    } catch (err) {
      console.error("Error saving resume document:", err);
      alert(err instanceof Error ? err.message : "บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setUploadStatus("idle");
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 animate-fade-in">
      <div className="border-b pb-2 mb-4 dark:border-zinc-800">
        <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {editingResume ? "แก้ไขข้อมูลเอกสาร Resume" : "อัปโหลดเอกสาร Resume ใหม่"}
        </h4>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Resume Document Title (ชื่อเอกสาร)
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          placeholder="เช่น Resume - Software Engineer (TH) หรือ CV - Developer (EN)"
        />
      </div>

      {/* File Upload Section */}
      <div className="space-y-3 pt-2">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          PDF File (.pdf เท่านั้น)
        </label>
        
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="space-y-2 w-full">
            <input
              type="file"
              accept=".pdf,application/pdf"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer shadow-sm"
            >
              📄 เลือกไฟล์เอกสาร PDF
            </button>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
              {selectedFile ? `เลือกแล้ว: ${selectedFile.name}` : (currentFileUrl ? "เลือกไฟล์ใหม่หากต้องการเขียนทับไฟล์เก่า" : "ยังไม่ได้เลือกไฟล์ (รองรับเฉพาะไฟล์ .pdf เท่านั้น)")}
            </p>
          </div>

          {currentFileUrl && (
            <div className="shrink-0 pt-1">
              <a
                href={currentFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-zinc-650 hover:underline dark:text-zinc-300"
              >
                🔗 คลิกเพื่อตรวจสอบไฟล์ปัจจุบัน
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 py-1">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="default"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-900"
          />
          <label htmlFor="default" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
            ตั้งค่าเป็นเอกสารเริ่มต้น (Default Resume)
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="visible"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-900"
          />
          <label htmlFor="visible" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
            แสดงเอกสารนี้ให้ดาวน์โหลดที่หน้าเว็บหลัก (Visible)
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={uploadStatus !== "idle"}
          className="rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={uploadStatus !== "idle"}
          className="rounded-xl bg-zinc-900 text-white px-6 py-2.5 text-sm font-semibold hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
        >
          {uploadStatus === "uploading" && "📤 กำลังอัปโหลด PDF..."}
          {uploadStatus === "saving" && "💾 กำลังบันทึกข้อมูล..."}
          {uploadStatus === "idle" && (editingResume ? "Update Resume" : "Upload Resume")}
        </button>
      </div>
    </form>
  );
}
