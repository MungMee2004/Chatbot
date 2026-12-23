import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { IT_SYSTEM_PROMPT } from "@/config/site";
import type { ChatAttachment } from "@/types/chat";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
}

const MAX_HISTORY_MESSAGES = 20;
const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024; // 4 MB per attachment

function isTextMimeType(mimeType: string): boolean {
  return (
    mimeType.startsWith("text/") ||
    mimeType === "application/json" ||
    mimeType === "application/xml"
  );
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return NextResponse.json(
        {
          error:
            "ระบบยังไม่ได้ตั้งค่า GEMINI_API_KEY กรุณาติดต่อผู้ดูแลระบบเพื่อเพิ่มคีย์ในไฟล์ .env หรือการตั้งค่า Environment ของเซิร์ฟเวอร์",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const messages: IncomingMessage[] = Array.isArray(body?.messages)
      ? body.messages
      : [];

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "กรุณาระบุข้อความหรือคำถามก่อนส่ง" },
        { status: 400 }
      );
    }

    const recentMessages = messages.slice(-MAX_HISTORY_MESSAGES);

    const contents = recentMessages.map((msg) => {
      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (msg.attachments && msg.attachments.length > 0) {
        for (const att of msg.attachments) {
          if (!att.data || !att.mimeType) continue;
          if (att.size > MAX_ATTACHMENT_BYTES) {
            throw new Error(
              `ไฟล์ "${att.name}" มีขนาดใหญ่เกิน 4 MB กรุณาลดขนาดไฟล์แล้วลองใหม่อีกครั้ง`
            );
          }

          if (isTextMimeType(att.mimeType)) {
            const decodedText = Buffer.from(att.data, "base64").toString("utf-8");
            parts.push({
              text: `[ไฟล์แนบ: ${att.name}]\n\`\`\`\n${decodedText.slice(0, 15000)}\n\`\`\``,
            });
          } else {
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: att.data,
              },
            });
          }
        }
      }

      if (msg.content?.trim()) {
        parts.push({ text: msg.content.trim() });
      } else if (parts.length === 0) {
        parts.push({ text: "กรุณาช่วยวิเคราะห์ไฟล์ที่แนบมานี้" });
      }

      return {
        role: msg.role === "assistant" ? "model" : "user",
        parts,
      };
    });

    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: IT_SYSTEM_PROMPT,
        temperature: 0.4,
      },
    });

    const reply =
      response.text?.trim() ||
      "ขออภัย ไม่สามารถสร้างคำตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้งหรือติดต่อฝ่าย IT";

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "เกิดข้อผิดพลาดในการเชื่อมต่อกับ Gemini AI กรุณาลองใหม่อีกครั้ง";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
