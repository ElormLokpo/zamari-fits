import { Context, Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { env } from "./config";
import { getDb } from "./db";
import { sql } from "drizzle-orm";
import { authRoutes } from "./modules/auth/auth.routes";
import productRoutes from "./modules/products/products.routes";
import { requestRoutes } from "./modules/requests/requests.routes";
import { courierRoutes } from "./modules/couriers/couriers.routes";
import ordersRoutes from "./modules/orders/orders.routes";
import { analyticsRoutes } from "./modules/analytics/analytics.routes";

export const createApp = () => {
  const app = new Hono().basePath("/api/v1");

  app.use("*", logger());
  app.use("*", secureHeaders());
  app.use(
    "*",
    cors({
      origin: (origin) => {
        if (!origin) return undefined;

        return env.ALLOWED_DOMAINS.includes(origin) ? origin : undefined;
      },
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      credentials: true,
    }),
  );

  app.all("/health", async (c: Context) => {
    try {
      await getDb().execute(sql`SELECT 1`);
      return c.json({ message: "Database ping successful" }, 200);
    } catch (err) {
      console.error(err);
      return c.json({ message: "Database ping unsucessful" }, 500);
    }
  });

  app.route("/auth", authRoutes)
  app.route("/products", productRoutes)
  app.route("/requests", requestRoutes)
  app.route('/couriers', courierRoutes)
  app.route("/orders", ordersRoutes)
  app.route("/analytics", analyticsRoutes)

  return app;
};

export type App = ReturnType<typeof createApp>;
