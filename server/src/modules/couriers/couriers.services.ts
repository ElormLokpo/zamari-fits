import { asc, count, eq, inArray, and } from "drizzle-orm";
import { getDb } from "../../db";
import { couriers, orders } from "../../db/schema";
import { fail } from "../../lib/utils";
import type { CourierInput } from "../../config";

export async function listCouriers() {
    return getDb().select().from(couriers);
}

export async function createCourier(input: CourierInput) {
    const [courier] = await getDb().insert(couriers).values(input).returning();
    return courier;
}

export async function updateCourier(id: string, input: CourierInput) {
    const [courier] = await getDb()
        .update(couriers)
        .set(input)
        .where(eq(couriers.id, id))
        .returning();
    if (!courier) fail(404, "Courier not found.");
    return courier;
}


export async function deleteCourier(id: string) {
    return await getDb().delete(couriers).where(eq(couriers.id, id))
}

const ACTIVE_ORDER_STATUSES = [
    "pending",
    "confirmed",
    "out_for_delivery",
] as const;

export async function findLeastLoadedCourier() {
    const db = getDb();
    const [courier] = await db
        .select({
            id: couriers.id,
            name: couriers.name,
            phone: couriers.phone,
            activeOrderCount: count(orders.id),
        })
        .from(couriers)
        .leftJoin(
            orders,
            and(
                eq(orders.courierId, couriers.id),
                inArray(orders.status, [...ACTIVE_ORDER_STATUSES]),
            ),
        )
        .where(eq(couriers.isActive, true))
        .groupBy(couriers.id)
        .orderBy(asc(count(orders.id)), asc(couriers.createdAt))
        .limit(1);

    return courier ?? null;
}