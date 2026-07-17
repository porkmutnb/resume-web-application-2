"use client";

import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "@/lib/firebase";

/**
 * Resizes an image file using the Canvas API on the client side.
 * Returns a Blob containing the resized image.
 */
export async function resizeImage(file: File, maxWidth: number): Promise<Blob> {
  let img: ImageBitmap | HTMLImageElement;
  let width: number;
  let height: number;

  try {
    if (typeof window !== "undefined" && typeof window.createImageBitmap === "function") {
      // Modern browsers natively apply EXIF orientation by default when creating ImageBitmap
      img = await window.createImageBitmap(file);
      width = img.width;
      height = img.height;
    } else {
      throw new Error("createImageBitmap not supported");
    }
  } catch (e) {
    // Fallback for older browsers
    img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const image = new Image();
        image.src = event.target?.result as string;
        image.onload = () => resolve(image);
        image.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
    width = img.width;
    height = img.height;
  }

  if (width > maxWidth) {
    height = Math.round((height * maxWidth) / width);
    width = maxWidth;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  ctx?.drawImage(img, 0, 0, width, height);

  // Free memory if ImageBitmap was used
  if (typeof ImageBitmap !== "undefined" && img instanceof ImageBitmap) {
    img.close();
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Canvas toBlob returned null"));
        }
      },
      file.type || "image/jpeg",
      0.85 // 85% JPEG quality
    );
  });
}

/**
 * Compresses/resizes and uploads an image file to Firebase Storage.
 * @param file The original File object from <input type="file">
 * @param folderPath Storage folder prefix (e.g. "image_portfolio" or "image_detail")
 * @param maxWidth Max width for resizing
 */
export async function uploadResizedImage(
  file: File,
  folderPath: string,
  maxWidth: number,
  onProgress?: (status: "resizing" | "uploading") => void
): Promise<string> {
  // 1. Resize image client-side
  if (onProgress) onProgress("resizing");
  const resizedBlob = await resizeImage(file, maxWidth);

  // 2. Generate a unique file name
  if (onProgress) onProgress("uploading");
  const timestamp = Date.now();
  const fileExtension = file.name.split(".").pop() || "jpg";
  const uniqueName = `${timestamp}-${Math.random().toString(36).substring(2, 8)}.${fileExtension}`;

  // 3. Create Storage reference
  // Make sure folderPath does not start with "/" to prevent empty root folder names in Storage
  const cleanFolderPath = folderPath.replace(/^\//, "");
  const fileRef = storageRef(storage, `${cleanFolderPath}/${uniqueName}`);

  // 4. Upload bytes and get URL
  await uploadBytes(fileRef, resizedBlob, {
    contentType: file.type || "image/jpeg",
  });

  return await getDownloadURL(fileRef);
}

/**
 * Safely deletes a file in Firebase Storage using its full HTTPS download URL.
 */
export async function deleteImageByUrl(url: string | null | undefined): Promise<void> {
  if (!url) return;
  // Ensure the URL points to Firebase Storage
  if (!url.includes("firebasestorage.googleapis.com")) return;

  try {
    const fileRef = storageRef(storage, url);
    await deleteObject(fileRef);
    console.log("Successfully cleaned up old storage image:", url);
  } catch (err) {
    console.error("Failed to delete image from Firebase Storage:", err);
  }
}

/**
 * Uploads a PDF resume file to Firebase Storage under /file_resume folder.
 * Renames it to [yyyyMMdd]_Resume_Pornthep_Wtp.pdf format.
 */
export async function uploadResumePdf(file: File, resumeName: string): Promise<string> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("ไฟล์ต้องเป็น PDF เท่านั้น");
  }

  // Get yyyyMMdd formatted date and time with milliseconds (local time)
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const HH = String(today.getHours()).padStart(2, "0");
  const MM = String(today.getMinutes()).padStart(2, "0");
  const SS = String(today.getSeconds()).padStart(2, "0");
  const ms = String(today.getMilliseconds()).padStart(3, "0");
  
  // 4-digit random number to ensure absolute uniqueness
  const random4 = Math.floor(1000 + Math.random() * 9000);

  // Clean up resumeName to be filename-safe (keep alphanumeric, Thai characters, hyphens, and underscores)
  const safeResumeName = resumeName
    .replace(/[^a-zA-Z0-9\u0e00-\u0e7f\-_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, ""); // Trim leading/trailing underscores

  const formattedDate = `${yyyy}${mm}${dd}`;
  const formattedTime = `${HH}${MM}${SS}${ms}_${random4}`;
  const fileName = `${formattedDate}_${formattedTime}_${safeResumeName || "Resume"}.pdf`;

  // Create Storage reference (path: file_resume/filename)
  const fileRef = storageRef(storage, `file_resume/${fileName}`);

  // Upload bytes
  await uploadBytes(fileRef, file, {
    contentType: "application/pdf",
  });

  return await getDownloadURL(fileRef);
}
