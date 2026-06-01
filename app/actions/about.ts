"use server";

import { AboutMe } from "@/types/resume";

/**
 * Server Action สำหรับการอัปเดตข้อมูล About ลงใน Firebase Realtime Database (RTDB)
 * 
 * @param data ข้อมูลประวัติและผู้แนะนำตัวที่จะอัปเดต
 * @param idToken Firebase ID Token ของผู้ใช้ปัจจุบันที่ผ่านการเข้าสู่ระบบแล้ว (ใช้ยืนยันสิทธิ์ฝั่ง Server)
 */
export async function updateAboutAction(data: AboutMe, idToken?: string) {
  const databaseUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL;
  if (!databaseUrl) {
    return {
      success: false,
      error: "ไม่พบการตั้งค่า NEXT_PUBLIC_FIREBASE_DATABASE_URL ในไฟล์ระบบ",
    };
  }

  // ใช้ REST API ของ Firebase Realtime Database ในการบันทึกข้อมูล
  // รูปแบบ URL: https://[PROJECT_ID].firebaseio.com/aboutMe.json
  // หากมี Security Rules คุ้มครองการเขียน ให้แนบ ?auth=[ID_TOKEN] ต่อท้าย
  const url = `${databaseUrl.replace(/\/$/, "")}/aboutMe.json${
    idToken ? `?auth=${idToken}` : ""
  }`;

  try {
    const response = await fetch(url, {
      method: "PUT", // ใช้ PUT เพื่อบันทึกข้อมูลทับเส้นทาง /aboutMe ทั้งหมด
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Firebase Database error response:", errorText);
      throw new Error(`Firebase RTDB REST API error: ${response.statusText}`);
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error in updateAboutAction Server Action:", error);
    return {
      success: false,
      error: error.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูลผ่าน Server",
    };
  }
}
