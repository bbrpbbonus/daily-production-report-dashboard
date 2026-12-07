<div align="center">

# 📊 Daily Production Report Dashboard & Automation (v9)

**Zero-Dependency Offline HTML Dashboard สำหรับสรุปข้อมูลการผลิตประจำวัน, สร้างไฟล์ Excel PivotTable 7 ชีตแท้, บันทึกลง OneDrive อัตโนมัติ และส่งรายงาน 6 รูปเข้า LINE Group ในคลิกเดียว**

![Zero Dependency](https://img.shields.io/badge/Zero--Dependency-Single%20HTML-0E6B47?style=for-the-badge)
![Offline First](https://img.shields.io/badge/Offline--First-Browser%20Engine-1A2420?style=for-the-badge)
![Excel OOXML](https://img.shields.io/badge/Excel-Native%207--Sheet%20Pivot-2E8B67?style=for-the-badge)
![LINE API](https://img.shields.io/badge/LINE-Messaging%20API%20%2B%20LIFF-06C755?style=for-the-badge&logo=line&logoColor=white)
![Cross Platform](https://img.shields.io/badge/Platform-macOS%20%26%20Windows-C5A059?style=for-the-badge)

</div>

---

## ✨ จุดเด่นของโปรเจกต์ (Key Highlights)

- **⚡ Zero-Dependency Standalone HTML** — ไม่ต้องติดตั้ง Node.js, Python หรือ Backend Server แค่ดับเบิลคลิกเปิดไฟล์ `.html` บน **Chrome / Microsoft Edge** (รองรับทั้ง **macOS** และ **Windows**)
- **📦 Streaming `.xlsx` Parser & Native PivotTable Builder** — อ่านไฟล์ดิบขนาดใหญ่ (`20–50+ MB`) แบบสตรีมในเบราว์เซอร์โดยไม่ค้าง และสร้างไฟล์ Excel **7 ชีต PivotTable แท้ (ฟิลเตอร์ได้ + อัปเดตวันใหม่อัตโนมัติใน Excel)**
- **🎨 Executive Visual Reports (6 รูปอัตโนมัติ)** — เรนเดอร์กราฟและตารางความละเอียดสูง (`2x Retina Canvas`) ออกแบบด้วย **CPF Minimal Design System**:
  - **รูปที่ 1:** ตารางสรุปปริมาณผลิตประจำวัน (Segmented Split-Zone Cards + Soft Data Bar + ไฮไลท์เทียบเป้า `≥ 90% Target Day / Week`)
  - **รูปที่ 2–5:** กราฟ **3D Capsule Track Bar** (รางเว้าลึก + แท่งนูนมีมิติ) + เส้นประ **ค่าเฉลี่ย 7 วัน** + Callout Badge
  - **รูปที่ 6:** ตารางรายละเอียดชิ้นส่วนรับโอนประจำวัน (แยกการ์ดตามโรงเชือด + Gradient Data Bar + `%` สัดส่วน + ป้าย `★ TOP`)
- **☁️ Direct OneDrive Auto-Save** — เชื่อมต่อโฟลเดอร์ OneDrive ในเครื่องผ่าน **File System Access API** บันทึกไฟล์ `.xlsx` ไม่จำกัดขนาดลงโฟลเดอร์และซิงก์ขึ้นคลาวด์อัตโนมัติ
- **💬 One-Click LINE Auto-Send + LIFF Flex Share** — อัปโหลดและส่งรูปทั้ง 6 รูปเรียงลำดับ + การ์ด OneDrive เข้ากลุ่ม LINE พร้อมปุ่ม **แชร์การ์ด Flex ทั้งใบให้แชทอื่น** ผ่าน **LINE LIFF (`shareTargetPicker`)**
- **🐷 Interactive UX & Safety** — มี Pop-up น้องหมูวิ่งระหว่างประมวลผล + Floating Toast แจ้งเตือน + กด **`ESC` ยกเลิกกลางคันได้ทันที** (`AbortController`) ก่อนส่งเข้ากลุ่ม LINE
- **📅 Backfill / Cutoff Date (`ตัดยอด ณ วันที่`)** — เลือกย้อนหลังวันใดก็ได้จากไฟล์รวม (`dataAlldoc`) เพื่อออกรายงานครบ 6 รูป และสร้างไฟล์ Excel 7 ชีต `.xlsx` เฉพาะข้อมูลถึงวันนั้นได้ทันที

---

## 🏗️ สถาปัตยกรรมระบบ (System Architecture)

```mermaid
flowchart LR
    A["Raw Excel (.xlsx)"] -->|"Drag & Drop (Offline)"| B["CPF_Report_Dashboard_v9.html"]
    B -->|"1. Save 7-Sheet Pivot .xlsx"| C["Local OneDrive Folder (Auto-Sync)"]
    B -->|"2. Render 6 Retina PNG/JPG"| D["Google Apps Script Relay"]
    D -->|"3. Push 6 Images + Flex Card"| E["LINE Group"]
    E -->|"4. Click แชร์ต่อให้แชทอื่น"| F["GitHub Pages (LIFF Share)"]
    F -->|"liff.shareTargetPicker()"| G["Other LINE Chats / Groups"]
```

---

## 📁 โครงสร้างไฟล์ใน Repository

```text
.
├── CPF_Report_Dashboard_v9.html   # เวอร์ชันล่าสุด (เพิ่มตัวเลือก ตัดยอด ณ วันที่ ย้อนหลังได้)
├── CPF_Report_Dashboard_v8.html   # เวอร์ชันเสถียรสำรอง (Stable Backup)
├── LINE_Relay_AppsScript.gs       # สคริปต์กลางสำหรับ Google Apps Script (LINE Relay)
├── liff_share/
│   └── index.html                 # หน้าเว็บ LINE LIFF สำหรับแชร์การ์ด Flex ไปแชทอื่น
├── .gitignore                     # ป้องกันการเผลออัปโหลดไฟล์ข้อมูลจริง (.xlsx / .json)
└── README.md                      # คู่มือการใช้งานและการตั้งค่า
```

---

## 🎨 Design System (CPF Minimal)

| Token | Hex | การใช้งาน |
|---|---|---|
| **Primary** | `#0E6B47` | สีหลักองค์กร, หัวข้อสำคัญ, แท่งข้อมูลวันล่าสุด |
| **Secondary** | `#EAF3EF` | พื้นหลังโซนโฟกัส, ป้ายสถานะ, KPI ไฮไลท์ |
| **Accent** | `#C5A059` | สีทองเน้นวันล่าสุด, ป้าย `★ TOP`, กลุ่มสินค้าพิเศษ |
| **Average Line** | `#1D6FA5` | เส้นประค่าเฉลี่ย 7 วันบนกราฟ |
| **Background / Surface** | `#F8FAF9` / `#FFFFFF` | พื้นหลังการ์ดและตารางแบบลอยตัว |
| **Text Primary / Muted** | `#1A2420` / `#63736C` | ลำดับความเข้มตัวอักษรให้อ่านง่ายสบายตา |

---

## 🛠️ คู่มือการตั้งค่า (ทำครั้งเดียว)

### 1. ตั้งค่า Google Apps Script (LINE Relay)
1. ไปที่ [Google Apps Script](https://script.google.com/) → สร้างโปรเจกต์ใหม่
2. ก๊อปปี้โค้ดจาก `LINE_Relay_AppsScript.gs` ไปวาง แล้วกรอกค่าใน `CONFIG`:
   - `LINE_CHANNEL_ACCESS_TOKEN`: Token จาก LINE Developers Console (Messaging API)
   - `LIFF_SHARE_ID`: LIFF ID สำหรับปุ่มแชร์ต่อ *(ดูข้อ 2)*
   - `SHARED_SECRET`: ตั้งรหัสลับเองสำหรับเชื่อมต่อกับหน้า Dashboard
3. กด **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`)
4. ก๊อปปี้ **Web App URL** (ลงท้ายด้วย `/exec`) เก็บไว้

### 2. ตั้งค่า LINE LIFF Share (สำหรับปุ่ม "แชร์ต่อให้แชทอื่น")
1. นำไฟล์ `liff_share/index.html` ขึ้น **GitHub Pages** (`Settings → Pages → Branch: main / (root)`)
2. ใน [LINE Developers Console](https://developers.line.biz/console/) สร้าง Channel ประเภท **LINE Login** → เปลี่ยนสถานะเป็น **Published**
3. เปิด **`Share target picker: On`** ในแท็บ **LINE Login**
4. ในแท็บ **LIFF** กด **Add** → ใส่ **Endpoint URL** เป็นลิงก์ GitHub Pages ของคุณ → นำ **`LIFF ID`** ไปใส่ใน Apps Script แล้ว Deploy เวอร์ชันใหม่

### 3. ตั้งค่าบนหน้า Dashboard (macOS / Windows)
1. ดับเบิลคลิกเปิด `CPF_Report_Dashboard_v9.html` ด้วย **Chrome** หรือ **Microsoft Edge**
2. กด **`⚙️ จัดการระบบ ▾`**:
   - **ฐานประวัติ (History):** อัปโหลดไฟล์ Master แล้วกด `บันทึกเป็นฐานประวัติ` (หรือ `Import .json` จากเพื่อนร่วมทีม)
   - **Template 7 ชีต:** กด `เลือกไฟล์ Template .xlsx` ต้นแบบ 1 ครั้ง เพื่อเปิดโหมด Export PivotTable แท้
   - **โฟลเดอร์ OneDrive:** กด `เลือกโฟลเดอร์ OneDrive` ปลายทาง เพื่อให้เซฟ `.xlsx` อัตโนมัติไม่จำกัดขนาด
3. กด **`ตั้งค่า LINE`** → กรอก **Web App URL**, **Shared Secret**, **LINE Group ID**, และ **ลิงก์โฟลเดอร์ OneDrive** → กด **บันทึก**

---

## 🚀 วิธีใช้งานประจำวัน

1. ลากไฟล์ดิบรายวัน (`.xlsx`) มาวางในกรอบอัปโหลด
2. ตรวจสอบความถูกต้องของรายงานทั้ง **6 รูป** (ปรับช่วงวันที่ / สัปดาห์ / Target ได้ทันที)
3. กด **`ส่งเข้า LINE (Auto)`**
   - ระบบจะเซฟไฟล์ `.xlsx` (7 ชีต Pivot) ลงโฟลเดอร์ OneDrive อัตโนมัติ → อัปโหลดรูปที่ 1–6 → ส่งเข้ากลุ่ม LINE พร้อมการ์ดปุ่มเปิด OneDrive และปุ่มแชร์ต่อ
   - *หากพบจุดผิดระหว่างกำลังส่ง สามารถกด **`ESC`** หรือปุ่ม **`ยกเลิก`** เพื่อหยุดได้ทันทีก่อนส่งเข้ากลุ่ม*

---

## 🔒 หมายเหตุเรื่องความปลอดภัย (Security Notice)

Repository นี้เป็น **Public Portfolio / Template** ที่ไม่มีการเก็บข้อมูลลับหรือข้อมูลการผลิตจริงใดๆ:
- ❌ ไม่มี `LINE_CHANNEL_ACCESS_TOKEN`, `Group ID`, `LIFF ID` หรือรหัสผ่านจริง
- ❌ ไม่มีไฟล์ข้อมูลการผลิต (`.xlsx`), ฐานประวัติ (`.json`) หรือลิงก์ OneDrive ขององค์กร
- ✅ ค่าตั้งค่าทั้งหมดถูกเก็บแบบ Local บนเบราว์เซอร์ของผู้ใช้งาน (`localStorage` / `IndexedDB`) เท่านั้น
