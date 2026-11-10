import { desc, eq, ilike, inArray, notInArray, sql } from "drizzle-orm";
import { slugify, fail  } from "../../lib/utils";
import { getDb } from "../../db";
import { productVariants, products } from "../../db/schema";
import type { ProductInput } from "../../config/validators";

export const ADMIN_PRODUCT_PAGE_SIZE = 30;

export async function listProducts(opts: { q?: string; page: number }) {
  const db = getDb();
  const where = opts.q
    ? ilike(products.name, `%${opts.q.replace(/[%_\\]/g, "\\$&")}%`)
    : undefined;

  const [rows, [count]] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        category: products.category,
        gender: products.gender,
        price: products.price,
        isActive: products.isActive,
        image: sql<string | null>`${products.images}[1]`,
        stock: sql<number>`coalesce((
          select sum(v.stock) from product_variants v where v.product_id = products.id
        ), 0)::int`,
      })
      .from(products)
      .where(where)
      .orderBy(desc(products.createdAt))
      .limit(ADMIN_PRODUCT_PAGE_SIZE)
      .offset((opts.page - 1) * ADMIN_PRODUCT_PAGE_SIZE),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(products)
      .where(where),
  ]);

  return { rows, total: count?.total ?? 0 };
}

export async function getProduct(id: string) {
  return getDb().query.products.findFirst({
    where: eq(products.id, id),
    with: { variants: true },
  });
}

export async function createProduct(input: ProductInput) {
  const db = getDb();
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

export async function updateProduct(id: string, input: ProductInput) {
  const db = getDb();
  const { variants, ...fields } = input;

  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(products)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    if (!updated) fail(404, "Product not found.");

  
    await tx
      .insert(productVariants)
      .values(variants.map((v) => ({ ...v, productId: id })))
      .onConflictDoUpdate({
        target: [productVariants.productId, productVariants.size],
        set: { stock: sql`excluded.stock` },
      });

  
    await tx.delete(productVariants).where(
      sql`${productVariants.productId} = ${id} and ${notInArray(
        productVariants.size,
        variants.map((v) => v.size),
      )}`,
    );
  });

 
}

export async function deleteProduct(id: string) {
 
  const deleted = await getDb().delete(products).where(eq(products.id, id)).returning();
  if (deleted.length === 0) fail(404, "Product not found.");
 
}


export async function listProductOptions() {
  return getDb()
    .select({ id: products.id, name: products.name })
    .from(products)
    .orderBy(products.name)
    .limit(500);
}

export async function productsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return getDb()
    .select({ id: products.id, name: products.name, slug: products.slug })
    .from(products)
    .where(inArray(products.id, ids));
}
