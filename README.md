# IT Helpdesk AI Chatbot

ระบบแชทบอท AI สำหรับบุคลากรภายในองค์กร เพื่อถาม-ตอบและแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศและคอมพิวเตอร์ โดยเชื่อมต่อกับ **Google Gemini AI API** พัฒนาด้วย **Next.js (App Router) + TypeScript + Tailwind CSS**

## ฟีเจอร์หลัก
- **ไม่ต้อง Login** เข้าใช้งานและถาม-ตอบได้ทันที (สำหรับบุคลากรภายในองค์กร)
- **Responsive Design** รองรับการใช้งานทั้งหน้าจอคอมพิวเตอร์ (Desktop) และ Smart Devices (Mobile / Tablet)
- **สนทนาแบบต่อเนื่อง (Multi-turn Context)** จำบริบทคำถามก่อนหน้าในแชทเดียวกัน พร้อมบันทึกประวัติในเครื่อง (`localStorage`)
- **คำถามแนะนำ / คำถามพบบ่อย (Quick Prompts)** เช่น Wi-Fi หลุด, ปริ้นเตอร์ไม่พิมพ์, ลืมรหัสผ่าน, คอมพิวเตอร์ช้า
- **แสดงผลอ่านง่าย + คัดลอกคำตอบ** รองรับ Markdown, รายการขั้นตอน, Code Block พร้อมปุ่มคัดลอก
- **แนบรูปภาพ / ไฟล์** แนบภาพหน้าจอ Error หรือไฟล์ข้อความ/PDF ให้ AI ช่วยวิเคราะห์
- **ประเมินคำตอบ (Like / Dislike)** และ **ปุ่มติดต่อฝ่าย IT จริง** (เบอร์โทรภายใน, LINE Official, อีเมล)
- **Light / Dark Mode** สลับโหมดสว่าง-มืดได้

---

## การติดตั้งและรันใช้งานบนเครื่อง (Local Development)

1. ติดตั้ง Dependencies:
   ```bash
   npm install
   ```

2. คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วใส่ค่า `GEMINI_API_KEY` และข้อมูลติดต่อฝ่าย IT ขององค์กร:
   ```bash
   cp .env.example .env.local
   ```

3. รันเซิร์ฟเวอร์พัฒนา:
   ```bash
   npm run dev
   ```
   เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

---

## การ Deploy ขึ้น Cloudflare Workers (ผ่าน GitHub หรือ Wrangler)

### วิธีที่ 1: เชื่อมต่อจาก GitHub บน Cloudflare Dashboard
1. Push โค้ดขึ้น GitHub Repository ของคุณ
2. เข้า [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Import a repository**
3. เลือก Repository `MungMee2004/Chatbot` แล้วตั้งค่า:
   - **Build command:** `npm run build:cf`
   - **Deploy command:** `npx wrangler deploy`
4. เพิ่ม Secret / Environment Variable:
   - `GEMINI_API_KEY` = คีย์ Gemini API ของคุณ (ตั้งเป็น **Secret** / Encrypted)
   - ค่าอื่นๆ เช่น `NEXT_PUBLIC_IT_PHONE`, `NEXT_PUBLIC_IT_LINE_URL`, `NEXT_PUBLIC_IT_EMAIL` สามารถแก้ไขได้ที่ไฟล์ `wrangler.jsonc` หรือใน Dashboard
5. กด **Save and Deploy** จะได้ลิงก์ `https://it-helpdesk-chatbot.<subdomain>.workers.dev` พร้อมใช้งานทั้ง Desktop และมือถือ

### วิธีที่ 2: Deploy จากเครื่องด้วย Wrangler CLI
```bash
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npm run deploy:cf
```

---

## การ Deploy ขึ้น Cloud อื่นๆ (เช่น Vercel)

1. Push โค้ดทั้งหมดขึ้น GitHub Repository ของคุณ
2. เข้าไปที่แพลตฟอร์ม Cloud (แนะนำ **Vercel** หรือ **Render**) แล้วกด **Import Project จาก GitHub**
3. ตั้งค่า **Environment Variables** ในหน้า Dashboard ของ Cloud โดยอ้างอิงจากไฟล์ `.env.example`:
   - `GEMINI_API_KEY` = คีย์ Gemini API ของคุณ (สำคัญ)
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` (หรือรุ่นที่ต้องการ)
   - `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_ORG_NAME`, `NEXT_PUBLIC_IT_PHONE`, `NEXT_PUBLIC_IT_LINE_URL`, `NEXT_PUBLIC_IT_LINE_ID`, `NEXT_PUBLIC_IT_EMAIL`, `NEXT_PUBLIC_IT_HOURS`
4. กด **Deploy** ระบบจะ Build และเปิดใช้งานได้ทันที
