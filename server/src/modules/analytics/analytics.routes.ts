import { Hono } from "hono";
import { AppEnv, requireAdmin } from "../auth/auth.middleware";
import { getAnalytics } from "./analytics.service";

export const analyticsRoutes = new Hono<AppEnv>();
analyticsRoutes.get("/", requireAdmin, async (c) => c.json({ success: true, data: await getAnalytics() }));
