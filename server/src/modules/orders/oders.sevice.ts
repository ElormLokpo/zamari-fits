import {
    and,
    asc,
    count,
    eq,
    gte,
    inArray,
    sql,
    desc
} from "drizzle-orm";


import {
    couriers,
    orderItems,
    orders,
    productVariants,
    products,
    users,
} from "../../db/schema";

import type { CreateOrderInput } from "../../config/validators";
import type { z } from "zod";
import type { updateOrderDetailsSchema } from "../../config/validators";
import { getDb } from "../../db";
import type { Db } from "../../db";
import type { OrderStatus } from "../../types";


type SmsInput = {
    to: string;
    message: string;
};

export function sendSms({ to, message }: SmsInput) {
    console.log("\n========== SMS ==========");
    console.log("TO:", to);
    console.log("MESSAGE:", message);
    console.log("=========================\n");
}


const ACTIVE_ORDER_STATUSES = [
    "pending",
    "confirmed",
    "out_for_delivery",
] as const;

type OrderError = Error & {
    statusCode: number;
};

function orderError(message: string, statusCode = 400): OrderError {
    return Object.assign(new Error(message), { statusCode });
}

type DbTransaction = Parameters<Parameters<Db["transaction"]>[0]>[0];

async function findLeastLoadedCourier(tx: DbTransaction) {
    const [courier] = await tx
        .select({
            id: couriers.id,
            name: couriers.name,
            phone: couriers.phone,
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

export async function createOrder(
    userId: string,
    input: CreateOrderInput,
) {

    const db = getDb();

    const quantities = new Map<
        string,
        { productId: string; variantId: string; quantity: number }
    >();

    for (const item of input.items) {
        const existing = quantities.get(item.variantId);

        if (existing) {
            if (existing.productId !== item.productId) {
                throw orderError("Invalid cart item.");
            }

            existing.quantity += item.quantity;
        } else {
            quantities.set(item.variantId, { ...item });
        }
    }

    const result = await db.transaction(async (tx) => {
        const orderLineItems: {
            productId: string;
            variantId: string;
            productName: string;
            size: string;
            unitPrice: number;
            quantity: number;
        }[] = [];

        let total = 0;

        for (const item of quantities.values()) {
            const [record] = await tx
                .select({
                    productId: products.id,
                    productName: products.name,
                    price: products.price,
                    isActive: products.isActive,
                    variantId: productVariants.id,
                    size: productVariants.size,
                    stock: productVariants.stock,
                })
                .from(productVariants)
                .innerJoin(
                    products,
                    eq(products.id, productVariants.productId),
                )
                .where(
                    and(
                        eq(products.id, item.productId),
                        eq(productVariants.id, item.variantId),
                    ),
                )
                .limit(1);

            if (!record || !record.isActive) {
                throw orderError("One of the products is unavailable.");
            }

            if (record.stock < item.quantity) {
                throw orderError(
                    `Insufficient stock for ${record.productName} (${record.size}).`,
                    409,
                );
            }


            const updatedVariant = await tx
                .update(productVariants)
                .set({
                    stock: sql`${productVariants.stock} - ${item.quantity}`,
                })
                .where(
                    and(
                        eq(productVariants.id, item.variantId),
                        eq(productVariants.productId, item.productId),
                        gte(productVariants.stock, item.quantity),
                    ),
                )
                .returning({ id: productVariants.id });

            if (updatedVariant.length === 0) {
                throw orderError(
                    `Insufficient stock for ${record.productName} (${record.size}).`,
                    409,
                );
            }

            total += record.price * item.quantity;

            orderLineItems.push({
                productId: record.productId,
                variantId: record.variantId,
                productName: record.productName,
                size: record.size,
                unitPrice: record.price,
                quantity: item.quantity,
            });
        }

        const courier = await findLeastLoadedCourier(tx);

        const [order] = await tx
            .insert(orders)
            .values({
                userId,
                contactPhone: input.contactPhone,
                address: input.address,
                city: input.city,
                note: input.note ?? "",
                total,
                courierId: courier?.id ?? null,
                status: "pending",
            })
            .returning();

        await tx.insert(orderItems).values(
            orderLineItems.map((item) => ({
                orderId: order.id,
                productId: item.productId,
                variantId: item.variantId,
                productName: item.productName,
                size: item.size,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
            })),
        );

        return { order, courier };
    });

    // Only log notifications after the transaction successfully commits.
    sendSms({
        to: input.contactPhone,
        message: `Your order #${result.order.number} has been received. Total: ${result.order.total}. We will update you when it is ready.`,
    });

    if (result.courier) {
        sendSms({
            to: result.courier.phone,
            message: `You have been assigned order #${result.order.number}. Delivery location: ${input.address}, ${input.city}.`,
        });
    }

    return {
        ...result.order,
        courier: result.courier,
    };
}




export async function assignCourier(
    orderId: string,
    courierId: string,
) {
    const db = getDb()

    const result = await db.transaction(async (tx) => {
        const [order] = await tx
            .select()
            .from(orders)
            .where(eq(orders.id, orderId))
            .limit(1);

        if (!order) {
            throw orderError("Order not found.", 404);
        }

        if (
            order.status === "delivered" ||
            order.status === "cancelled" ||
            order.status === "failed"
        ) {
            throw orderError(
                "Cannot assign a courier to a completed or closed order.",
            );
        }

        const [courier] = await tx
            .select()
            .from(couriers)
            .where(
                and(
                    eq(couriers.id, courierId),
                    eq(couriers.isActive, true),
                ),
            )
            .limit(1);

        if (!courier) {
            throw orderError("Active courier not found.", 404);
        }

        const [updatedOrder] = await tx
            .update(orders)
            .set({
                courierId: courier.id,
                updatedAt: new Date(),
            })
            .where(eq(orders.id, orderId))
            .returning();

        return { order: updatedOrder, courier };
    });

    sendSms({
        to: result.order.contactPhone,
        message: `A courier has been assigned to your order #${result.order.number}. Courier: ${result.courier.name}, phone: ${result.courier.phone}.`,
    });

    sendSms({
        to: result.courier.phone,
        message: `You have been assigned order #${result.order.number}. Delivery location: ${result.order.address}, ${result.order.city}.`,
    });

    return result;
}



const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ["confirmed", "cancelled", "failed"],
    confirmed: ["out_for_delivery", "cancelled", "failed"],
    out_for_delivery: ["delivered", "cancelled", "failed"],
    delivered: [],
    cancelled: [],
    failed: [],
};

export async function updateOrderStatus(
    orderId: string,
    nextStatus: OrderStatus,
) {
    const db = getDb();
    const updatedOrder = await db.transaction(async (tx) => {
        const [order] = await tx
            .select()
            .from(orders)
            .where(eq(orders.id, orderId))
            .limit(1);

        if (!order) {
            throw orderError("Order not found.", 404);
        }

        if (!ALLOWED_TRANSITIONS[order.status].includes(nextStatus)) {
            throw orderError(
                `Cannot change order status from ${order.status} to ${nextStatus}.`,
            );
        }

        if (nextStatus === "cancelled" || nextStatus === "failed") {
            const items = await tx
                .select({
                    variantId: orderItems.variantId,
                    quantity: orderItems.quantity,
                })
                .from(orderItems)
                .where(eq(orderItems.orderId, orderId));

            for (const item of items) {
                if (!item.variantId) continue;

                await tx
                    .update(productVariants)
                    .set({
                        stock: sql`${productVariants.stock} + ${item.quantity}`,
                    })
                    .where(eq(productVariants.id, item.variantId));
            }
        }

        const [updated] = await tx
            .update(orders)
            .set({
                status: nextStatus,
                updatedAt: new Date(),
                ...(nextStatus === "delivered"
                    ? { deliveredAt: new Date() }
                    : {}),
            })
            .where(eq(orders.id, orderId))
            .returning();

        return updated;
    });

    sendSms({
        to: updatedOrder.contactPhone,
        message: `Your order #${updatedOrder.number} status has been updated to: ${updatedOrder.status}.`,
    });

    return updatedOrder;
}

export async function getAllOrders() {
    const db = getDb();
    const rows = await db.select({
        order: orders,
        customerName: users.name,
        courierName: couriers.name,
        courierPhone: couriers.phone,
    }).from(orders)
        .innerJoin(users, eq(users.id, orders.userId))
        .leftJoin(couriers, eq(couriers.id, orders.courierId))
        .orderBy(desc(orders.createdAt));

    if (!rows.length) return [];
    const items = await db.select().from(orderItems).where(inArray(orderItems.orderId, rows.map(({ order }) => order.id)));
    const itemsByOrder = new Map<string, typeof items>();
    for (const item of items) itemsByOrder.set(item.orderId, [...(itemsByOrder.get(item.orderId) ?? []), item]);

    return rows.map(({ order, customerName, courierName, courierPhone }) => ({
        ...order,
        customerName,
        courier: order.courierId && courierName && courierPhone
            ? { id: order.courierId, name: courierName, phone: courierPhone }
            : null,
        items: itemsByOrder.get(order.id) ?? [],
    }));
}

type OrderDeliveryDetails = z.infer<typeof updateOrderDetailsSchema>;

export async function updateOrderDetails(orderId: string, input: OrderDeliveryDetails) {
    const db = getDb();
    const [updated] = await db.update(orders)
        .set({ ...input, updatedAt: new Date() })
        .where(eq(orders.id, orderId))
        .returning();
    if (!updated) throw orderError("Order not found.", 404);
    return updated;
}

export async function deleteOrder(orderId: string) {
    const db = getDb();
    await db.transaction(async (tx) => {
        const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
        if (!order) throw orderError("Order not found.", 404);

        if (order.status !== "delivered" && order.status !== "cancelled" && order.status !== "failed") {
            const items = await tx.select({ variantId: orderItems.variantId, quantity: orderItems.quantity })
                .from(orderItems).where(eq(orderItems.orderId, orderId));
            for (const item of items) {
                if (!item.variantId) continue;
                await tx.update(productVariants)
                    .set({ stock: sql`${productVariants.stock} + ${item.quantity}` })
                    .where(eq(productVariants.id, item.variantId));
            }
        }
        await tx.delete(orders).where(eq(orders.id, orderId));
    });
}



export async function getMyOrders(userId: string) {
    const db = getDb();
    const customerOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt));

    if (customerOrders.length === 0) {
        return [];
    }

    const orderIds = customerOrders.map((order) => order.id);

    const items = await db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, orderIds));

    // Group order items by their order ID.
    const itemsByOrder = new Map<string, typeof items>();

    for (const item of items) {
        const existing = itemsByOrder.get(item.orderId) ?? [];

        existing.push(item);
        itemsByOrder.set(item.orderId, existing);
    }

    return customerOrders.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
    }));
}



export async function getMyOrderById(
    orderId: string,
    userId: string,
) {
    const db = getDb();

    const [order] = await db
        .select()
        .from(orders)
        .where(
            and(
                eq(orders.id, orderId),
                eq(orders.userId, userId),
            ),
        )
        .limit(1);

    if (!order) {
        return null;
    }

    const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

    let courier = null;

    if (order.courierId) {
        const [assignedCourier] = await db
            .select({
                id: couriers.id,
                name: couriers.name,
                phone: couriers.phone,
            })
            .from(couriers)
            .where(eq(couriers.id, order.courierId))
            .limit(1);

        courier = assignedCourier ?? null;
    }

    return {
        ...order,
        items,
        courier,
    };
}
