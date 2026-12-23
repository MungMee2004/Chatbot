import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  title: `${siteConfig.appName} | ${siteConfig.orgName}`,
  description:
    "ระบบแชทบอท AI สำหรับบุคลากรภายในองค์กร ช่วยถาม-ตอบและแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body className="font-sans antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
