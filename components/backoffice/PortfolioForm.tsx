"use client";

import React, { useState, useEffect, useRef } from "react";
import { ref, set, get } from "firebase/database";
import { db } from "@/lib/firebase";
import { PortfolioMe } from "@/types/resume";
import { uploadResizedImage, deleteImageByUrl } from "@/lib/imageUtils";
import Image from "next/image";

interface PortfolioFormProps {
  editingPortfolio: PortfolioMe | null;
  portfolios: PortfolioMe[];
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export default function PortfolioForm({
  editingPortfolio,
  portfolios,
  onSaveSuccess,
  onCancel,
}: PortfolioFormProps) {
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  
  // Nested info states
  const [describtion, setDescribtion] = useState(""); // Spelled "describtion" to match DB
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  // Cover Image States (Main)
  const [currentCoverUrl, setCurrentCoverUrl] = useState("");
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Detail Image States (Secondary)
  const [currentDetailUrl, setCurrentDetailUrl] = useState("");
  const [selectedDetailFile, setSelectedDetailFile] = useState<File | null>(null);
  const [detailPreview, setDetailPreview] = useState<string>("");
  const detailInputRef = useRef<HTMLInputElement>(null);

  // Granular Processing/Upload Status
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "resizing-cover" | "uploading-cover" | "resizing-detail" | "uploading-detail" | "saving"
  >("idle");

  useEffect(() => {
    if (editingPortfolio) {
      setName(editingPortfolio.name || "");
      setDetail(editingPortfolio.detail || "");
      setDescribtion(editingPortfolio.info?.describtion || "");
      setLinkName(editingPortfolio.info?.linkto?.name || "");
      setLinkUrl(editingPortfolio.info?.linkto?.url || "");
      
      // Cover Image
      setCurrentCoverUrl(editingPortfolio.imageUrl || "");
      setCoverPreview(editingPortfolio.imageUrl || "");
      setSelectedCoverFile(null);

      // Detail Image
      setCurrentDetailUrl(editingPortfolio.info?.imageUrl || "");
      setDetailPreview(editingPortfolio.info?.imageUrl || "");
      setSelectedDetailFile(null);
    } else {
      setName("");
      setDetail("");
      setDescribtion("");
      setLinkName("");
      setLinkUrl("");
      
      // Cover Image
      setCurrentCoverUrl("");
      setCoverPreview("");
      setSelectedCoverFile(null);

      // Detail Image
      setCurrentDetailUrl("");
      setDetailPreview("");
      setSelectedDetailFile(null);
    }
  }, [editingPortfolio]);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedCoverFile(file);
      const previewUrl = URL.createObjectURL(file);
      setCoverPreview(previewUrl);
    }
  };

  const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedDetailFile(file);
      const previewUrl = URL.createObjectURL(file);
      setDetailPreview(previewUrl);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: Cover Image is required for new projects or if it's missing
    if (!currentCoverUrl && !selectedCoverFile) {
      alert("กรุณาเลือกรูปภาพหน้าปก (Cover Image) สำหรับผลงานนี้");
      return;
    }

    setUploadStatus("saving");
    try {
      // Helper function to format database lists reliably
      const formatList = <T,>(val: unknown): T[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val.filter(Boolean) as T[];
        if (typeof val === 'object') return Object.values(val) as T[];
        return [];
      };

      // 1. Upload Cover Image if selected (Max 800px width inside /image_portfolio)
      let finalCoverUrl = currentCoverUrl;
      if (selectedCoverFile) {
        const newCoverUrl = await uploadResizedImage(
          selectedCoverFile,
          "image_portfolio",
          800,
          (status) => setUploadStatus(status === "resizing" ? "resizing-cover" : "uploading-cover")
        );

        // Delete old cover image from storage if editing
        if (editingPortfolio && currentCoverUrl) {
          await deleteImageByUrl(currentCoverUrl);
        }

        finalCoverUrl = newCoverUrl;
      }

      // 2. Upload Detail Image if selected (Max 400px width inside /image_detail)
      let finalDetailUrl = currentDetailUrl;
      if (selectedDetailFile) {
        const newDetailUrl = await uploadResizedImage(
          selectedDetailFile,
          "image_detail",
          400,
          (status) => setUploadStatus(status === "resizing" ? "resizing-detail" : "uploading-detail")
        );

        // Delete old detail image from storage if editing
        if (editingPortfolio && currentDetailUrl) {
          await deleteImageByUrl(currentDetailUrl);
        }

        finalDetailUrl = newDetailUrl;
      }

      setUploadStatus("saving");

      // 3. Query DB to determine current portfolios list
      const snapshot = await get(ref(db, "portfolioList"));
      const currentDbList = formatList<PortfolioMe>(snapshot.val());

      const portfolioData: PortfolioMe = {
        id: editingPortfolio ? editingPortfolio.id : 0, // Assigned below
        name,
        detail,
        imageUrl: finalCoverUrl,
        info: {
          describtion, // Spelled "describtion" to match DB schema
          imageUrl: finalDetailUrl,
          linkto: {
            name: linkName,
            url: linkUrl,
          },
        },
      };

      if (editingPortfolio) {
        // Edit Mode: Update database node
        portfolioData.id = editingPortfolio.id;
        await set(ref(db, `portfolioList/${editingPortfolio.id}`), portfolioData);
      } else {
        // Create Mode: Auto-increment ID based on DB contents
        const maxId = currentDbList.length > 0 ? Math.max(...currentDbList.map((i) => i.id)) : 0;
        const newId = maxId + 1;
        portfolioData.id = newId;
        await set(ref(db, `portfolioList/${newId}`), portfolioData);
      }

      onSaveSuccess();
    } catch (err) {
      console.error("Error saving portfolio project:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setUploadStatus("idle");
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 animate-fade-in">
      <div className="border-b pb-2 mb-4 dark:border-zinc-800">
        <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {editingPortfolio ? "แก้ไขรายละเอียดผลงาน (Edit Project)" : "เพิ่มผลงานใหม่ (Add Project)"}
        </h4>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Project Name / Title
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          placeholder="เช่น E-Commerce Web App หรือ Resume Dashboard"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Short Summary (คำโปรยสั้นๆ หน้าการ์ด)
        </label>
        <input
          type="text"
          required
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          placeholder="สรุปสั้นๆ 1-2 ประโยคสำหรับแสดงบนหน้าเว็บหลัก"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Full Detailed Description (รายละเอียดผลงานเมื่อกดดู Modal)
        </label>
        <textarea
          rows={4}
          required
          value={describtion}
          onChange={(e) => setDescribtion(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 leading-relaxed"
          placeholder="อธิบายรายละเอียดโปรเจกต์ ฟีเจอร์การทำงาน เทคโนโลยีที่ใช้ หรือขั้นตอนการพัฒนาอย่างละเอียด..."
        />
      </div>

      {/* External Link Section */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Link Button Name (ชื่อปุ่มลิงก์)
          </label>
          <input
            type="text"
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น GitHub, Live Demo, Website"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Project URL Link (ลิงก์ปลายทาง)
          </label>
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น https://github.com/..."
          />
        </div>
      </div>

      {/* Image Selection Grid */}
      <div className="grid gap-6 sm:grid-cols-2 pt-2">
        {/* Cover Image Input */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
            Cover Image (รูปภาพหลักหน้าการ์ด - กว้างไม่เกิน 800px)
          </label>
          
          <div className="flex flex-col gap-3">
            {coverPreview && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 shrink-0">
                <Image
                  src={coverPreview}
                  alt="Cover Preview"
                  fill
                  sizes="(max-width: 640px) 100vw, 300px"
                  className="object-cover"
                />
              </div>
            )}
            
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                ref={coverInputRef}
                onChange={handleCoverChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer shadow-sm"
              >
                📷 เลือกรูปภาพหน้าปก
              </button>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-505 block">
                {selectedCoverFile ? `เลือกแล้ว: ${selectedCoverFile.name}` : "รูปหลักสำหรับแสดงที่หน้าการ์ดหลัก"}
              </p>
            </div>
          </div>
        </div>

        {/* Detail Image Input */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
            Detail Image (รูปภาพรายละเอียดใน Modal - กว้างไม่เกิน 400px)
          </label>
          
          <div className="flex flex-col gap-3">
            {detailPreview && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 shrink-0">
                <Image
                  src={detailPreview}
                  alt="Detail Preview"
                  fill
                  sizes="(max-width: 640px) 100vw, 300px"
                  className="object-cover"
                />
              </div>
            )}
            
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                ref={detailInputRef}
                onChange={handleDetailChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => detailInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer shadow-sm"
              >
                📷 เลือกรูปภาพรายละเอียด
              </button>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-550 block">
                {selectedDetailFile ? `เลือกแล้ว: ${selectedDetailFile.name}` : "รูปเสริม (ถ้าไม่มี ระบบจะแสดงรูปภาพหน้าปกแทน)"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-zinc-150 dark:border-zinc-800">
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
          {uploadStatus === "resizing-cover" && "⏳ กำลังบีบอัดรูปหน้าปก..."}
          {uploadStatus === "uploading-cover" && "📤 กำลังอัปโหลดรูปหน้าปก..."}
          {uploadStatus === "resizing-detail" && "⏳ กำลังบีบอัดรูปรายละเอียด..."}
          {uploadStatus === "uploading-detail" && "📤 กำลังอัปโหลดรูปรายละเอียด..."}
          {uploadStatus === "saving" && "💾 กำลังบันทึกข้อมูล..."}
          {uploadStatus === "idle" && (editingPortfolio ? "Update Project" : "Save Project")}
        </button>
      </div>
    </form>
  );
}
