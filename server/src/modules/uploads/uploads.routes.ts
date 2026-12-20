import { Hono } from "hono";
import { requireUser, type AppEnv } from "../auth/auth.middleware";
import { createUploadSignature } from "../products/cloudinary-upload";

export const uploadRoutes = new Hono<AppEnv>();
uploadRoutes.post("/signature", requireUser, createUploadSignature);
