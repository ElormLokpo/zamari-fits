import { Hono } from "hono";
import { AppEnv } from "../auth/auth.middleware";
import { getAnalytics } from "./analytics.service";
import { fail } from "../../lib/utils";

export const analyticsRoutes = new Hono<AppEnv>();

analyticsRoutes.get("", async (c) => {
    const data = await getAnalytics();
    if (!data) fail(404, "Problem retrieving analytics.");
    return c.json(data);
});