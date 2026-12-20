import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { createHash } from "node:crypto";
import { Hono } from "hono";
import { createUploadSignature } from "./cloudinary-upload";

const keys = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "CLOUDINARY_UPLOAD_PRESET",
] as const;
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const app = new Hono().post("/", createUploadSignature);

afterEach(() => {
  for (const key of keys) {
    const value = original[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  mock.restore();
});

describe("Cloudinary upload signatures", () => {
  test("reports missing configuration", async () => {
    for (const key of keys) delete process.env[key];
    const response = await app.request("/", { method: "POST" });
    expect(response.status).toBe(503);
  });

  test("rejects example credentials", async () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "key";
    process.env.CLOUDINARY_API_SECRET = "your_api_secret";
    const response = await app.request("/", { method: "POST" });
    expect(response.status).toBe(503);
  });

  test("signs the timestamp and optional preset", async () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    process.env.CLOUDINARY_API_KEY = "key";
    process.env.CLOUDINARY_API_SECRET = "secret";
    process.env.CLOUDINARY_UPLOAD_PRESET = "products";
    spyOn(Date, "now").mockReturnValue(1700000000000);
    const response = await app.request("/", { method: "POST" });
    const body = await response.json();
    expect(body.data).toEqual({
      cloudName: "demo-cloud",
      apiKey: "key",
      timestamp: 1700000000,
      uploadPreset: "products",
      signature: createHash("sha1").update("timestamp=1700000000&upload_preset=productssecret").digest("hex"),
    });
  });
});
