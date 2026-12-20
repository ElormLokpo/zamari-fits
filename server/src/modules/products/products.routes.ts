
import { Hono } from "hono";
import * as productController from "./products.controller";
import { AppEnv, requireAdmin } from "../auth/auth.middleware";
import { validateJson } from "../../lib/utils";
import { productSchema } from "../../config/validators";

const productRoutes = new Hono<AppEnv>();


productRoutes.get("/", productController.getAllProducts);
productRoutes.get("/filter", productController.filterProducts);
productRoutes.get("/:id", productController.getProductWithVariants);


productRoutes.post("/", requireAdmin, validateJson(productSchema), productController.createProduct);
productRoutes.patch("/:slug", requireAdmin, validateJson(productSchema), productController.updateProduct);
productRoutes.delete("/:id", requireAdmin, productController.deleteProduct);

productRoutes.get("/slug/:slug", productController.getProductBySlug);

export default productRoutes;
