import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import { requireUser, type AppEnv } from "./auth.middleware";

import { validateJson, createSessionToken, SESSION_COOKIE, SESSION_SECONDS } from "../../lib/utils";
import {
    forgotSchema,
    loginSchema,
    registerSchema,
    resetSchema,
    verifySchema,
} from "../../config/validators";
import * as auth from "./auth.service";


export const authRoutes = new Hono<AppEnv>();

async function startSession(
    c: Parameters<typeof setCookie>[0],
    user: { id: string; role: "customer" | "admin" },
) {
    setCookie(c, SESSION_COOKIE, await createSessionToken(user), {
        httpOnly: true,
        sameSite: "Lax",

        secure:
            process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
        path: "/",
        maxAge: SESSION_SECONDS,
    });
}



authRoutes.post("/register", validateJson(registerSchema), async (c) => {

    const user = await auth.registerUser(c.req.valid("json"));
    await startSession(c, user);
    return c.json({ user: { id: user.id, name: user.name, role: user.role } });
});

authRoutes.post("/verify", validateJson(verifySchema), async (c) => {
    const { phone, code } = c.req.valid("json");
    const user = await auth.verifyRegistration(phone, code);
    await startSession(c, user);
    return c.json({ user: { id: user.id, name: user.name, role: user.role } });
});

authRoutes.post("/login", validateJson(loginSchema), async (c) => {
    const { phone, password } = c.req.valid("json");
    const user = await auth.login(phone, password);
    await startSession(c, user);
    return c.json({ user: { id: user.id, name: user.name, role: user.role } });
});

authRoutes.post("/logout", (c) => {
    deleteCookie(c, SESSION_COOKIE, { path: "/" });
    return c.json({ ok: true });
});

authRoutes.get("/me", requireUser, async (c) => {
    const user = await auth.getUser(c.get("session").id);
    return c.json({ user: user ?? null });
});

authRoutes.post("/forgot", validateJson(forgotSchema), async (c) => {

    await auth.requestPasswordReset(c.req.valid("json").phone);
    return c.json({ ok: true });
});

authRoutes.post("/reset", validateJson(resetSchema), async (c) => {
    const { phone, code, password } = c.req.valid("json");
    await auth.resetPassword(phone, code, password);
    return c.json({ ok: true });
});
