<div align="center">

# 📊 PRW Daily Production Report Dashboard & Automation (v11)

**Zero-Dependency Offline HTML Dashboard สำหรับสรุปข้อมูลการผลิตประจำวัน, สร้างไฟล์ Excel PivotTable 7 ชีตแท้แบบ Streaming (รองรับเต็มเดือน 31 วัน ประหยัด RAM), บันทึกลง OneDrive อัตโนมัติ, Copy รูปลง Clipboard ได้ทั้งแบบต่อภาพยาว/วนคิว และส่งรายงานเข้า LINE หลายห้องในคลิกเดียว**

![Zero Dependency](https://img.shields.io/badge/Zero--Dependency-Single%20HTML-0E6B47?style=for-the-badge)
![Offline First](https://img.shields.io/badge/Offline--First-Browser%20Engine-1A2420?style=for-the-badge)
![Excel OOXML](https://img.shields.io/badge/Excel-Streaming%207--Sheet%20Pivot-2E8B67?style=for-the-badge)
![LINE API](https://img.shields.io/badge/LINE-Multi--Room%20%2B%20Carousel%20%2B%20LIFF-06C755?style=for-the-badge&logo=line&logoColor=white)
![Cross Platform](https://img.shields.io/badge/Platform-macOS%20%26%20Windows-C5A059?style=for-the-badge)

</div>

---

## ✨ จุดเด่นของโปรเจกต์ (Key Highlights)

- **⚡ Zero-Dependency Standalone HTML** — ไม่ต้องติดตั้ง Node.js, Python หรือ Backend Server แค่ดับเบิลคลิกเปิดไฟล์ `.html` บน **Chrome / Microsoft Edge** (รองรับทั้ง **macOS** และ **Windows**)
- **📦 On-the-Fly Streaming `.xlsx` Parser & Native PivotTable Builder (v10+)** — อ่านไฟล์ดิบขนาดใหญ่ (`20–100+ MB`) และบีบอัด `pivotCacheRecords` แบบสตรีมทีละก้อนด้วย `CompressionStream("deflate-raw")` ทันทีระหว่างอ่านแถว **รองรับข้อมูลเต็มเดือน 31 วันโดยไม่ติดลิมิต String 512 MB** และลดการใช้ RAM เหลือเพียง ~25–40 MB (เปิด Excel คู่กันได้ไม่ค้าง)
- **🎨 Executive Visual Reports (6 รูปอัตโนมัติ)** — เรนเดอร์กราฟและตารางความละเอียดสูง (`2x Retina Canvas`) ออกแบบด้วย **CPF Minimal Design System**:
  - **รูปที่ 1:** ตารางสรุปปริมาณผลิตประจำวัน แยก **3 โซนหลัก** (`สะสมรายเดือน · รายสัปดาห์ · โฟกัสรายวัน`) + การ์ด KPI 4 ใบ (`ชำแหละ · % Utilization · รับโอน · รวมผลิต`) + หลอดไล่สีเทาซอฟต์และไฮไลท์เขียวเฉพาะแถวผลรวม `≥ 90% Target` ใน WK/วันล่าสุด
  - **รูปที่ 2–5:** กราฟ **Flat-Top 3D Track Bar** (แท่งเหลี่ยม 3D ในรางเว้าลึก เทียบเส้น CAP และเส้นประ **ค่าเฉลี่ย 7 วัน** ได้แม่นยำ) + ชุดสีสุภาพแยกเอกลักษณ์แต่ละกราฟ + การ์ด KPI 2 ใบ (วันล่าสุด & ค่าเฉลี่ย 7 วัน)
  - **รูปที่ 6:** ตารางรายละเอียดชิ้นส่วนรับโอนประจำวัน (แยกการ์ดตามโรงเชือด + Gradient Data Bar + `%` สัดส่วน)
- **☑️ ระบบติ๊กเลือกรูป & Copy ลง Clipboard 3 รูปแบบ (v10+)** — ติ๊กเลือกเฉพาะรูปที่ต้องการ (มีผลทั้ง Copy, Export PNG/JPG/ZIP และส่ง LINE):
  - **Copy รายใบ** (`📋 Copy รูป`) ประจำทุกการ์ด
  - **Copy ที่เลือกต่อเป็น 1 ภาพยาว** (`Vertical Stitch` พร้อมย่อสเกลอัตโนมัติกันภาพขาว) — วางจบในคลิกเดียว
  - **Copy วนคิวทีละรูป (Copy Queue)** (`📋 Copy ทีละรูป (1/N: รูป X)`) — กดวางแล้วกดซ้ำไล่เฉพาะรูปที่ติ๊ก
- **📂 Auto-Save History & เปิดข้อมูลย้อนหลังทันที (v10–v11)** — บันทึกฐานประวัติอัตโนมัติทุกครั้งที่อัปโหลดไฟล์ใหม่ พร้อมปุ่ม **`📂 เปิดข้อมูลจากฐานประวัติ`** ในหน้าแรก และ **แถบเตือนสีเหลือง (`History Banner`)** กันเผลอส่งข้อมูลเก่าเข้ากลุ่ม LINE
- **💬 Multi-Room LINE Auto-Send + Auto-Fallback `!ปริมาณการผลิต` ฟรีไม่จำกัดโควต้า (v11)** — จัดการหลายห้อง LINE (สลับ **ห้องเทส ↔ ห้องจริง** จากหน้าแรกพร้อมตั้งค่า `★ Default`), เลือกรูปแบบส่ง **`แยกทีละรูป`** หรือ **`Carousel (1 ข้อความ)`**, และเมื่อโควต้า Push รายเดือนเต็ม (`429`) ระบบจะ **ฝากคิวรอ `!ปริมาณการผลิต` ให้อัตโนมัติ** พร้อมเด้ง **Pop-up น้องหมูวิ่งกลางจอ** (ไม่ปิดเองจนกว่าจะกดรับทราบหรือกดคัดลอก) และปุ่ม Postback **`ส่งรายงานส่วนที่เหลือ`** (กดได้ทั้ง LINE PC และมือถือ) เพื่อใช้ LINE Reply API ฟรี 100% + ปุ่มเปิด OneDrive และแชร์การ์ดต่อผ่าน **LINE LIFF**
- **☁️ Direct OneDrive Auto-Save** — เชื่อมต่อโฟลเดอร์ OneDrive ในเครื่องผ่าน **File System Access API** บันทึกไฟล์ `.xlsx` ไม่จำกัดขนาดลงโฟลเดอร์และซิงก์ขึ้นคลาวด์อัตโนมัติ
- **📅 Backfill / Cutoff Date (`ตัดยอด ณ วันที่`)** — เลือกย้อนหลังวันใดก็ได้จากไฟล์รวม (`dataAlldoc`) เพื่อออกรายงานครบ 6 รูป และสร้างไฟล์ Excel 7 ชีต `.xlsx` เฉพาะข้อมูลถึงวันนั้นได้ทันที
- **🐷 Interactive UX & Safety** — มี Pop-up น้องหมูวิ่งระหว่างประมวลผล + Floating Toast แจ้งเตือน + กด **`ESC` ยกเลิกกลางคันได้ทันที** (`AbortController`) ก่อนส่งเข้ากลุ่ม LINE

---

## 🏗️ สถาปัตยกรรมระบบ (System Architecture)

```mermaid
flowchart LR
    A["Raw Excel (.xlsx)"] -->|"Drag & Drop (Offline)"| B["PRW_Report_Dashboard_v11.html"]
    B -->|"1. Streaming 7-Sheet Pivot .xlsx"| C["Local OneDrive Folder (Auto-Sync)"]
    B -->|"2. Copy Stitch / Copy Queue"| H["Clipboard (LINE / Teams)"]
    B -->|"3. Upload Selected Images"| D["Google Apps Script Relay"]
    D -->|"4. Multi-Room Carousel / Images + Card"| E["LINE Group"]
    E -->|"5. Click แชร์ต่อให้แชทอื่น"| F["GitHub Pages (LIFF Share)"]
    F -->|"liff.shareTargetPicker()"| G["Other LINE Chats / Groups"]
```

---

## 📁 โครงสร้างไฟล์ใน Repository

```text
.
├── PRW_Report_Dashboard_v11.html  # เวอร์ชันล่าสุด (Streaming Pivot 31 วัน + Copy Queue/Stitch + Auto-Save History + Multi-Room LINE)
├── CPF_Report_Dashboard_v9.html   # เวอร์ชันสำรอง (มีตัวเลือก ตัดยอด ณ วันที่)
├── CPF_Report_Dashboard_v8.html   # เวอร์ชันสำรองเสถียร (Stable Backup)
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
| **Accent** | `#C5A059` | สีทองเน้นป้ายวันล่าสุด, กลุ่มสินค้าพิเศษ / Ufarm |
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
1. ดับเบิลคลิกเปิด `PRW_Report_Dashboard_v11.html` ด้วย **Chrome** หรือ **Microsoft Edge**
2. กด **`⚙️ จัดการระบบ ▾`**:
   - **ฐานประวัติ (History):** เปิด `☑️ รวมประวัติอัตโนมัติ` และ `☑️ บันทึกประวัติอัตโนมัติ` ไว้ (หรือกด `Import .json` จากเพื่อนร่วมทีม)
   - **Template 7 ชีต:** กด `เลือกไฟล์ Template .xlsx` ต้นแบบ 1 ครั้ง เพื่อเปิดโหมด Export PivotTable แท้
   - **โฟลเดอร์ OneDrive:** กด `เลือกโฟลเดอร์ OneDrive` ปลายทาง เพื่อให้เซฟ `.xlsx` อัตโนมัติไม่จำกัดขนาด
3. กด **`ตั้งค่า LINE`** → กรอก **Web App URL**, **Shared Secret**, **ลิงก์โฟลเดอร์ OneDrive**, และเพิ่มห้อง LINE (`+ เพิ่มห้อง` เช่น ห้องเทส / ห้องจริง พร้อมเลือก `★ Default`) → กด **บันทึก**

---

## 🚀 วิธีใช้งานประจำวัน

1. ลากไฟล์ดิบรายวัน (`.xlsx`) มาวางในกรอบอัปโหลด *(ระบบจะบันทึกฐานประวัติให้อัตโนมัติ หรือกด **`📂 เปิดข้อมูลจากฐานประวัติ`** เพื่อดูย้อนหลังได้ทันที)*
2. ตรวจสอบรายงานทั้ง **6 รูป** (ปรับ `ตัดยอด ณ วันที่` / สัปดาห์ / ติ๊กเลือกรูปเฉพาะที่ต้องการส่งได้)
3. เลือกวิธีส่งรายงาน:
   - **ส่งเข้า LINE อัตโนมัติ:** เลือกห้อง LINE + โหมดส่ง (`แยกทีละรูป` / `Carousel`) ที่แถบด้านบน แล้วกด **`ส่งเข้า LINE (Auto)`** *(กด **`ESC`** ยกเลิกกลางคันได้ทันทีก่อนส่งเข้ากลุ่ม)*
   - **กรณีโควต้า LINE เต็ม (429):** ระบบจะฝากคิวให้อัตโนมัติและเด้ง **Pop-up น้องหมูกลางจอ** → กด **`📋 คัดลอก !ปริมาณการผลิต`** แล้วไปพิมพ์ในกลุ่ม LINE 1 ครั้ง (ถ้าเกิน 5 รายการ กดปุ่มเขียว **`ส่งรายงานส่วนที่เหลือ`** ต่อได้เลยทั้งบน LINE PC และมือถือ · ใช้ Reply API ฟรี 100%)
   - **Copy ไปวางเอง:** กด **`📋 Copy ที่เลือก (ต่อเป็น 1 ภาพ)`** หรือ **`📋 Copy ทีละรูป (Queue)`** แล้ว `Ctrl+V` / `Cmd+V` ได้เลย

---

## 🔒 หมายเหตุเรื่องความปลอดภัย (Security Notice)

Repository นี้เป็น **Public Portfolio / Template** ที่ผ่านการตรวจสอบแล้วว่า **ไม่มีข้อมูลลับหรือข้อมูลการผลิตจริงใดๆ**:
- ❌ ไม่มี `LINE_CHANNEL_ACCESS_TOKEN`, `Group ID`, `LIFF ID`, อีเมลจริง หรือรหัสผ่านจริง
- ❌ ไม่มีไฟล์ข้อมูลการผลิต (`.xlsx`), ฐานประวัติ (`.json`) หรือลิงก์ OneDrive ขององค์กร
- ✅ ค่าตั้งค่าทั้งหมดถูกเก็บแบบ Local บนเบราว์เซอร์ของผู้ใช้งาน (`localStorage` / `IndexedDB`) เท่านั้น
