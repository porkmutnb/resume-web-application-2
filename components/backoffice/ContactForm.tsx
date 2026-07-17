"use client";

import React, { useState, useEffect } from "react";
import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { ContactMe, SocialMedia } from "@/types/resume";

interface ContactFormProps {
  contactData: ContactMe | null;
  loadingContact: boolean;
  onSaveSuccess: () => void;
}

export default function ContactForm({
  contactData,
  loadingContact,
  onSaveSuccess,
}: ContactFormProps) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [socials, setSocials] = useState<SocialMedia[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (contactData) {
      setEmail(contactData.email || "");
      setPhone(contactData.phone || "");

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

      setSocials(formatList<SocialMedia>(contactData.socialMediaList));
    }
  }, [contactData]);

  const handleAddSocial = () => {
    const nextId = socials.length > 0 ? Math.max(...socials.map((s) => s.id)) + 1 : 1;
    setSocials([
      ...socials,
      {
        id: nextId,
        name: "",
        username: "",
        link: "",
        visible: true,
      },
    ]);
  };

  const handleRemoveSocial = (id: number) => {
    setSocials(socials.filter((s) => s.id !== id));
  };

  const handleUpdateSocial = (id: number, key: keyof SocialMedia, value: any) => {
    setSocials(
      socials.map((s) => (s.id === id ? { ...s, [key]: value } : s))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    try {
      // Filter out empty items and re-sequence IDs starting from 1 in a single chain
      const cleanSocials = socials
        .filter((s) => s.name.trim() || s.link.trim())
        .map((social, index) => ({
          ...social,
          id: index + 1,
        }));

      const updatedContact: ContactMe = {
        email,
        phone,
        socialMediaList: cleanSocials,
      };

      await set(ref(db, "contactMe"), updatedContact);
      setSocials(cleanSocials); // Sync local state with re-sequenced IDs

      setSaveSuccess(true);
      onSaveSuccess();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving contact info:", err);
      alert("บันทึกข้อมูลไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (loadingContact) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
        <div className="h-10 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in">
      <div className="border-b pb-2 dark:border-zinc-800">
        <h3 className="text-md font-bold text-zinc-800 dark:text-zinc-200">
          ข้อมูลการติดต่อหลัก (Contact Info)
        </h3>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
          แก้ไขอีเมลและเบอร์โทรศัพท์ที่ใช้ในการติดต่อหลัก
        </p>
      </div>

      {saveSuccess && (
        <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800 dark:bg-green-950/20 dark:text-green-300">
          ✓ บันทึกข้อมูลติดต่อเสร็จเรียบร้อย!
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="email@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Phone Number
          </label>
          <input
            type="text"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="เช่น 081-234-5678"
          />
        </div>
      </div>

      {/* Dynamic Social Media List */}
      <div className="space-y-4 pt-3 border-t border-zinc-100 dark:border-zinc-850">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
              ช่องทางโซเชียลมีเดีย (Social Media Channels)
            </h4>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
              จัดการรายการลิงก์และบัญชีโซเชียลมีเดียทั้งหมดของคุณ
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddSocial}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer shadow-sm"
          >
            + Add Social Channel
          </button>
        </div>

        {socials.length === 0 ? (
          <p className="text-center py-6 text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-50 dark:bg-zinc-950/40 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-850">
            ยังไม่มีช่องทางโซเชียลมีเดีย กรุณากดปุ่มเพิ่มด้านบน
          </p>
        ) : (
          <div className="space-y-4">
            {socials.map((social, index) => (
              <div
                key={social.id}
                className="group relative rounded-xl border border-zinc-200 bg-zinc-50/20 p-4 dark:border-zinc-850 dark:bg-zinc-900/10 space-y-4 transition-colors hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5 dark:border-zinc-850">
                  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Channel #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSocial(social.id)}
                    className="text-xs font-semibold text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-350 cursor-pointer"
                  >
                    Delete Channel
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Social Platform Name
                    </label>
                    <input
                      type="text"
                      required
                      value={social.name}
                      onChange={(e) =>
                        handleUpdateSocial(social.id, "name", e.target.value)
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                      placeholder="เช่น GitHub, LinkedIn, Facebook"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Username / Handle
                    </label>
                    <input
                      type="text"
                      required
                      value={social.username}
                      onChange={(e) =>
                        handleUpdateSocial(social.id, "username", e.target.value)
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                      placeholder="เช่น copy-mew"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Profile Link URL
                    </label>
                    <input
                      type="url"
                      required
                      value={social.link}
                      onChange={(e) =>
                        handleUpdateSocial(social.id, "link", e.target.value)
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="flex items-center gap-2 py-2 shrink-0">
                    <input
                      type="checkbox"
                      id={`socialVisible-${social.id}`}
                      checked={social.visible}
                      onChange={(e) =>
                        handleUpdateSocial(social.id, "visible", e.target.checked)
                      }
                      className="h-4 w-4 rounded border-zinc-300 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-900"
                    />
                    <label
                      htmlFor={`socialVisible-${social.id}`}
                      className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      แสดงบนหน้าเว็บหลัก (Visible)
                    </label>
                  </div>
                </div>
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
          {saving ? "Saving..." : "Save Contact Info"}
        </button>
      </div>
    </form>
  );
}
