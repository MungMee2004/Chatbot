"use client";

import React, { useState } from "react";
import {
  Phone,
  Mail,
  MessageCircle,
  Clock,
  X,
  Copy,
  Check,
  ExternalLink,
  Headphones,
} from "lucide-react";
import { siteConfig } from "@/config/site";

interface ContactITModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactITModal({
  isOpen,
  onClose,
}: ContactITModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen) return null;

  const { phone, lineUrl, lineId, email, hours } = siteConfig.itContact;

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-blue-600 px-5 py-4 text-white dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Headphones className="h-5 w-5" />
            <div>
              <h2 className="text-base font-semibold">ติดต่อฝ่าย IT โดยตรง</h2>
              <p className="text-xs text-blue-100">{siteConfig.orgName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-blue-100 transition hover:bg-blue-500 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            หากพบปัญหาฮาร์ดแวร์เสียหาย ต้องการรีเซ็ตรหัสผ่านระบบหลัก
            หรือแก้ไขเบื้องต้นแล้วยังไม่สำเร็จ สามารถติดต่อเจ้าหน้าที่ IT
            ได้ตามช่องทางด้านล่างครับ
          </p>

          {/* Phone */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
                <Phone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เบอร์โทรภายใน
                </p>
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {phone}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyText("phone", phone)}
              className="ml-2 shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copiedField === "phone" ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" /> คัดลอกแล้ว
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Copy className="h-3.5 w-3.5" /> คัดลอก
                </span>
              )}
            </button>
          </div>

          {/* LINE Official */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  LINE Official
                </p>
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {lineId}
                </p>
              </div>
            </div>
            <a
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
            >
              <span>เปิด LINE</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  อีเมลแจ้งปัญหา
                </p>
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyText("email", email)}
              className="ml-2 shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copiedField === "email" ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" /> คัดลอกแล้ว
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Copy className="h-3.5 w-3.5" /> คัดลอก
                </span>
              )}
            </button>
          </div>

          {/* Hours */}
          <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-slate-200 px-3 py-2.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            <span>เวลาทำการ: {hours}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
