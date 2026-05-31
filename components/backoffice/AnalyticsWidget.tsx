"use client";

import React, { useEffect, useState } from "react";

interface AnalyticsData {
  demoMode: boolean;
  reason?: string;
  totalViews: number;
  activeUsers: number;
  topPages: {
    pageTitle: string;
    pagePath: string;
    pageViews: number;
  }[];
  viewsOverTime: {
    date: string;
    views: number;
  }[];
}

export default function AnalyticsWidget() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics");
      if (!res.ok) {
        throw new Error("Failed to fetch analytics statistics");
      }
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "ไม่สามารถดึงข้อมูลสถิติผู้เข้าชมได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="h-28 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-28 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
        <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/20">
        <p className="text-sm font-semibold text-red-800 dark:text-red-300">
          เกิดข้อผิดพลาด: {error || "ไม่สามารถเชื่อมต่อข้อมูลสถิติได้"}
        </p>
        <button
          onClick={fetchAnalytics}
          className="mt-4 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50 rounded-xl text-xs font-semibold transition cursor-pointer"
        >
          ลองใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  // Find max views for chart percentage calculations
  const maxViews = Math.max(...data.viewsOverTime.map((v) => v.views), 1);

  return (
    <div className="space-y-6">
      {/* Dynamic Connection Banner Status */}
      {data.demoMode ? (
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 dark:border-amber-900/40 dark:bg-amber-950/10 text-left">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-amber-850 dark:text-amber-300">
                โหมดสาธิตการใช้งาน (Demo Mode)
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-400/80 leading-relaxed">
                ระบบกำลังแสดงข้อมูลจำลอง เนื่องจากยังไม่มีการเชื่อมต่อกับสิทธิ์เข้าถึงของจริง หรือการเรียกข้อมูลจาก API เกิดข้อขัดข้อง
              </p>
              <div className="pt-2 text-xs text-zinc-650 dark:text-zinc-400 space-y-1.5 border-t border-amber-200/40 dark:border-amber-900/20">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">วิธีเปิดใช้งานข้อมูลสถิติของจริง (GA4 Real-time Sync):</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>เปิดหน้า Google Analytics 4 Property ของคุณ</li>
                  <li>ไปที่หัวข้อ <strong>Property Access Management (การจัดการสิทธิ์เข้าถึงพร็อพเพอร์ตี้)</strong></li>
                  <li>เพิ่มอีเมล Service Account นี้ในระบบ: <code className="bg-zinc-100 dark:bg-zinc-900 px-1 py-0.5 rounded text-[11px] font-mono select-all text-zinc-800 dark:text-zinc-200">resume-analytic@resume-9a2d0.iam.gserviceaccount.com</code></li>
                  <li>เลือกสิทธิ์เข้าถึงเป็น <strong>Viewer (ผู้ดูข้อมูล)</strong> แล้วกดบันทึก</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/10 text-left">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xs font-bold uppercase tracking-wider">
              เชื่อมต่อระบบ Google Analytics 4 ของจริงสำเร็จ (Live Data Sync Active)
            </span>
          </div>
        </div>
      )}

      {/* Grid Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/60 bg-white p-6 shadow-sm dark:border-zinc-800/60 dark:bg-zinc-900 flex items-center justify-between">
          <div className="space-y-1 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              ยอดการเข้าชมทั้งหมด (Page Views)
            </p>
            <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-550">
              {data.totalViews.toLocaleString()}
            </h3>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              สถิติรวมย้อนหลัง 30 วันที่ผ่านมา
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-3 text-blue-500">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/60 bg-white p-6 shadow-sm dark:border-zinc-800/60 dark:bg-zinc-900 flex items-center justify-between">
          <div className="space-y-1 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              ผู้เข้าชมใช้งานจริง (Active Users)
            </p>
            <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-550">
              {data.activeUsers.toLocaleString()}
            </h3>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              วัดผลสถิติแบบระบุตัวตนรายบุคคล
            </p>
          </div>
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 p-3 text-indigo-500">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Chart: Pure HTML/CSS Page Views Over Time */}
      <div className="rounded-2xl border border-zinc-200/60 bg-white p-6 shadow-sm dark:border-zinc-800/60 dark:bg-zinc-900 text-left">
        <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-150 mb-6">
          สถิติยอดการเปิดดูหน้าเว็บรายวัน (Daily Page Views)
        </h4>
        <div className="flex h-48 items-end gap-3 px-2 sm:px-6 pt-4 border-b border-zinc-100 dark:border-zinc-800">
          {data.viewsOverTime.map((item, index) => {
            const pctHeight = (item.views / maxViews) * 100;
            return (
              <div key={index} className="group flex flex-1 flex-col items-center gap-2 h-full justify-end relative">
                {/* Tooltip on Hover */}
                <div className="absolute bottom-[calc(100%+0.5rem)] scale-0 group-hover:scale-100 transition-all duration-200 origin-bottom bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900 text-[10px] font-bold py-1 px-2 rounded-lg shadow-md pointer-events-none z-10 whitespace-nowrap">
                  {item.views} Views
                </div>
                
                {/* Bar Chart styled with Lightblue-Slate highlights */}
                <div
                  style={{ height: `${Math.max(pctHeight, 6)}%` }}
                  className="w-full rounded-t-md bg-zinc-200 group-hover:bg-zinc-400 transition-all duration-300 dark:bg-zinc-800 dark:group-hover:bg-zinc-650"
                />
                
                {/* Label Date */}
                <span className="text-[9px] font-medium text-zinc-400 dark:text-zinc-555 truncate max-w-full mb-1">
                  {item.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Table: Top Pages */}
      <div className="rounded-2xl border border-zinc-200/60 bg-white shadow-sm dark:border-zinc-800/60 dark:bg-zinc-900 overflow-hidden text-left">
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800">
          <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-150">
            หน้าเว็บยอดนิยมสูงสุด (Top Visited Pages)
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-sm">
            <thead>
              <tr className="bg-zinc-50/50 dark:bg-zinc-950/20 text-xs font-semibold text-zinc-450 dark:text-zinc-500 border-b border-zinc-100 dark:border-zinc-850">
                <th className="py-3 px-6 text-left">ลำดับ</th>
                <th className="py-3 px-6 text-left">หน้าเว็บ (Page Title / Path)</th>
                <th className="py-3 px-6 text-right">จำนวนการเปิดอ่าน (Views)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
              {data.topPages.map((page, i) => (
                <tr key={i} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-950/10 transition">
                  <td className="py-4 px-6 font-semibold text-zinc-400 dark:text-zinc-500 w-16">{i + 1}</td>
                  <td className="py-4 px-6 text-left">
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200">{page.pageTitle}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-500 font-mono mt-0.5">{page.pagePath}</div>
                  </td>
                  <td className="py-4 px-6 text-right font-bold text-zinc-900 dark:text-zinc-100">
                    {page.pageViews.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
