
import type { Context } from "hono";
import * as productService from "./products.service";
import type { ProductFilters } from "../../types";


export const getAllProducts = async (c: Context) => {
  const products = await productService.getAllProducts();

  return c.json({
    success: true,
    data: products,
  });
};


const allowedSorts = [
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
] as const;

export async function filterProducts(c: Context) {
  const query = c.req.query();

  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 12);

  const minPrice =
    query.minPrice !== undefined
      ? Number(query.minPrice)
      : undefined;

  const maxPrice =
    query.maxPrice !== undefined
      ? Number(query.maxPrice)
      : undefined;


  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    return c.json(
      { message: "Invalid pagination parameters" },
      400,
    );
  }


  if (
    (minPrice !== undefined &&
      (!Number.isFinite(minPrice) || minPrice < 0)) ||
    (maxPrice !== undefined &&
      (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
    (minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice)
  ) {
    return c.json(
      { message: "Invalid price range" },
      400,
    );
  }


  const sort = allowedSorts.includes(
    query.sort as (typeof allowedSorts)[number],
  )
    ? (query.sort as ProductFilters["sort"])
    : "newest";

  const filters: ProductFilters = {
    search: query.search?.trim() || undefined,
    category: query.category || undefined,
    gender: query.gender || undefined,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  };

  const result = await productService.filterProducts(filters);

  return c.json({
    success: true,
    ...result,
  });
}

export const getProductWithVariants = async (c: Context) => {
  const { id } = c.req.param();

  const product = await productService.getProductWithVariants(id);

  return c.json({
    success: true,
    data: product,
  });
};


export const createProduct = async (c: Context) => {
  const body = await c.req.json();

  const product = await productService.createProduct(body);

  return c.json(
    {
      success: true,
      message: "Product created successfully.",
      data: product,
    },
    201,
  );
};


export const getProductBySlug = async (c: Context) => {
  const { slug } = c.req.param();

  const product = await productService.getProductBySlug(slug);

  return c.json({
    success: true,
    data: product,
  });
};

export const updateProduct = async (c: Context) => {
  const { slug } = c.req.param();
  const body = await c.req.json();

  await productService.updateProduct(slug, body);

  return c.json({
    success: true,
    message: "Product updated successfully.",
  });
};


export const deleteProduct = async (c: Context) => {
  const { id } = c.req.param();

  await productService.deleteProduct(id);

  return c.json({
    success: true,
    message: "Product deleted successfully.",
  });
};
