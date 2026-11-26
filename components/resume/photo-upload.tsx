"use client";

import { useRef, useState } from "react";

import { DeleteJobHint } from "@/components/resume/delete-job-hint";
import { profilePhotoFileSizeError } from "@/lib/resume/constants";
import { appAlert } from "@/lib/ui/app-messages";

export function PhotoUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoSrc, setPhotoSrc] = useState("");

  function handleFileChange(file: File | undefined) {
    if (!file) return;
    const sizeError = profilePhotoFileSizeError(file);
    if (sizeError) {
      void appAlert(sizeError, { title: "头像过大" });
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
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
      <div className={photoSrc ? "photo-box-wrap has-photo" : "photo-box-wrap"}>
        <div
          className={photoSrc ? "photo-box has-photo" : "photo-box"}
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
        {photoSrc ? (
          <DeleteJobHint
            target="delete-photo-hint"
            title="删除头像"
            aria-label="删除头像"
            onClick={(ev) => {
              ev.stopPropagation();
              ev.preventDefault();
              setPhotoSrc("");
              if (inputRef.current) inputRef.current.value = "";
            }}
          />
        ) : null}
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