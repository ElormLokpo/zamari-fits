import { asc, eq } from "drizzle-orm";
import { getDb } from "../../db";
import { couriers } from "../../db/schema";
import { fail } from "../../lib/utils";
import type { CourierInput } from "../../config/validators";

export async function listCouriers(opts: { activeOnly?: boolean } = {}) {
  return getDb().query.couriers.findMany({
    where: opts.activeOnly ? eq(couriers.isActive, true) : undefined,
    orderBy: asc(couriers.name),
  });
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
