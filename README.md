# 🎯 Pornthep Wtp - Personal Portfolio & Backoffice Management System

ระบบเว็บไซต์พอร์ตโฟลิโอประวัติส่วนตัวและผลงานสะสม (Public Portfolio) พร้อมระบบจัดการข้อมูลหลังบ้าน (Backoffice Dashboard) แบบครบวงจร พัฒนาด้วย Next.js และเชื่อมต่อฐานข้อมูลแบบเรียลไทม์กับ Firebase (Realtime Database & Storage)

---

## 🌟 จุดเด่นของระบบ (Key Features & Highlights)

- **SDLC Clean Architecture (Decoupled Services)**: แยกโค้ดการจัดการฐานข้อมูลและการเชื่อมต่อ Firebase ออกจาก UI Components ไปรวมไว้ใน Service Layer ([resumeService.ts](services/resumeService.ts)) ทั้งหมด เพื่อความเป็นระเบียบและเสถียรในการบำรุงรักษา
- **Database Array Integrity (Dense Sequence)**: แก้ไขปัญหาร้ายแรงเกี่ยวกับข้อมูลดัชนีคลาดเคลื่อนและค่า `null` ตกค้างในฐานข้อมูล Array (Null Gaps) เมื่อมีการกดลบรายการใด ๆ ระบบจะทำการจัดรันหมายเลข ID แถวใหม่เริ่มต้นจาก 1 เสมอแบบต่อเนื่องเรียบร้อยก่อนเขียนทับข้อมูลกลับลง Firebase
- **Safe Storage Image & PDF Auto-Cleanup**: ระบบการลบไฟล์อัจฉริยะ เมื่อมีการกดลบผลงาน เกียรติบัตร หรือเรซูเม่ ระบบจะตามไปลบไฟล์ภาพหน้าปก ภาพดีเทล หรือไฟล์เอกสาร PDF เก่าใน Storage ปลายทางทิ้งให้โดยอัตโนมัติ เพื่อล้างไฟล์ขยะบนคลาวด์และประหยัดพื้นที่เก็บข้อมูล
- **Dynamic Safe File Uploads**: อัปโหลดเอกสาร PDF และรูปภาพด้วยชื่อไฟล์ที่ไม่ซ้ำกัน 100% ป้องกันปัญหาการบันทึกทับไฟล์เดิมของวันเดียวกัน (Filename Collision) ด้วย Timestamp ระดับมิลลิวินาที และเลขสุ่มความปลอดภัยเพิ่มเติมอีก 4 หลัก
- **HTML5 Drag & Drop Reordering**: ระบบลากสลับตำแหน่งแสดงผลบนหน้าจอหลังบ้านได้โดยตรง (Grip handles & dashed border preview) สำหรับข้อมูลประวัติการศึกษา, ประวัติการทำงาน, เกียรติบัตร, ผลงานสะสม และหัวข้อความสนใจ โดยจะบันทึกกลับลง Firebase เมื่อผู้ใช้กดยืนยันเซ็ตลำดับใหม่เท่านั้น
- **Analytics Dashboard**: แสดงสถิติจำนวนผู้เข้าชมเว็บไซต์ และกล่องข้อความที่มีผู้ติดต่อส่งเข้ามาหาคุณผ่านหน้าเว็บหลัก

---

## 🛠️ Technology Stack

- **Core Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Vanilla CSS (TailwindCSS-free for maximum flexibility and clean raw styling controls)
- **Backend Cloud**:
  - **Firebase Realtime Database**: จัดเก็บประวัติข้อมูล โครงสร้างลิสต์ และกล่องข้อความผู้ติดต่อ
  - **Firebase Storage**: จัดเก็บภาพผลงาน ภาพเกียรติบัตร และไฟล์เอกสาร PDF Resumes
  - **Firebase Authentication**: ระบบตรวจสอบสิทธิ์เข้าควบคุมหน้าหลังบ้านเพื่อความปลอดภัย

---

## 📁 โครงสร้างข้อมูลบน Firebase (Data Structure)

ข้อมูลใน Firebase Realtime Database ถูกจัดลำดับโครงสร้างหลักแบบ JSON ดังนี้:

```json
{
  "profile": {
    "firstName": "String",
    "lastName": "String",
    "nickName": "String",
    "jobTitle": "String",
    "profileImageUrl": "String"
  },
  "aboutMe": {
    "description": "String",
    "hobbies": ["String"],
    "celebrityFavoriteList": [{ "id": 1, "name": "String", "link": "String" }]
  },
  "interests": {
    "paragraphList": ["String"]
  },
  "education": [
    {
      "id": 1,
      "school": "String",
      "degree": "String",
      "field": "String",
      "period": "String",
      "visible": true
    }
  ],
  "experience": [
    {
      "id": 1,
      "company": "String",
      "position": "String",
      "period": "String",
      "description": "String",
      "visible": true
    }
  ],
  "skills": {
    "technicalSkills": ["String"],
    "softSkills": ["String"]
  },
  "awardAndCertificateList": [
    {
      "id": 1,
      "name": "String",
      "description": "String",
      "file": "String", // PDF or Image URL
      "visible": true
    }
  ],
  "portfolioList": [
    {
      "id": 1,
      "name": "String",
      "description": "String",
      "imageUrl": "String", // Cover Image
      "visible": true,
      "info": {
        "detail": "String",
        "imageUrl": "String" // Detail Image
      }
    }
  ],
  "myResumeList": [
    {
      "id": 1,
      "name": "String",
      "link": "String", // PDF URL
      "default": true,
      "visible": true
    }
  ],
  "contactMe": {
    "email": "String",
    "phone": "String",
    "socialMediaList": [
      {
        "id": 1,
        "name": "String",
        "username": "String",
        "link": "String",
        "visible": true
      }
    ]
  },
  "messages": {
    "pushId": {
      "name": "String",
      "email": "String",
      "message": "String",
      "timestamp": 1234567890
    }
  }
}
```

---

## 💻 การติดตั้งและรันภายในเครื่อง (Local Development Setup)

### 1. เตรียมไฟล์สภาพแวดล้อม (Environment File)

สร้างไฟล์ชื่อ `.env.local` ไว้ที่โฟลเดอร์หลักของโปรเจกต์ (Root) และกรอกการตั้งค่า Firebase ของคุณ:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
NEXT_PUBLIC_FIREBASE_DATABASE_URL=your_database_url_here
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id_here

# บัญชีแอดมินหลังบ้าน (Email ที่อนุญาตให้ล็อกอินระบบหลังบ้าน)
NEXT_PUBLIC_ADMIN_EMAIL=your_admin_email_here

# รหัสวิเคราะห์ข้อมูล Google Analytics (ถ้ามี)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
GA_PROPERTY_ID=your_ga_property_id
GA_CLIENT_EMAIL=your_analytics_client_email
GA_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour_private_key_content\n-----END PRIVATE KEY-----\n"
```

### 2. คำสั่งรันโปรเจกต์ตามลำดับ

เปิด Terminal ในโฟลเดอร์โปรเจกต์แล้วรันคำสั่งเหล่านี้ตามลำดับ:

```powershell
# 1. ติดตั้ง Dependencies ทั้งหมดของโปรเจกต์
npm install

# 2. เริ่มต้นรันเซิร์ฟเวอร์สำหรับพัฒนาในเครื่อง (Local Dev Server)
npm run dev
```

จากนั้นเปิดเบราว์เซอร์และเข้าไปที่ลิงก์ [http://localhost:3000](http://localhost:3000)

---

## 🚀 ขั้นตอนการ Build และ Deploy ขึ้นระบบ Firebase App Hosting

Next.js 16 (App Router) มีระบบประมวลผลและการใช้ฟังก์ชัน SSR ที่ซับซ้อน แนะนำให้ Deploy ผ่านระบบ **Firebase App Hosting** ซึ่งรันบนสถาปัตยกรรมคลาวด์ยุคใหม่แทนการ Deploy แบบ Static Hosting ทั่วไป โดยทำตามขั้นตอนแบบละเอียดดังนี้:

### ขั้นตอนที่ 1: ติดตั้ง Firebase CLI และยืนยันตัวตน

ติดตั้ง Firebase tools ล่าสุดลงในเครื่องคอมพิวเตอร์ของคุณ:

```powershell
# ติดตั้ง firebase-tools แบบ global (แนะนำเปิดสิทธิ์ Admin ในการรัน)
npm install -g firebase-tools

# เข้าสู่ระบบ Firebase บัญชีของคุณ
firebase login
```

### ขั้นตอนที่ 2: รันคำสั่งตรวจสอบบิลด์ในเครื่องก่อน

รันคำสั่งตรวจสอบสิทธิ์และ compile โค้ดของ Next.js เพื่อทดสอบความสมบูรณ์และป้องกัน Type Errors ก่อนอัปโหลดจริง:

```powershell
npm run build
```

### ขั้นตอนที่ 3: เริ่มต้นระบบดีพลอยของ Firebase

เชื่อมโยงโฟลเดอร์โปรเจกต์เข้ากับโปรเจกต์ใน Firebase Console:

```powershell
# รันคำสั่งสร้างไฟล์เชื่อมโยง .firebaserc
firebase init projects:list
```

### ขั้นตอนที่ 4: การใช้งาน Firebase App Hosting

Firebase App Hosting ทำงานผ่านการดึง Source Code จาก **GitHub Repository** เป็นหลัก:

1. นำโปรเจกต์เวอร์ชันนี้อัปโหลดขึ้นสู่ GitHub Repository ของคุณ (ตั้งแบบ Private ก็ได้)
2. เข้าไปที่ **Firebase Console** ของโปรเจกต์คุณ
3. เมนูด้านซ้าย เลือก **App Hosting** จากนั้นกดปุ่ม **"Get Started"**
4. เชื่อมโยงบัญชี GitHub ของคุณและเลือก Repository ที่เก็บโค้ดนี้ไว้
5. เลือกกิ่งพัฒนา (Branch เช่น `main` หรือ `master`)
6. กำหนดตัวแปรสภาพแวดล้อม (Environment Variables) ที่แถบ Settings ใน Firebase App Hosting (โดยก็อปปี้ค่าทั้งหมดในไฟล์ `.env.local` ไปใส่ในระบบ Cloud เพื่อให้ backend สามารถดึง Config ได้)
7. กด **Deploy** ตัว Firebase จะเริ่มสร้างเครื่องเซิร์ฟเวอร์บน Cloud Run และคอมไพล์โค้ด Next.js ให้พร้อมใช้งานทันทีโดยอัตโนมัติ

---

**💡 พัฒนาและรีแฟกเตอร์โดย Antigravity Team Produced by cherMew**
