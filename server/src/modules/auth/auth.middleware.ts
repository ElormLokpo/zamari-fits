import { getCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { fail,  readSessionToken, SESSION_COOKIE, type Session  } from "../../lib/utils";


export type AppEnv = { Variables: { session: Session } };

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
    const session = await readSessionToken(getCookie(c, SESSION_COOKIE));
    if (!session) fail(401, "Please log in to continue.");
    c.set("session", session);
    await next();
});


export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
    const session = await readSessionToken(getCookie(c, SESSION_COOKIE));
    if (!session) fail(401, "Please log in to continue.");
    if (session.role !== "admin") fail(403, "You don't have access to this.");
    c.set("session", session);
    await next();
});
