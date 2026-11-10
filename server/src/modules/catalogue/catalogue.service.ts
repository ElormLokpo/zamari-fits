import { and, asc, desc, eq, exists, gte, ilike, lte, or, sql } from "drizzle-orm";
import { CATEGORIES, GENDERS, type Category, type Gender } from "../../types";
import { sortSizes } from "../../lib/utils";
import { getDb } from "../../db";
import { productVariants, products } from "../../db/schema";


export const PAGE_SIZE = 24;

export type Sort = "newest" | "price_asc" | "price_desc";

export type ProductFilters = {
    q?: string;
    category?: Category;
    gender?: Gender;
    size?: string;
    minPrice?: number;
    maxPrice?: number;
    sort: Sort;
    page: number;
};

export type ProductCard = {
    id: string;
    slug: string;
    name: string;
    brand: string;
    category: Category;
    gender: Gender;
    price: number;
    image: string | null;
    inStock: boolean;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
    return Array.isArray(value) ? value[0] : value;
}


export function parseFilters(params: RawParams): ProductFilters {
    const category = first(params.category);
    const gender = first(params.gender);
    const sort = first(params.sort);
    const minPrice = Number(first(params.minPrice));
    const maxPrice = Number(first(params.maxPrice));
    const page = Number(first(params.page));

    return {
        q: first(params.q)?.trim().slice(0, 60) || undefined,
        category: CATEGORIES.find((c) => c === category),
        gender: GENDERS.find((g) => g === gender),
        size: first(params.size)?.slice(0, 20) || undefined,
        minPrice: minPrice > 0 ? Math.round(minPrice * 100) : undefined,
        maxPrice: maxPrice > 0 ? Math.round(maxPrice * 100) : undefined,
        sort: sort === "price_asc" || sort === "price_desc" ? sort : "newest",
        page: Number.isInteger(page) && page > 0 ? page : 1,
    };
}

export async function listProducts(filters: ProductFilters) {

    return queryProducts(filters)
}

async function queryProducts(filters: ProductFilters) {
    const db = getDb();

    const conditions = [eq(products.isActive, true)];

    if (filters.q) {

        const term = `%${filters.q.replace(/[%_\\]/g, "\\$&")}%`;
        conditions.push(or(ilike(products.name, term), ilike(products.brand, term))!);
    }
    if (filters.category) conditions.push(eq(products.category, filters.category));
    if (filters.gender) {

        conditions.push(
            or(eq(products.gender, filters.gender), eq(products.gender, "unisex"))!,
        );
    }
    if (filters.minPrice) conditions.push(gte(products.price, filters.minPrice));
    if (filters.maxPrice) conditions.push(lte(products.price, filters.maxPrice));
    if (filters.size) {

        conditions.push(
            exists(
                db
                    .select({ one: sql`1` })
                    .from(productVariants)
                    .where(
                        and(
                            eq(productVariants.productId, products.id),
                            eq(productVariants.size, filters.size),
                            sql`${productVariants.stock} > 0`,
                        ),
                    ),
            ),
        );
    }

    const where = and(...conditions);
    const orderBy = {
        newest: desc(products.createdAt),
        price_asc: asc(products.price),
        price_desc: desc(products.price),
    }[filters.sort];

    const [items, [count]] = await Promise.all([
        db
            .select({
                id: products.id,
                slug: products.slug,
                name: products.name,
                brand: products.brand,
                category: products.category,
                gender: products.gender,
                price: products.price,
                image: sql<string | null>`${products.images}[1]`,

                inStock: sql<boolean>`exists (
          select 1 from product_variants v
          where v.product_id = products.id and v.stock > 0
        )`,
            })
            .from(products)
            .where(where)
            .orderBy(orderBy)
            .limit(PAGE_SIZE)
            .offset((filters.page - 1) * PAGE_SIZE),
        db
            .select({ total: sql<number>`count(*)::int` })
            .from(products)
            .where(where),
    ]);

    return { items: items satisfies ProductCard[], total: count?.total ?? 0 };
}

export async function getProductBySlug(slug: string) {

        const db = getDb();
        const product = await db.query.products.findFirst({
            where: and(eq(products.slug, slug), eq(products.isActive, true)),
            columns: { createdAt: false, updatedAt: false, isActive: false },
            with: { variants: { columns: { id: true, size: true, stock: true } } },
        });
        if (!product) return null;
        return { ...product, variants: sortVariants(product.variants) };

}

function sortVariants<T extends { size: string }>(variants: T[]): T[] {
    const order = sortSizes(variants.map((v) => v.size));
    return [...variants].sort((a, b) => order.indexOf(a.size) - order.indexOf(b.size));
}


export async function listAvailableSizes(): Promise<string[]> {

        const rows = await getDb()
            .selectDistinct({ size: productVariants.size })
            .from(productVariants)
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(and(eq(products.isActive, true), sql`${productVariants.stock} > 0`));
        return sortSizes(rows.map((r) => r.size));
  
}


export async function latestProducts(limit: number) {
        const { items } = await queryProducts({ sort: "newest", page: 1 });
        return items.slice(0, limit);
   
}
