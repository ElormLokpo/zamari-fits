import { Hono } from "hono";
import { AppEnv } from "../auth/auth.middleware";
import { latestProducts } from "./catalogue.service";
import { fail } from "../../lib/utils";



export const catalogueRoutes = new Hono<AppEnv>();


catalogueRoutes.get("latest/:limit", async (c) => {
    const product = await latestProducts(Number(c.req.param("limit")));
    if (!product) fail(404, "Product not found.");
    return c.json(product);
});