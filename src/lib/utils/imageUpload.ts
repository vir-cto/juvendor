import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { storage } from "@/lib/firebase/config";
import type { VendorModuleId } from "@/lib/constants/modules";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const MAX_DIMENSION = 1280;

/** Resizes to max 1280px and converts to WebP in the browser, so uploads stay small and fast. */
export async function compressImage(file: File): Promise<Blob> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Use a JPG, PNG or WebP image.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Each image must be smaller than 8 MB.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process the image.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process the image."))),
      "image/webp",
      0.82
    )
  );
}

export async function uploadItemImage(input: {
  file: File;
  ownerUid: string;
  moduleId: VendorModuleId;
  onProgress?: (percent: number) => void;
}): Promise<{ url: string; path: string }> {
  const blob = await compressImage(input.file);
  const path = `vendors/${input.ownerUid}/${input.moduleId.toLowerCase()}/items/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}.webp`;

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(ref(storage, path), blob, {
      contentType: "image/webp",
      cacheControl: "public,max-age=31536000",
    });

    task.on(
      "state_changed",
      (snapshot) =>
        input.onProgress?.((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
      (error) =>
        reject(
          new Error(
            error.code === "storage/unauthorized"
              ? "You are not allowed to upload images."
              : "Image upload failed. Please try again."
          )
        ),
      async () => {
        try {
          resolve({ url: await getDownloadURL(task.snapshot.ref), path });
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}

export async function deleteItemImage(url: string) {
  try {
    await deleteObject(ref(storage, url));
  } catch (error) {
    console.warn("Could not delete image:", error);
  }
}