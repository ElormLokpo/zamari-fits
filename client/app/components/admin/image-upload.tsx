"use client";

import { useState } from "react";
import { btnSmall, errorText, input } from "../../constants";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;


async function uploadToCloudinary(file: File): Promise<string> {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", PRESET!);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: "POST",
    body: data,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result?.error?.message ?? "Upload failed.");
  return result.secure_url as string;
}

export function ImageUpload({ onAdd }: { onAdd: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const canUpload = Boolean(CLOUD && PRESET);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) onAdd(await uploadToCloudinary(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {canUpload ? (
        <label className={`${btnSmall} cursor-pointer`}>
          {busy ? "Uploading…" : "Upload photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(e) => onFiles(e.target.files)}
          />
        </label>
      ) : (
        <p className="text-muted text-sm">
          Photo upload is off. </p>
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
            if (url.startsWith("http")) {
              onAdd(url);
              setUrl("");
            }
          }}
        >
          Add
        </button>
      </div>
      {error && <p className={errorText}>{error}</p>}
    </div>
  );
}
