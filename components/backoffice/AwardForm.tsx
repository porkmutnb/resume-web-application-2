"use client";

import React, { useState, useEffect, useRef } from "react";
import { ref, set, get } from "firebase/database";
import { db } from "@/lib/firebase";
import { AwardAndCertificateMe } from "@/types/resume";
import { uploadResizedImage, deleteImageByUrl } from "@/lib/imageUtils";
import Image from "next/image";

interface AwardFormProps {
  editingAward: AwardAndCertificateMe | null;
  awards: AwardAndCertificateMe[];
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export default function AwardForm({
  editingAward,
  awards,
  onSaveSuccess,
  onCancel,
}: AwardFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visible, setVisible] = useState(true);
  const [currentFileUrl, setCurrentFileUrl] = useState("");
  
  // Image Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>("");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "resizing" | "uploading" | "saving">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingAward) {
      setName(editingAward.name || "");
      setDescription(editingAward.description || "");
      setVisible(editingAward.visible !== false);
      setCurrentFileUrl(editingAward.file || "");
      setFilePreview(editingAward.file || "/assets/report-card.webp");
      setSelectedFile(null);
    } else {
      setName("");
      setDescription("");
      setVisible(true);
      setCurrentFileUrl("");
      setFilePreview("/assets/report-card.webp");
      setSelectedFile(null);
    }
  }, [editingAward]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setFilePreview(previewUrl);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadStatus("saving");
    try {
      // Helper function to format database lists reliably
      const formatList = <T,>(val: unknown): T[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val.filter(Boolean) as T[];
        if (typeof val === 'object') return Object.values(val) as T[];
        return [];
      };

      // 1. Upload new image if selected (Optional field, max width 800px)
      let finalFileUrl = currentFileUrl;
      if (selectedFile) {
        // Upload resized primary image (max width 800px) to /image_certificate
        const newUrl = await uploadResizedImage(
          selectedFile, 
          "image_certificate", 
          800,
          (status) => setUploadStatus(status)
        );
        
        // Clean up old image from storage if editing
        if (editingAward && currentFileUrl) {
          await deleteImageByUrl(currentFileUrl);
        }
        
        finalFileUrl = newUrl;
      }

      setUploadStatus("saving");

      // 2. Query DB to determine current awards list
      const snapshot = await get(ref(db, "awardAndCertificateList"));
      const currentDbList = formatList<AwardAndCertificateMe>(snapshot.val());

      if (editingAward) {
        // Edit Mode: Update database node
        const updatedItem: AwardAndCertificateMe = {
          id: editingAward.id,
          name,
          description,
          file: finalFileUrl,
          visible,
        };
        await set(ref(db, `awardAndCertificateList/${editingAward.id}`), updatedItem);
      } else {
        // Create Mode: Auto-increment ID based on DB contents
        const maxId = currentDbList.length > 0 ? Math.max(...currentDbList.map((i) => i.id)) : 0;
        const newId = maxId + 1;

        const newItem: AwardAndCertificateMe = {
          id: newId,
          name,
          description,
          file: finalFileUrl,
          visible,
        };
        await set(ref(db, `awardAndCertificateList/${newId}`), newItem);
      }

      onSaveSuccess();
    } catch (err) {
      console.error("Error saving award certification:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setUploadStatus("idle");
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 animate-fade-in">
      <div className="border-b pb-2 mb-4 dark:border-zinc-800">
        <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {editingAward ? "แก้ไขข้อมูลเกียรติบัตร & ใบรับรอง" : "เพิ่มเกียรติบัตร & ใบรับรองใหม่"}
        </h4>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Award / Certificate Title
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          placeholder="เช่น เกียรติบัตรเรียนดีประจำปี หรือ รางวัลชนะเลิศ Web Hackathon"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Description
        </label>
        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 leading-relaxed"
          placeholder="รายละเอียดความสำเร็จ หรือชื่อสถาบันผู้มอบรางวัล..."
        />
      </div>

      {/* File/Image Upload Section */}
      <div className="space-y-3 pt-2">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Certificate Image / Evidence (รูปภาพหลักฐาน - Optional)
        </label>
        
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="relative aspect-video w-full sm:w-56 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 shrink-0">
            <Image
              src={filePreview}
              alt="Certificate Preview"
              fill
              sizes="(max-width: 640px) 100vw, 224px"
              className="object-cover"
            />
          </div>
          
          <div className="space-y-2 w-full">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer shadow-sm"
            >
              📷 เลือกรูปภาพเกียรติบัตร
            </button>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
              {selectedFile ? `เลือกแล้ว: ${selectedFile.name}` : "จะถูกบีบอัดขนาดเหลือ 800px อัตโนมัติ (หากไม่เลือกจะแสดงรูปภาพ Default แทน)"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 py-1">
        <input
          type="checkbox"
          id="visible"
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-900"
        />
        <label htmlFor="visible" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
          แสดงข้อมูลรางวัลนี้บนหน้าเว็บหลัก (Visible)
        </label>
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
          {uploadStatus === "resizing" && "⏳ กำลังบีบอัดรูปภาพ..."}
          {uploadStatus === "uploading" && "📤 กำลังอัปโหลด..."}
          {uploadStatus === "saving" && "💾 กำลังบันทึกข้อมูล..."}
          {uploadStatus === "idle" && (editingAward ? "Update Award" : "Save Award")}
        </button>
      </div>
    </form>
  );
}
