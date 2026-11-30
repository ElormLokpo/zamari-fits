import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { getDb } from "../../db";
import { orderItems, orders, productDailyViews, productRequests, productVariants, products } from "../../db/schema";

const dateOnly = (date: Date) => date.toISOString().slice(0, 10);

export async function getAnalytics() {
  const db = getDb();
  const today = new Date();
  const fourteenDaysAgo = new Date(today);
  fourteenDaysAgo.setUTCDate(today.getUTCDate() - 13);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setUTCDate(today.getUTCDate() - 29);

  const [statusRows, dailyRows, salesRows, viewRows, sizeRows, lowStock, wanted, productRows] = await Promise.all([
    db.select({ status: orders.status, count: sql<number>`count(*)::int`, revenue: sql<number>`coalesce(sum(${orders.total}), 0)::int` })
      .from(orders).groupBy(orders.status),
    db.select({ day: sql<string>`to_char(date_trunc('day', ${orders.createdAt}), 'YYYY-MM-DD')`, orders: sql<number>`count(*)::int` })
      .from(orders).where(gte(orders.createdAt, fourteenDaysAgo)).groupBy(sql`date_trunc('day', ${orders.createdAt})`).orderBy(sql`date_trunc('day', ${orders.createdAt})`),
    db.select({ productId: orderItems.productId, unitsSold: sql<number>`coalesce(sum(${orderItems.quantity}), 0)::int` })
      .from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(and(eq(orders.status, "delivered"), gte(orders.deliveredAt, thirtyDaysAgo)))
      .groupBy(orderItems.productId),
    db.select({ productId: productDailyViews.productId, views: sql<number>`coalesce(sum(${productDailyViews.views}), 0)::int` })
      .from(productDailyViews).where(gte(productDailyViews.day, dateOnly(thirtyDaysAgo))).groupBy(productDailyViews.productId),
    db.select({ size: orderItems.size, units: sql<number>`coalesce(sum(${orderItems.quantity}), 0)::int` })
      .from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(and(eq(orders.status, "delivered"), gte(orders.deliveredAt, thirtyDaysAgo))).groupBy(orderItems.size).orderBy(desc(sql`sum(${orderItems.quantity})`)).limit(8),
    db.select({ product_id: products.id, slug: products.slug, name: products.name, size: productVariants.size, stock: productVariants.stock })
      .from(productVariants).innerJoin(products, eq(products.id, productVariants.productId))
      .where(and(eq(products.isActive, true), lte(productVariants.stock, 5))).orderBy(productVariants.stock).limit(12),
    db.select({ id: productRequests.id, title: productRequests.title, details: productRequests.details, createdAt: productRequests.createdAt })
      .from(productRequests).orderBy(desc(productRequests.createdAt)).limit(8),
    db.select({ id: products.id, slug: products.slug, name: products.name, brand: products.brand, price: products.price, category: products.category, gender: products.gender, image: sql<string>`coalesce(${products.images}[1], '')` })
      .from(products).where(eq(products.isActive, true)),
  ]);

  const overview = { pending: 0, confirmed: 0, out_for_delivery: 0, delivered: 0, revenue: 0 };
  for (const row of statusRows) {
    if (row.status in overview) overview[row.status as keyof typeof overview] = row.count;
    if (row.status === "delivered") overview.revenue = row.revenue;
  }

  const perDay = Array.from({ length: 14 }, (_, index) => {
    const day = new Date(fourteenDaysAgo);
    day.setUTCDate(fourteenDaysAgo.getUTCDate() + index);
    const key = dateOnly(day);
    return { day: key, orders: dailyRows.find((row) => row.day === key)?.orders ?? 0 };
  });

  const salesByProduct = new Map(salesRows.filter((row) => row.productId).map((row) => [row.productId!, row.unitsSold]));
  const viewsByProduct = new Map(viewRows.map((row) => [row.productId, row.views]));
  const inDemand = productRows.map((product) => {
    const views = viewsByProduct.get(product.id) ?? 0;
    const unitsSold = salesByProduct.get(product.id) ?? 0;
    return { ...product, gender: product.gender ?? "men", views, requests: 0, unitsSold, score: views + unitsSold * 10 };
  }).filter((product) => product.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);

  return {
    overview,
    perDay,
    inDemand,
    wanted,
    topSizes: sizeRows,
    lowStock,
  };
}
