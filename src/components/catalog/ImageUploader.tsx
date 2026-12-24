"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { VendorModuleId } from "@/lib/constants/modules";
import { deleteItemImage, uploadItemImage } from "@/lib/utils/imageUpload";

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  ownerUid: string;
  moduleId: VendorModuleId;
  max?: number;
  disabled?: boolean;
  label?: string;
};

export default function ImageUploader({
  value,
  onChange,
  ownerUid,
  moduleId,
  max = 5,
  disabled,
  label = "Photos",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  const sessionUploads = useRef(new Set<string>());
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const room = max - valueRef.current.length;
    if (room <= 0) {
      setError(`You can add up to ${max} photos.`);
      return;
    }

    setError("");
    const selected = files.slice(0, room);
    const added: string[] = [];

    try {
      for (let index = 0; index < selected.length; index += 1) {
        const { url } = await uploadItemImage({
          file: selected[index],
          ownerUid,
          moduleId,
          onProgress: (percent) =>
            setProgress(Math.round(((index + percent / 100) / selected.length) * 100)),
        });
        sessionUploads.current.add(url);
        added.push(url);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setProgress(null);
    }

    if (added.length > 0) {
      onChange([...valueRef.current, ...added].slice(0, max));
    }
  }

  function remove(url: string) {
    onChange(value.filter((item) => item !== url));
    // Photos uploaded in this session and never saved are safe to delete immediately.
    if (sessionUploads.current.delete(url)) void deleteItemImage(url);
  }

  function makeCover(url: string) {
    onChange([url, ...value.filter((item) => item !== url)]);
  }

  const uploading = progress !== null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ color: "#444444", fontSize: 11, fontWeight: 700 }}>
        {label} <span style={{ color: "#777777", fontWeight: 400 }}>({value.length}/{max}, first is the cover)</span>
      </span>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {value.map((url, index) => (
          <div key={url} style={{ position: "relative", width: 84, height: 84, borderRadius: 10, overflow: "hidden", border: index === 0 ? "2px solid #F47B20" : "1px solid #F0E5DC" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Item photo ${index + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <button type="button" onClick={() => remove(url)} disabled={disabled || uploading} aria-label="Remove photo"
              style={{ position: "absolute", top: 3, right: 3, width: 20, height: 20, border: 0, borderRadius: 10, background: "rgba(0,0,0,.65)", color: "#fff", cursor: "pointer", lineHeight: "20px" }}>×</button>
            {index > 0 && (
              <button type="button" onClick={() => makeCover(url)} disabled={disabled || uploading}
                style={{ position: "absolute", bottom: 0, left: 0, right: 0, border: 0, background: "rgba(0,0,0,.55)", color: "#fff", fontSize: 9, cursor: "pointer", padding: "3px 0" }}>Make cover</button>
            )}
          </div>
        ))}

        {value.length < max && (
          <button type="button" onClick={() => inputRef.current?.click()} disabled={disabled || uploading}
            style={{ width: 84, height: 84, borderRadius: 10, border: "1px dashed #d6d3d1", background: "#FFFAF6", color: "#666666", cursor: "pointer", fontSize: 11 }}>
            {uploading ? `${progress}%` : "+ Add photo"}
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={handleFiles} />
      {error && <small style={{ color: "#b91c1c" }}>{error}</small>}
    </div>
  );
}