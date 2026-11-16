import { getDb } from "../../db"
import { products, productVariants } from "../../db/schema"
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
} from "drizzle-orm";

import { ProductInput } from "../../config";
import { fail, slugify } from "../../lib/utils";
import { ProductFilters } from "../../types"


export async function filterProducts(filters: ProductFilters) {
    const {
        category,
        brand,
        gender,
        minPrice,
        maxPrice,
        search,
        sortBy = "newest",
        page = 1,
        limit = 12,
    } = filters;

    const conditions = [
        eq(products.isActive, true),
    ];

    if (category?.length) {
        conditions.push(inArray(products.category, category));
    }

    if (brand?.length) {
        conditions.push(inArray(products.brand, brand));
    }

    if (gender?.length) {
        conditions.push(inArray(products.gender, gender));
    }

    if (minPrice !== undefined) {
        conditions.push(gte(products.price, minPrice));
    }

    if (maxPrice !== undefined) {
        conditions.push(lte(products.price, maxPrice));
    }

    if (search) {
        conditions.push(ilike(products.name, `%${search}%`));
    }

    const orderBy = {
        price_asc: asc(products.price),
        price_desc: desc(products.price),
        newest: desc(products.createdAt),
    }[sortBy];

    return getDb()
        .select()
        .from(products)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limit)
        .offset((page - 1) * limit);
}


export const getAllProducts = async () => {

    return await getDb().select().from(products).orderBy(desc(products.createdAt));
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
