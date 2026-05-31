"use client";

import { useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "";
    // Check if the user attempts to login with the correct admin email
    if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) {
      throw new Error("ไม่อนุญาตให้ใช้งาน: บัญชีอีเมลนี้ไม่มีสิทธิ์เข้าสู่ระบบแอดมิน");
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, pass);
      return userCredential.user;
    } catch (err) {
      console.error("Auth login error:", err);
      const firebaseError = err as { code?: string; message?: string };
      
      // Translate common Firebase errors for friendly UI
      const code = firebaseError.code;
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        throw new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      } else if (code === "auth/invalid-email") {
        throw new Error("รูปแบบอีเมลไม่ถูกต้อง");
      } else if (code === "auth/user-disabled") {
        throw new Error("บัญชีผู้ใช้นี้ถูกระงับการใช้งาน");
      } else if (code === "auth/too-many-requests") {
        throw new Error("มีการพยายามเข้าสู่ระบบมากเกินไปชั่วคราว กรุณาลองใหม่อีกครั้งในภายหลัง");
      } else if (code === "auth/network-request-failed") {
        throw new Error("การเชื่อมต่อเครือข่ายล้มเหลว กรุณาตรวจสอบอินเทอร์เน็ตของคุณ");
      }
      
      throw new Error("เกิดข้อขัดข้องในการตรวจสอบสิทธิ์ เข้าสู่ระบบล้มเหลว");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Auth logout error:", err);
      throw err;
    }
  };

  return {
    user,
    loading,
    login,
    logout,
  };
}
