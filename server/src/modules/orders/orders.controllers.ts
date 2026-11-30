import type { Context } from "hono";

import {
    assignCourierSchema,
    createOrderSchema,
    updateOrderStatusSchema,
    updateOrderDetailsSchema,
} from "../../config/validators";

import *  as orderServices from "./oders.sevice";
import { AppEnv } from "../auth/auth.middleware";
import { z } from "zod";



function handleError(c: Context<AppEnv>, error: unknown) {
    const err = error as Error & { statusCode?: number };

    return c.json(
        {
            success: false,
            message: err.message || "Something went wrong.",
        },
        (err.statusCode ?? 500) as 400,
    );
}

export async function createOrderController(c: Context<AppEnv>) {
    try {
        const body = await c.req.json();
        const parsed = createOrderSchema.safeParse(body);

        if (!parsed.success) {
            return c.json(
                {
                    success: false,
                    message: "Invalid order information.",
                    errors: parsed.error.flatten(),
                },
                400,
            );
        }

        const session = c.get("session");

        const order = await orderServices.createOrder(session.id, parsed.data);

        return c.json(
            {
                success: true,
                message: "Order created successfully.",
                data: order,
            },
            201,
        );
    } catch (error) {
        return handleError(c, error);
    }
}

export async function assignCourierController(c: Context<AppEnv>) {
    try {
        const orderId = c.req.param("orderId");
        const body = await c.req.json();
        const parsed = assignCourierSchema.safeParse(body);

        if (!parsed.success) {
            return c.json(
                {
                    success: false,
                    message: "Invalid courier information.",
                    errors: parsed.error.flatten(),
                },
                400,
            );
        }

        const result = await orderServices.assignCourier(
            orderId as string,
            parsed.data.courierId,
        );

        return c.json({
            success: true,
            message: "Courier assigned successfully.",
            data: result,
        });
    } catch (error) {
        return handleError(c, error);
    }
}

export async function updateOrderStatusController(c: Context<AppEnv>) {
    try {
        const orderId = c.req.param("orderId");
        const body = await c.req.json();
        const parsed = updateOrderStatusSchema.safeParse(body);

        if (!parsed.success) {
            return c.json(
                {
                    success: false,
                    message: "Invalid order status.",
                    errors: parsed.error.flatten(),
                },
                400,
            );
        }

        const order = await orderServices.updateOrderStatus(
            orderId as string,
            parsed.data.status,
        );

        return c.json({
            success: true,
            message: "Order status updated successfully.",
            data: order,
        });
    } catch (error) {
        return handleError(c, error);
    }
}

export async function getAllOrdersController(c: Context<AppEnv>) {
    try {
        const orders = await orderServices.getAllOrders();
        return c.json({ success: true, data: orders });
    } catch (error) {
        return handleError(c, error);
    }
}

export async function updateOrderDetailsController(c: Context<AppEnv>) {
    try {
        const parsed = updateOrderDetailsSchema.safeParse(await c.req.json());
        if (!parsed.success) {
            return c.json({ success: false, message: "Invalid delivery information.", errors: parsed.error.flatten() }, 400);
        }
        const order = await orderServices.updateOrderDetails(c.req.param("orderId") ?? "", parsed.data);
        return c.json({ success: true, data: order });
    } catch (error) {
        return handleError(c, error);
    }
}

export async function deleteOrderController(c: Context<AppEnv>) {
    try {
        await orderServices.deleteOrder(c.req.param("orderId") ?? "");
        return c.json({ success: true, message: "Order deleted successfully." });
    } catch (error) {
        return handleError(c, error);
    }
}




export async function getMyOrdersController(
    c: Context<AppEnv>,
) {
    try {
        const session = c.get("session");

        const orders = await orderServices.getMyOrders(session.id);

        return c.json({
            success: true,
            data: orders,
        });
    } catch (error) {
        console.error("GET MY ORDERS ERROR:", error);

        return c.json(
            {
                success: false,
                message: "Failed to retrieve your orders.",
            },
            500,
        );
    }
}


export async function getMyOrderByIdController(
    c: Context<AppEnv>,
) {
    try {
        const session = c.get("session");
        const orderId = c.req.param("id");

        const parsedId = z.string().uuid().safeParse(orderId);

        if (!parsedId.success) {
            return c.json(
                {
                    success: false,
                    message: "Invalid order ID.",
                },
                400,
            );
        }

        const order = await orderServices.getMyOrderById(
            parsedId.data,
            session.id,
        );

        if (!order) {
            return c.json(
                {
                    success: false,
                    message: "Order not found.",
                },
                404,
            );
        }

        return c.json({
            success: true,
            data: order,
        });
    } catch (error) {
        console.error("GET ORDER ERROR:", error);

        return c.json(
            {
                success: false,
                message: "Failed to retrieve order.",
            },
            500,
        );
    }
}
