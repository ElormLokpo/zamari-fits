import { Hono } from "hono";
import { requireAdmin, type AppEnv } from "../auth/auth.middleware";
import {
    productSchema,
} from "../../config/validators";
import { createProduct, deleteProduct, updateProduct } from "./products.service";
import { validateJson, fail } from "../../lib/utils";
import { getProductBySlug, listProducts, parseFilters } from "../catalogue/catalogue.service";



export const productRoutes = new Hono<AppEnv>();


productRoutes.post("/", validateJson(productSchema), requireAdmin, async (c) => {
    const product = await createProduct(c.req.valid("json"));
    return c.json({ id: product.id }, 201);
});
productRoutes.put("/:id", validateJson(productSchema), requireAdmin, async (c) => {
    await updateProduct(c.req.param("id"), c.req.valid("json"));
    return c.json({ ok: true });
});
productRoutes.delete("/:id", requireAdmin, async (c) => {
    await deleteProduct(c.req.param("id"));
    return c.json({ ok: true });
});


productRoutes.get("/", async (c) => {
    const filters = parseFilters(c.req.query());
    return c.json(await listProducts(filters));
});

productRoutes.get("/:slug", async (c) => {
    const product = await getProductBySlug(c.req.param("slug"));
    if (!product) fail(404, "Product not found.");
    return c.json(product);
});

productRoutes.post("/:id/view", async (c) => {
    const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

    return c.body(null, 204);
});
