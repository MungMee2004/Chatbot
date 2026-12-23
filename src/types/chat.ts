export interface ChatAttachment {
  name: string;
  mimeType: string;
  data: string; // base64 encoded content without data URL prefix
  size: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: ChatAttachment[];
  feedback?: "like" | "dislike" | null;
  createdAt: number;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}
