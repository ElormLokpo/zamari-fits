import { createHash } from "node:crypto";
import type { Context } from "hono";

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && !/^(your|example|placeholder)(?:[_ -]|$)/i.test(value));
}

export function createUploadSignature(c: Context) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!isConfigured(cloudName) || !isConfigured(apiKey) || !isConfigured(apiSecret)) {
    return c.json({ success: false, message: "Photo uploads need the Cloudinary cloud name, API key and API secret configured on the server." }, 503);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const params = preset ? `timestamp=${timestamp}&upload_preset=${preset}` : `timestamp=${timestamp}`;
  const signature = createHash("sha1").update(params + apiSecret).digest("hex");

  return c.json({ success: true, data: { cloudName, apiKey, timestamp, signature, ...(preset ? { uploadPreset: preset } : {}) } });
}
