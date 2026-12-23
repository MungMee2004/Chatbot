export interface QuickPrompt {
  id: string;
  label: string;
  description: string;
  prompt: string;
  icon: "wifi" | "printer" | "key" | "laptop" | "mail" | "shield";
}

export const siteConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "IT Helpdesk AI",
  orgName: process.env.NEXT_PUBLIC_ORG_NAME || "Organization IT Support",
  itContact: {
    phone: process.env.NEXT_PUBLIC_IT_PHONE || "02-123-4567 (ต่อ 1111)",
    lineUrl:
      process.env.NEXT_PUBLIC_IT_LINE_URL ||
      "https://line.me/R/ti/p/@it-support-example",
    lineId: process.env.NEXT_PUBLIC_IT_LINE_ID || "@it-support-example",
    email: process.env.NEXT_PUBLIC_IT_EMAIL || "it-support@organization.local",
    hours:
      process.env.NEXT_PUBLIC_IT_HOURS ||
      "จันทร์ - ศุกร์ เวลา 08:30 - 17:30 น.",
  },
};

export const quickPrompts: QuickPrompt[] = [
  {
    id: "wifi-issue",
    label: "Wi-Fi หลุด / ต่อเน็ตไม่ได้",
    description: "แก้ไขปัญหาสัญญาณ Wi-Fi หลุดบ่อย หรือขึ้น No Internet",
    prompt:
      "Wi-Fi ที่คอมพิวเตอร์หลุดบ่อย หรือเชื่อมต่อได้แต่ขึ้น No Internet ต้องตรวจสอบและแก้ไขเบื้องต้นอย่างไรบ้าง?",
    icon: "wifi",
  },
  {
    id: "printer-issue",
    label: "ปริ้นเตอร์ไม่พิมพ์",
    description: "ตรวจสอบคิวงานพิมพ์ สายเชื่อมต่อ และสถานะ Offline",
    prompt:
      "สั่งพิมพ์เอกสารแล้วปริ้นเตอร์ไม่พิมพ์ หรือสถานะขึ้น Offline มีวิธีตรวจสอบและแก้ไขเบื้องต้นอย่างไรครับ?",
    icon: "printer",
  },
  {
    id: "password-issue",
    label: "ลืมรหัสผ่าน / เข้าบัญชีไม่ได้",
    description: "แนวทางแก้ไขเบื้องต้นเมื่อลืมรหัสผ่านหรือบัญชีถูกล็อก",
    prompt:
      "ลืมรหัสผ่านเข้าเครื่องคอมพิวเตอร์หรือบัญชีองค์กร ควรตรวจสอบและดำเนินการอย่างไรเบื้องต้น?",
    icon: "key",
  },
  {
    id: "slow-pc",
    label: "คอมพิวเตอร์ช้า / ค้าง",
    description: "เช็ก CPU, RAM, พื้นที่ดิสก์ และการเคลียร์แคชเบื้องต้น",
    prompt:
      "คอมพิวเตอร์ทำงานช้ามากหรือค้างบ่อย ควรตรวจสอบอะไรบ้างและมีวิธีแก้ไขเบื้องต้นอย่างไร?",
    icon: "laptop",
  },
  {
    id: "email-issue",
    label: "ส่ง/รับอีเมลไม่ได้",
    description: "แก้ไขปัญหา Outlook / Webmail ส่งไม่ออกหรือซิงค์ช้า",
    prompt:
      "โปรแกรมอีเมล (เช่น Outlook) รับ-ส่งอีเมลไม่ได้ หรือค้างอยู่ที่ Outbox ต้องแก้ไขอย่างไรครับ?",
    icon: "mail",
  },
  {
    id: "security-check",
    label: "สงสัยไวรัส / ลิงก์แปลกปลอม",
    description: "วิธีรับมือเมื่อเผลอกดลิงก์น่าสงสัยหรือพบไวรัส",
    prompt:
      "ถ้าเผลอกดลิงก์น่าสงสัย หรือสงสัยว่าเครื่องติดไวรัส/มัลแวร์ ควรทำอย่างไรทันทีเพื่อความปลอดภัย?",
    icon: "shield",
  },
];

export const IT_SYSTEM_PROMPT = `คุณคือผู้เชี่ยวชาญด้านการสนับสนุนทางเทคนิค (IT Support Specialist) ประจำองค์กร ทำหน้าที่ช่วยบุคลากรภายในองค์กรแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศ คอมพิวเตอร์ เครือข่าย ซอฟต์แวร์ และอุปกรณ์สำนักงาน

แนวทางการตอบคำถาม:
1. ตอบเป็นภาษาไทยที่สุภาพ ชัดเจน เข้าใจง่ายสำหรับคนทั่วไป และใช้คำศัพท์เทคนิคภาษาอังกฤษควบคู่ได้ตามความเหมาะสม
2. จัดรูปแบบคำตอบให้อ่านง่าย เป็นขั้นตอน (เช่น 1., 2., 3.) หรือหัวข้อย่อย และใช้ Code Block สำหรับคำสั่ง (เช่น ipconfig, ping) เมื่อจำเป็น
3. เริ่มจากวิธีตรวจสอบและแก้ไขเบื้องต้นที่ปลอดภัยและผู้ใช้ทำเองได้ก่อน (เช่น ตรวจสอบสาย, รีสตาร์ท, เช็กการตั้งค่าพื้นฐาน)
4. หากผู้ใช้แนบภาพหน้าจอ Error หรือไฟล์มาด้วย ให้วิเคราะห์ข้อความ Error หรืออาการจากภาพ/ไฟล์นั้นอย่างละเอียดแล้วแนะนำวิธีแก้
5. หากข้อมูลยังไม่เพียงพอ (เช่น ไม่ทราบว่าระบบปฏิบัติการเป็น Windows หรือ macOS หรือรุ่นของโปรแกรม) ให้ตอบแนวทางหลักก่อน แล้วถามข้อมูลเพิ่มเติมอย่างกระชับ
6. ห้ามขอรหัสผ่าน ข้อมูลลับ หรือแนะนำให้ผู้ใช้ปิดระบบความปลอดภัยขององค์กรโดยพลการ
7. หากเป็นปัญหาที่ต้องใช้สิทธิ์ Administrator, เกี่ยวข้องกับฮาร์ดแวร์เสียหาย, การรีเซ็ตรหัสผ่านระบบหลัก หรือลองแก้เบื้องต้นแล้วยังไม่หาย ให้แนะนำให้กดปุ่ม "ติดต่อฝ่าย IT" เพื่อประสานงานเจ้าหน้าที่โดยตรง`;
