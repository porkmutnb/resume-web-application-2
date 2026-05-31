"use client";

import React, { useState, useEffect, useRef } from "react";
import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { ProfileMe } from "@/types/resume";
import { uploadResizedImage, deleteImageByUrl } from "@/lib/imageUtils";
import Image from "next/image";

interface ProfileFormProps {
  initialData: ProfileMe | null;
  loading: boolean;
  onSaveSuccess: () => void;
}

export default function ProfileForm({
  initialData,
  loading,
  onSaveSuccess,
}: ProfileFormProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nickName, setNickName] = useState("");
  const [position, setPosition] = useState("");
  const [introduce, setIntroduce] = useState("");
  const [currentProfileUrl, setCurrentProfileUrl] = useState("");

  // Profile Image Selection & Preview
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("/assets/user.webp");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "resizing" | "uploading" | "saving">("idle");
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setFirstName(initialData.firstName || "");
      setLastName(initialData.lastName || "");
      setNickName(initialData.nickName || "");
      setPosition(initialData.position || "");
      setIntroduce(initialData.introduce || "");
      setCurrentProfileUrl(initialData.profile || "");
      setImagePreview(initialData.profile || "/assets/user.webp");
      setSelectedFile(null);
    }
  }, [initialData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const extension = file.name.split(".").pop()?.toLowerCase();
      if (extension !== "jpg" && extension !== "jpeg" && extension !== "png") {
        alert("ขออภัยครับ ระบบรองรับเฉพาะรูปภาพไฟล์ .jpg, .jpeg และ .png เท่านั้น");
        e.target.value = "";
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadStatus("saving");
    setShowSuccessMessage(false);

    try {
      // 1. Upload Avatar Image if selected (Max 400px width inside /image_profile)
      let finalProfileUrl = currentProfileUrl;
      if (selectedFile) {
        const newProfileUrl = await uploadResizedImage(
          selectedFile,
          "image_profile",
          400,
          (status) => setUploadStatus(status)
        );

        // Delete old profile image from Storage if it exists
        if (currentProfileUrl) {
          await deleteImageByUrl(currentProfileUrl);
        }

        finalProfileUrl = newProfileUrl;
      }

      setUploadStatus("saving");

      // 2. Save entire profile record to Realtime DB
      const updatedProfile: ProfileMe = {
        firstName,
        lastName,
        nickName,
        position,
        introduce,
        profile: finalProfileUrl,
      };

      await set(ref(db, "profile"), updatedProfile);
      
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      
      onSaveSuccess();
    } catch (err) {
      console.error("Error saving profile details:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setUploadStatus("idle");
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
        <div className="h-10 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
        <div className="h-28 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5 animate-fade-in">
      {showSuccessMessage && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800 dark:bg-green-950/20 dark:text-green-300">
          ✓ บันทึกข้อมูลโปรไฟล์สำเร็จเรียบร้อย!
        </div>
      )}

      {/* Avatar Image Selection Field */}
      <div className="space-y-3 pb-2 border-b border-zinc-100 dark:border-zinc-800">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
          Profile Photo (รูปภาพโปรไฟล์ - Optional)
        </label>
        
        <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start text-center sm:text-left">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
            <Image
              src={imagePreview}
              alt="Avatar Preview"
              fill
              sizes="112px"
              className="object-cover"
            />
          </div>
          
          <div className="space-y-2 w-full max-w-xs self-center">
            <input
              type="file"
              accept="image/jpeg,image/png"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadStatus !== "idle"}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-850 cursor-pointer shadow-sm disabled:opacity-50"
            >
              📷 เลือกรูปภาพโปรไฟล์
            </button>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
              {selectedFile ? `เลือกแล้ว: ${selectedFile.name}` : "รองรับไฟล์ .jpg, .png (จะย่อรูปให้เป็นสัดส่วนเหมาะสมอัตโนมัติ)"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            First Name
          </label>
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="ชื่อจริง"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Last Name
          </label>
          <input
            type="text"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="นามสกุล"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Nickname
          </label>
          <input
            type="text"
            value={nickName}
            onChange={(e) => setNickName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="ชื่อเล่น (ถ้ามี)"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Position / Job Title
          </label>
          <input
            type="text"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น Software Developer & Creator"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Introduce
          </label>
          <textarea
            required
            rows={4}
            value={introduce}
            onChange={(e) => setIntroduce(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 leading-relaxed"
            placeholder="แนะนำตัวสั้นๆ เกี่ยวกับคุณ..."
          />
      </div>

      <div className="flex justify-end pt-3">
        <button
          type="submit"
          disabled={uploadStatus !== "idle"}
          className="flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
        >
          {uploadStatus === "resizing" && "⏳ กำลังบีบอัดรูปภาพ..."}
          {uploadStatus === "uploading" && "📤 กำลังอัปโหลด..."}
          {uploadStatus === "saving" && "💾 กำลังบันทึก..."}
          {uploadStatus === "idle" && "Save Changes"}
        </button>
      </div>
    </form>
  );
}
