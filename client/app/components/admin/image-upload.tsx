"use client";

import { useState } from "react";
import { btnSmall, errorText, input } from "../../constants";
import { api } from "../../api";
import axios from "axios";

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  uploadPreset?: string;
};

const MAX_IMAGES = 8;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

async function uploadToCloudinary(file: File): Promise<string> {
  const response = await api.post<{ data: UploadSignature }, { data: UploadSignature }>("/uploads/signature");
  const { cloudName, apiKey, timestamp, signature, uploadPreset } = response.data;
  const data = new FormData();
  data.append("file", file);
  data.append("api_key", apiKey);
  data.append("timestamp", String(timestamp));
  data.append("signature", signature);
  if (uploadPreset) data.append("upload_preset", uploadPreset);

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 120_000);
  try {
    const upload = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: "POST",
      body: data,
      signal: controller.signal,
    });
    const result = await upload.json().catch(() => null);
    if (!upload.ok || typeof result?.secure_url !== "string") {
      throw new Error(result?.error?.message ?? "Cloudinary could not upload this image.");
    }
    return result.secure_url;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function ImageUpload({ onAdd, count, onBusyChange }: {
  onAdd: (url: string) => void;
  count: number;
  onBusyChange: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const remaining = MAX_IMAGES - count;

  async function onFiles(files: FileList | null) {
    if (!files?.length || busy) return;
    const selected = Array.from(files);
    if (selected.length > remaining) {
      setError(`You can add up to ${remaining} more photos.`);
      return;
    }
    if (selected.some((file) => !file.type.startsWith("image/") || file.size > MAX_FILE_BYTES)) {
      setError("Choose image files up to 10 MB each.");
      return;
    }
    setBusy(true);
    onBusyChange(true);
    setError("");
    try {
      for (const file of selected) {
        try {
          onAdd(await uploadToCloudinary(file));
        } catch (error) {
          const message = axios.isAxiosError(error)
            ? error.response?.data?.message ?? "Could not prepare the upload."
            : error instanceof Error && error.name !== "AbortError"
              ? error.message
              : "The upload timed out.";
          setError(`${file.name}: ${message}`);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  return (
    <div className="space-y-3">
      {remaining > 0 ? (
        <label className={`${btnSmall} cursor-pointer`}>
          {busy ? "Uploading…" : "Upload photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const files = e.target.files;
              void onFiles(files);
              e.target.value = "";
            }}
          />
        </label>
      ) : (
        <p className="text-muted text-sm">
          Maximum of 8 photos reached. </p>
      )}

      <div className="flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Or paste an image link"
          aria-label="Image link"
          className={`${input} py-2 text-sm`}
        />
        <button
          type="button"
          className={btnSmall}
          onClick={() => {
            try {
              const parsed = new URL(url.trim());
              if (!["http:", "https:"].includes(parsed.protocol) || remaining <= 0) throw new Error();
              onAdd(parsed.href);
              setUrl("");
              setError("");
            } catch {
              setError("Enter a valid HTTP or HTTPS image link and check the photo limit.");
            }
          }}
          disabled={busy || remaining <= 0}
        >
          Add
        </button>
      </div>
      {error && <p className={errorText}>{error}</p>}
    </div>
  );
}
