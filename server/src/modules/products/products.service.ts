import { getDb } from "../../db"
import { productDailyViews, products, productVariants } from "../../db/schema"
import {
    and,
    eq,
    gte,
    lte,
    ilike,
    inArray,
    asc,
    desc,
    sql,
    notInArray,
    SQL,
    or,
    count,
} from "drizzle-orm";

import { ProductInput } from "../../config";
import { fail, slugify } from "../../lib/utils";
import { ProductFilters } from "../../types";




export async function filterProducts(filters: ProductFilters) {
    const db = await getDb();
    const {
        search,
        category,
        gender,
        minPrice,
        maxPrice,
        sort = "newest",
        page,
        limit,
    } = filters;

    const conditions: SQL[] = [
        eq(products.isActive, true),
    ];


    if (search) {
        const searchCondition = or(
            ilike(products.name, `%${search}%`),
            ilike(products.brand, `%${search}%`),
        );

        if (searchCondition) {
            conditions.push(searchCondition);
        }
    }


    if (category) {
        conditions.push(
            eq(
                products.category,
                category as typeof products.category.enumValues[number],
            ),
        );
    }


    if (gender) {
        conditions.push(
            eq(
                products.gender,
                gender as typeof products.gender.enumValues[number],
            ),
        );
    }


    if (minPrice !== undefined) {
        conditions.push(gte(products.price, minPrice));
    }

    if (maxPrice !== undefined) {
        conditions.push(lte(products.price, maxPrice));
    }

    const whereCondition = and(...conditions);


    const sortOptions = {
        newest: desc(products.createdAt),
        price_asc: asc(products.price),
        price_desc: desc(products.price),
        name_asc: asc(products.name),
    };

    const orderBy = sortOptions[sort] ?? sortOptions.newest;


    const offset = (page - 1) * limit;


    const [data, totalResult] = await Promise.all([
        db
            .select()
            .from(products)
            .where(whereCondition)
            .orderBy(orderBy)
            .limit(limit)
            .offset(offset),

        db
            .select({ total: count() })
            .from(products)
            .where(whereCondition),
    ]);

    const total = totalResult[0].total;
    const stockRows = data.length
        ? await db.select({ productId: productVariants.productId, stock: productVariants.stock })
            .from(productVariants)
            .where(inArray(productVariants.productId, data.map((product) => product.id)))
        : [];
    const stockByProduct = new Map<string, number>();
    for (const variant of stockRows) stockByProduct.set(variant.productId, (stockByProduct.get(variant.productId) ?? 0) + variant.stock);

    return {
        data: data.map((product) => {
            const stock = stockByProduct.get(product.id) ?? 0;
            return { ...product, stock, inStock: stock > 0 };
        }),
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}



export const getAllProducts = async () => {
    const db = getDb();
    const data = await db.select().from(products).orderBy(desc(products.createdAt));
    if (!data.length) return [];
    const variants = await db.select({ productId: productVariants.productId, stock: productVariants.stock })
        .from(productVariants).where(inArray(productVariants.productId, data.map((product) => product.id)));
    const stockByProduct = new Map<string, number>();
    for (const variant of variants) stockByProduct.set(variant.productId, (stockByProduct.get(variant.productId) ?? 0) + variant.stock);
    return data.map((product) => {
        const stock = stockByProduct.get(product.id) ?? 0;
        return { ...product, stock, inStock: stock > 0 };
    });
}


export const getProductWithVariants = async (productId: string) => {

    const [productsFound] = await getDb().select().from(products).where(eq(products.id, productId)).leftJoin(productVariants, eq(products.id, productVariants.productId));
    if (!productsFound) fail(500, "Could not find proudct")
    return productsFound;
}

export const createProduct = async (input: ProductInput) => {

    const db = getDb()
    const { variants, ...fields } = input;

    const product = await db.transaction(async (tx) => {

        const base = slugify(`${input.brand} ${input.name}`);
        const taken = await tx.query.products.findFirst({ where: eq(products.slug, base) });
        const slug = taken ? `${base}-${Math.random().toString(36).slice(2, 6)}` : base;

        const [created] = await tx
            .insert(products)
            .values({ ...fields, slug })
            .returning();
        if (!created) fail(500, "Could not create the product.");
        await tx
            .insert(productVariants)
            .values(variants.map((v) => ({ ...v, productId: created.id })));
        return created;
    });


    return product;

}


export const getProductBySlug = async (slug: string) => {
    const result = await getDb()
        .select({
            product: products,
            variant: productVariants,
        })
        .from(products)
        .leftJoin(
            productVariants,
            eq(products.id, productVariants.productId),
        )
        .where(
            and(
                eq(products.slug, slug),
                eq(products.isActive, true),
            ),
        );

    if (!result.length) {
        fail(404, "Product not found.");
    }

    const product = result[0].product;

    await getDb().insert(productDailyViews).values({
        productId: product.id,
        day: new Date().toISOString().slice(0, 10),
        views: 1,
    }).onConflictDoUpdate({
        target: [productDailyViews.productId, productDailyViews.day],
        set: { views: sql`${productDailyViews.views} + 1` },
    });

    return {
        ...product,
        variants: result
            .filter((row) => row.variant !== null)
            .map((row) => row.variant),
    };
};

export async function updateProduct(slug: string, input: ProductInput) {

    const { variants, ...fields } = input;

    await getDb().transaction(async (tx) => {
        const [updated] = await tx
            .update(products)
            .set({ ...fields, updatedAt: new Date() })
            .where(eq(products.slug, slug))
            .returning();
        if (!updated) fail(404, "Product not found.");


        await tx
            .insert(productVariants)
            .values(variants.map((v) => ({ ...v, productId: updated.id })))
            .onConflictDoUpdate({
                target: [productVariants.productId, productVariants.size],
                set: { stock: sql`excluded.stock` },
            });


        await tx.delete(productVariants).where(
            sql`${productVariants.productId} = ${updated.id} and ${notInArray(
                productVariants.size,
                variants.map((v) => v.size),
            )}`,
        );
    });

    return true;
}


export async function deleteProduct(id: string) {

    const deleted = await getDb().delete(products).where(eq(products.id, id)).returning();
    if (deleted.length === 0) fail(404, "Product not found.");

}
