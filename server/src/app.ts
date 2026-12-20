import { Context, Hono } from "hono";
import { HTTPException } from "hono/http-exception";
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
import { uploadRoutes } from "./modules/uploads/uploads.routes";

export const createApp = () => {
  const app = new Hono().basePath("/api/v1");

  app.onError((error, c) => {
    if (error instanceof HTTPException) return error.getResponse();

    let cause: unknown = error;
    let databaseAuthFailure = false;
    for (let depth = 0; depth < 5 && cause && typeof cause === "object"; depth += 1) {
      const current = cause as { code?: unknown; cause?: unknown };
      if (current.code === "28P01") {
        databaseAuthFailure = true;
        break;
      }
      cause = current.cause;
    }

    if (env.NODE_ENV === "production") {
      console.error(databaseAuthFailure
        ? "Database authentication failed. Check the production DATABASE_URL credentials."
        : `Unhandled request error: ${c.req.method} ${c.req.path}`);
    } else {
      console.error(error);
    }

    return c.json(
      {
        success: false,
        message: databaseAuthFailure
          ? "The service is temporarily unavailable. Please try again shortly."
          : "Something went wrong.",
      },
      databaseAuthFailure ? 503 : 500,
    );
  });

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
  app.route("/uploads", uploadRoutes)
  app.route("/requests", requestRoutes)
  app.route('/couriers', courierRoutes)
  app.route("/orders", ordersRoutes)
  app.route("/analytics", analyticsRoutes)

  return app;
};

export type App = ReturnType<typeof createApp>;
