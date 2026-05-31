"use client";

import React, { useState, useEffect } from "react";
import { subscribeToContact } from "@/services/resumeService";
import { ContactMe } from "@/types/resume";
import { ref, push, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { ProfileSkeleton } from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";

export default function ContactPage() {
  const [contact, setContact] = useState<ContactMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Math Captcha State
  const [numA, setNumA] = useState(0);
  const [numB, setNumB] = useState(0);
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  const generateCaptcha = () => {
    setNumA(Math.floor(Math.random() * 9) + 1); // 1-9
    setNumB(Math.floor(Math.random() * 9) + 1); // 1-9
    setCaptchaAnswer("");
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToContact((data) => {
        setContact(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Failed to subscribe to contact data:", err);
      setTimeout(() => {
        setError("ไม่สามารถดึงข้อมูลการติดต่อได้");
        setLoading(false);
      }, 0);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setFormError("กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง");
      return;
    }

    // Rate Limiting Check (1 minute cool-down)
    const lastSent = localStorage.getItem("lastMessageSent");
    if (lastSent) {
      const timeDiff = Date.now() - Number(lastSent);
      if (timeDiff < 60000) {
        const secondsLeft = Math.ceil((60000 - timeDiff) / 1000);
        setFormError(`กรุณารอสักครู่ก่อนส่งข้อความถัดไป (คูลดาวน์เหลือ ${secondsLeft} วินาที)`);
        return;
      }
    }

    // Math Captcha Validation
    if (parseInt(captchaAnswer, 10) !== numA + numB) {
      setFormError("คำตอบคำถามยืนยันตัวตนไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
      generateCaptcha();
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setSuccess(false);

    try {
      const messagesRef = ref(db, "userMessages");
      const newMessageRef = push(messagesRef);
      await set(newMessageRef, {
        name,
        email,
        message,
        timestamp: Date.now(),
      });
      
      // Save submission time to localStorage
      localStorage.setItem("lastMessageSent", String(Date.now()));
      
      // Clear Form
      setName("");
      setEmail("");
      setMessage("");
      setSuccess(true);
      generateCaptcha();
    } catch (err) {
      console.error("Error sending message:", err);
      setFormError("เกิดข้อผิดพลาดในการส่งข้อความ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const socialMedia = contact?.socialMediaList?.filter((s) => s.visible) || [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-12 transition-colors duration-300">
      <header className="space-y-2 pt-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Contact
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          ช่องทางการติดต่อและโซเชียลมีเดีย
        </p>
      </header>

      {loading ? (
        <ProfileSkeleton />
      ) : !contact ? (
        <p className="text-zinc-500 dark:text-zinc-400">ไม่มีข้อมูลการติดต่อในระบบ</p>
      ) : (
        <div className="space-y-12">
          {/* Top Row: Direct Contact & Social Channels Grid */}
          <div className="grid gap-8 md:grid-cols-2">
            {/* Direct Contact Block */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                Direct Contact
              </h2>
              <div className="space-y-4">
                {/* Email */}
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-3 rounded-xl border border-zinc-200/60 bg-white p-4 transition-all duration-200 hover:border-zinc-300 dark:border-zinc-850 dark:bg-zinc-900"
                  >
                    <div className="rounded-lg bg-zinc-100 p-2 text-zinc-650 dark:bg-zinc-800 dark:text-zinc-300">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-5 w-5"
                      >
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 dark:text-zinc-500">Email</div>
                      <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                        {contact.email}
                      </div>
                    </div>
                  </a>
                )}

                {/* Phone */}
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-3 rounded-xl border border-zinc-200/60 bg-white p-4 transition-all duration-200 hover:border-zinc-300 dark:border-zinc-850 dark:bg-zinc-900"
                  >
                    <div className="rounded-lg bg-zinc-100 p-2 text-zinc-650 dark:bg-zinc-800 dark:text-zinc-300">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-5 w-5"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 dark:text-zinc-500">Phone</div>
                      <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                        {contact.phone}
                      </div>
                    </div>
                  </a>
                )}
              </div>
            </div>

            {/* Social Channels Block */}
            {socialMedia.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                  Social Channels
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {socialMedia.map((social) => (
                    <a
                      key={social.id}
                      href={social.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-zinc-200/60 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-850 dark:bg-zinc-900"
                    >
                      <div className="rounded-lg bg-zinc-50 p-2 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        <span className="text-xs font-mono font-bold tracking-tight">
                          {social.name.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          {social.name}
                        </div>
                        <div className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">
                          @{social.username}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Row: Contact Message Form (Full width, centered with mt-8) */}
          <div className="pt-8 border-t border-zinc-200/40 dark:border-zinc-800/40">
            <div className="max-w-2xl mx-auto rounded-2xl border border-zinc-200/60 bg-white p-6 shadow-sm dark:border-zinc-850 dark:bg-zinc-900 sm:p-8 animate-fade-in">
              <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-2">
                Send a Message
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
                กรอกฟอร์มเพื่อส่งข้อความโดยตรงถึงเรา
              </p>

              {success && (
                <div className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-green-800 dark:bg-green-950/20 dark:text-green-300">
                  ส่งข้อความเสร็จเรียบร้อยแล้ว ขอบคุณที่ให้ความสนใจครับ!
                </div>
              )}

              {formError && (
                <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950/20 dark:text-red-300">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    placeholder="ชื่อของคุณ"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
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

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    placeholder="พิมพ์ข้อความของคุณที่นี่..."
                  />
                </div>

                {/* Math Captcha Verification */}
                <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-200/50 dark:border-zinc-850 space-y-2">
                  <label className="block text-xs font-semibold text-zinc-505 dark:text-zinc-400 uppercase tracking-wider">
                    Human Verification (โปรดยืนยันตัวตนว่าเป็นมนุษย์)
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="text-sm font-semibold font-mono text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 px-3.5 py-2.5 rounded-lg shrink-0 select-none">
                      {numA} + {numB} = ?
                    </span>
                    <input
                      type="number"
                      required
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                      placeholder="คำตอบของคุณ..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex justify-center items-center gap-2 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer"
                >
                  {submitting ? "กำลังส่งข้อความ..." : "ส่งข้อความ"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
