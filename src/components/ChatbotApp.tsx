"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Check,
  Copy,
  FileText,
  Headphones,
  KeyRound,
  Laptop,
  Loader2,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  Paperclip,
  Plus,
  Printer,
  Send,
  ShieldAlert,
  Sun,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  Wifi,
  X,
} from "lucide-react";
import { quickPrompts, siteConfig, type QuickPrompt } from "@/config/site";
import type { ChatAttachment, ChatMessage, ChatSession } from "@/types/chat";
import MarkdownMessage from "./MarkdownMessage";
import ContactITModal from "./ContactITModal";

const STORAGE_KEY_SESSIONS = "it_chatbot_sessions_v1";
const STORAGE_KEY_THEME = "it_chatbot_theme_v1";
const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

function createId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getPromptIcon(icon: QuickPrompt["icon"]) {
  switch (icon) {
    case "wifi":
      return <Wifi className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
    case "printer":
      return <Printer className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />;
    case "key":
      return <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    case "laptop":
      return <Laptop className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    case "mail":
      return <Mail className="h-4 w-4 text-sky-600 dark:text-sky-400" />;
    case "shield":
      return <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์ได้"));
    reader.readAsDataURL(file);
  });
}

export default function ChatbotApp() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load saved sessions and theme from localStorage
  useEffect(() => {
    try {
      const rawSessions = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (rawSessions) {
        const parsed: ChatSession[] = JSON.parse(rawSessions);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
        }
      }
    } catch {
      // Ignore invalid localStorage
    }

    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
      const prefersDark =
        savedTheme === "dark" ||
        (!savedTheme &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      setIsDark(prefersDark);
      document.documentElement.classList.toggle("dark", prefersDark);
    } catch {
      // Ignore theme error
    }
  }, []);

  // Persist sessions to localStorage (strip large attachment base64 data if needed to stay under quota)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    } catch {
      // Fallback: save sessions without raw base64 payloads if storage quota exceeded
      try {
        const compact = sessions.map((s) => ({
          ...s,
          messages: s.messages.map((m) => ({
            ...m,
            attachments: m.attachments?.map((a) => ({ ...a, data: "" })),
          })),
        }));
        localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(compact));
      } catch {
        // Ignore
      }
    }
  }, [sessions]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? null;
  const activeMessages = activeSession?.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, isLoading]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, next ? "dark" : "light");
    } catch {
      // Ignore
    }
  };

  const handleNewChat = () => {
    setActiveSessionId(null);
    setInput("");
    setAttachments([]);
    setFileError(null);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const handleDeleteSession = (
    e: React.MouseEvent,
    sessionId: string
  ) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const newAttachments: ChatAttachment[] = [];
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(
          `ไฟล์ "${file.name}" มีขนาดเกิน 4 MB กรุณาเลือกไฟล์ที่เล็กลง`
        );
        continue;
      }

      try {
        const data = await fileToBase64(file);
        newAttachments.push({
          name: file.name,
          mimeType: file.type || "text/plain",
          data,
          size: file.size,
        });
      } catch {
        setFileError(`ไม่สามารถอ่านไฟล์ "${file.name}" ได้`);
      }
    }

    if (newAttachments.length > 0) {
      setAttachments((prev) => [...prev, ...newAttachments].slice(0, 4));
    }
    e.target.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCopyMessage = async (msgId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleFeedback = (
    sessionId: string,
    msgId: string,
    type: "like" | "dislike"
  ) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        return {
          ...session,
          messages: session.messages.map((msg) => {
            if (msg.id !== msgId) return msg;
            return {
              ...msg,
              feedback: msg.feedback === type ? null : type,
            };
          }),
        };
      })
    );
  };

  const sendMessage = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if ((!trimmed && attachments.length === 0) || isLoading) return;

    setFileError(null);
    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: trimmed,
      attachments: attachments.length > 0 ? [...attachments] : undefined,
      createdAt: Date.now(),
    };

    let targetSessionId = activeSessionId;
    let updatedMessages: ChatMessage[];

    if (!targetSessionId) {
      const newId = createId();
      const titleSource = trimmed || attachments[0]?.name || "แชทใหม่";
      const title =
        titleSource.length > 36
          ? `${titleSource.slice(0, 36)}...`
          : titleSource;
      updatedMessages = [userMessage];
      const newSession: ChatSession = {
        id: newId,
        title,
        messages: updatedMessages,
        updatedAt: Date.now(),
      };
      targetSessionId = newId;
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
    } else {
      const existing = sessions.find((s) => s.id === targetSessionId);
      updatedMessages = [...(existing?.messages ?? []), userMessage];
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, messages: updatedMessages, updatedAt: Date.now() }
            : s
        )
      );
    }

    if (!overrideText) {
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
    setAttachments([]);
    setIsLoading(true);

    try {
      const payloadMessages = updatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
        attachments: m.attachments,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payloadMessages }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.error || "เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์"
        );
      }

      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: data.reply,
        feedback: null,
        createdAt: Date.now(),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                messages: [...s.messages, assistantMessage],
                updatedAt: Date.now(),
              }
            : s
        )
      );
    } catch (err: unknown) {
      const errorText =
        err instanceof Error
          ? err.message
          : "ไม่สามารถติดต่อ AI ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง";

      const errorMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: `**ไม่สามารถประมวลผลคำตอบได้:** ${errorText}`,
        isError: true,
        createdAt: Date.now(),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                messages: [...s.messages, errorMessage],
                updatedAt: Date.now(),
              }
            : s
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {siteConfig.appName}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {siteConfig.orgName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            aria-label="ปิดเมนู"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>เริ่มแชทใหม่</span>
          </button>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <p className="mb-2 px-2 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            ประวัติการสนทนา
          </p>
          {sessions.length === 0 ? (
            <p className="px-2 py-4 text-xs text-slate-400 dark:text-slate-500">
              ยังไม่มีประวัติการสนทนาในเครื่องนี้
            </p>
          ) : (
            <div className="space-y-1">
              {sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                return (
                  <div
                    key={session.id}
                    onClick={() => {
                      setActiveSessionId(session.id);
                      setSidebarOpen(false);
                    }}
                    className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                      isActive
                        ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <MessageSquare className="h-4 w-4 shrink-0 opacity-70" />
                      <span className="truncate">{session.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(e, session.id)}
                      className="ml-1 shrink-0 rounded p-1 text-slate-400 opacity-0 transition hover:bg-slate-200 hover:text-rose-600 group-hover:opacity-100 dark:hover:bg-slate-700 dark:hover:text-rose-400"
                      aria-label="ลบแชทนี้"
                      title="ลบแชทนี้"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar Footer: Contact IT */}
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setContactOpen(true);
              setSidebarOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
          >
            <Headphones className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>ติดต่อฝ่าย IT จริง</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="เปิดเมนู"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-semibold">
                  {siteConfig.appName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  พร้อมให้บริการ
                </span>
              </div>
              <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                ผู้ช่วย AI ตอบคำถามและแก้ปัญหาด้านไอทีและคอมพิวเตอร์ภายในองค์กร
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Headphones className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:inline">ติดต่อฝ่าย IT</span>
              <span className="sm:hidden">ติดต่อ IT</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label="สลับโหมดสี"
              title={isDark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Chat Messages Area */}
        <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-5">
            {activeMessages.length === 0 ? (
              <div className="py-6 sm:py-10">
                <div className="mb-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
                    <Bot className="h-8 w-8" />
                  </div>
                  <h2 className="text-xl font-bold sm:text-2xl">
                    สวัสดีครับ! มีปัญหาด้าน IT ให้ช่วยไหมครับ?
                  </h2>
                  <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
                    พิมพ์คำถามเกี่ยวกับคอมพิวเตอร์ อินเทอร์เน็ต ปริ้นเตอร์
                    โปรแกรมทำงาน หรือแนบภาพหน้าจอ Error เพื่อให้ AI
                    ช่วยแนะนำวิธีแก้ไขได้เลยครับ
                  </p>
                </div>

                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    คำถามพบบ่อย (กดเพื่อถามทันที)
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {quickPrompts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => sendMessage(item.prompt)}
                        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-left shadow-2xs transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800 dark:hover:bg-slate-800/80"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                          {getPromptIcon(item.icon)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {item.label}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              activeMessages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] sm:max-w-[82%] ${
                        isUser
                          ? "rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-white shadow-xs"
                          : `rounded-2xl rounded-tl-sm border px-4 py-3 shadow-2xs ${
                              msg.isError
                                ? "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                                : "border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            }`
                      }`}
                    >
                      {/* Attachments */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mb-2.5 flex flex-wrap gap-2">
                          {msg.attachments.map((att, idx) =>
                            att.mimeType.startsWith("image/") && att.data ? (
                              <img
                                key={`${att.name}-${idx}`}
                                src={`data:${att.mimeType};base64,${att.data}`}
                                alt={att.name}
                                className="max-h-48 rounded-lg border border-white/20 object-contain"
                              />
                            ) : (
                              <div
                                key={`${att.name}-${idx}`}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${
                                  isUser
                                    ? "bg-blue-700 text-blue-50"
                                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                }`}
                              >
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                                <span className="max-w-[180px] truncate">
                                  {att.name}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}

                      {/* Message Content */}
                      {isUser ? (
                        <p className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
                          {msg.content}
                        </p>
                      ) : (
                        <MarkdownMessage content={msg.content} />
                      )}

                      {/* Assistant Actions: Copy & Feedback */}
                      {!isUser && !msg.isError && (
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyMessage(msg.id, msg.content)
                            }
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            {copiedMsgId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  คัดลอกคำตอบแล้ว
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>คัดลอกคำตอบ</span>
                              </>
                            )}
                          </button>

                          {activeSessionId && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleFeedback(
                                    activeSessionId,
                                    msg.id,
                                    "like"
                                  )
                                }
                                className={`rounded-lg p-1.5 transition ${
                                  msg.feedback === "like"
                                    ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
                                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                                }`}
                                aria-label="คำตอบมีประโยชน์"
                                title="คำตอบมีประโยชน์"
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleFeedback(
                                    activeSessionId,
                                    msg.id,
                                    "dislike"
                                  )
                                }
                                className={`rounded-lg p-1.5 transition ${
                                  msg.feedback === "dislike"
                                    ? "bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
                                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                                }`}
                                aria-label="คำตอบยังไม่ตรงจุด"
                                title="คำตอบยังไม่ตรงจุด"
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>กำลังวิเคราะห์และเรียบเรียงคำตอบ...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Composer */}
        <footer className="border-t border-slate-200 bg-white px-3 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="mx-auto max-w-3xl">
            {fileError && (
              <div className="mb-2 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                <span>{fileError}</span>
                <button
                  type="button"
                  onClick={() => setFileError(null)}
                  className="ml-2 font-bold"
                >
                  ×
                </button>
              </div>
            )}

            {/* Attachment Preview Strip */}
            {attachments.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-2">
                {attachments.map((att, idx) => (
                  <div
                    key={`${att.name}-${idx}`}
                    className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 pr-7 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    {att.mimeType.startsWith("image/") ? (
                      <img
                        src={`data:${att.mimeType};base64,${att.data}`}
                        alt={att.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                        <FileText className="h-5 w-5" />
                      </div>
                    )}
                    <span className="max-w-[140px] truncate font-medium">
                      {att.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      className="absolute right-1.5 top-1.5 rounded-full bg-slate-200 p-0.5 text-slate-600 hover:bg-rose-100 hover:text-rose-600 dark:bg-slate-700 dark:text-slate-300"
                      aria-label="ลบไฟล์แนบ"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-slate-50 p-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/80">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.txt,.log,.csv,.json"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 rounded-xl p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                title="แนบรูปภาพหน้าจอ Error หรือไฟล์ (สูงสุด 4 MB)"
                aria-label="แนบไฟล์"
              >
                <Paperclip className="h-5 w-5" />
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={handleTextareaInput}
                onKeyDown={handleKeyDown}
                placeholder="พิมพ์อาการหรือปัญหาด้านไอทีที่พบ..."
                className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
              />

              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={
                  isLoading || (!input.trim() && attachments.length === 0)
                }
                className="shrink-0 rounded-xl bg-blue-600 p-2.5 text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="ส่งข้อความ"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] text-slate-400 dark:text-slate-500">
              AI อาจให้คำแนะนำคลาดเคลื่อนได้ในบางกรณี โปรดตรวจสอบก่อนดำเนินการ
              หรือกด &ldquo;ติดต่อฝ่าย IT&rdquo; หากต้องการเจ้าหน้าที่ช่วยเหลือ
            </p>
          </div>
        </footer>
      </div>

      {/* Contact IT Modal */}
      <ContactITModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
