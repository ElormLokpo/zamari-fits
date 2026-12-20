import { createHash } from "node:crypto";
import { Hono } from "hono";
import { createUploadSignature } from "../src/modules/products/cloudinary-upload";

const app = new Hono().post("/", createUploadSignature);
const signatureResponse = await app.request("/", { method: "POST" });
if (!signatureResponse.ok) throw new Error("Cloudinary configuration is incomplete.");
const { data } = await signatureResponse.json();
const form = new FormData();
const image = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
form.append("file", new Blob([image], { type: "image/gif" }), "upload-test.gif");
form.append("api_key", data.apiKey);
form.append("timestamp", String(data.timestamp));
form.append("signature", data.signature);
if (data.uploadPreset) form.append("upload_preset", data.uploadPreset);

const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(data.cloudName)}/image`;
const response = await fetch(`${endpoint}/upload`, { method: "POST", body: form });
const result = await response.json();
if (!response.ok) {
  console.error(`Upload failed (HTTP ${response.status}): ${result.error?.message ?? "Unknown error"}`);
  process.exit(1);
}
console.log("Cloudinary upload succeeded.");

// Remove only the temporary asset created by this smoke test.
const timestamp = Math.floor(Date.now() / 1000);
const secret = process.env.CLOUDINARY_API_SECRET!.trim();
const signature = createHash("sha1").update(`public_id=${result.public_id}&timestamp=${timestamp}${secret}`).digest("hex");
const cleanup = new FormData();
cleanup.append("public_id", result.public_id);
cleanup.append("timestamp", String(timestamp));
cleanup.append("api_key", data.apiKey);
cleanup.append("signature", signature);
const deletion = await fetch(`${endpoint}/destroy`, { method: "POST", body: cleanup });
const deleted = await deletion.json();
if (!deletion.ok || deleted.result !== "ok") {
  console.warn("Temporary test asset could not be removed. Public ID:", result.public_id);
} else {
  console.log("Temporary test asset removed.");
}
