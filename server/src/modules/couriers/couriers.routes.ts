import { Hono } from "hono";
import { AppEnv, requireAdmin } from "../auth/auth.middleware";
import { createCourier, deleteCourier, listCouriers, updateCourier } from "./couriers.services";
import { courierSchema } from "../../config";
import { validateJson } from "../../lib/utils";

export const courierRoutes = new Hono<AppEnv>();

courierRoutes.use(requireAdmin);

courierRoutes.get("/", async (c) => c.json(await listCouriers()));
courierRoutes.post("/", validateJson(courierSchema), async (c) => {
    return c.json(await createCourier(c.req.valid("json")), 201);
});
courierRoutes.put("/:id", validateJson(courierSchema), async (c) => {
    return c.json(await updateCourier(c.req.param("id"), c.req.valid("json")));
});

courierRoutes.delete("/:id", async (c) => {
    return c.json(await deleteCourier(c.req.param("id")));
})