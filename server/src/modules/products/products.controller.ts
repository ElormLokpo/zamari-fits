
import type { Context } from "hono";
import * as productService from "./products.service";
import {
  CATEGORIES,
  GENDERS,
  SORT_OPTIONS,
  type Category,
  type Gender,
  type SortBy,
  type ProductFilters,
} from "../../types";


export const getAllProducts = async (c: Context) => {
  const products = await productService.getAllProducts();

  return c.json({
    success: true,
    data: products,
  });
};


export const filterProducts = async (c: Context) => {
  const query = c.req.query();

  const categories = c.req.queries("category") ?? [];
  const brands = c.req.queries("brand") ?? [];
  const genders = c.req.queries("gender") ?? [];


  const category: Category[] = categories.filter(
    (value): value is Category =>
      CATEGORIES.includes(value as Category),
  );


  const gender: Gender[] = genders.filter(
    (value): value is Gender =>
      GENDERS.includes(value as Gender),
  );


  const sortBy: SortBy = SORT_OPTIONS.includes(
    query.sortBy as SortBy,
  )
    ? (query.sortBy as SortBy)
    : "newest";

  const minPrice = query.minPrice
    ? Number(query.minPrice)
    : undefined;

  const maxPrice = query.maxPrice
    ? Number(query.maxPrice)
    : undefined;

  const page = query.page ? Number(query.page) : 1;
  const limit = query.limit ? Number(query.limit) : 12;


  if (
    (minPrice !== undefined && !Number.isFinite(minPrice)) ||
    (maxPrice !== undefined && !Number.isFinite(maxPrice)) ||
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    return c.json(
      {
        success: false,
        message: "Invalid filter parameters.",
      },
      400,
    );
  }

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    return c.json(
      {
        success: false,
        message: "minPrice cannot be greater than maxPrice.",
      },
      400,
    );
  }

  const filters: ProductFilters = {
    category: category.length ? category : undefined,
    brand: brands.length ? brands : undefined,
    gender: gender.length ? gender : undefined,
    minPrice,
    maxPrice,
    search: query.search?.trim() || undefined,
    sortBy,
    page,
    limit,
  };

  const products = await productService.filterProducts(filters);

  return c.json({
    success: true,
    data: products,
    pagination: {
      page,
      limit,
    },
  });
};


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
