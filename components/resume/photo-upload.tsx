"use client";

import { useRef, useState } from "react";

export function PhotoUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoSrc, setPhotoSrc] = useState("");

  function handleFileChange(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        setPhotoSrc(result);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <>
      <div
        className="photo-box"
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        {photoSrc ? (
          // User-selected file as data URL; next/image is not used (legacy parity).
          // eslint-disable-next-line @next/next/no-img-element
          <img id="photoImg" src={photoSrc} alt="" />
        ) : (
          <div className="placeholder" id="photoPlaceholder">
            点击
            <br />
            上传
            <br />
            照片
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        id="photoInput"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => handleFileChange(e.target.files?.[0])}
      />
    </>
  );
}