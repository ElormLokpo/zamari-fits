import { Hono } from "hono";

import { AppEnv, requireAdmin, requireUser } from "../auth/auth.middleware";


import * as orderControllers from "./orders.controllers";

const orderRoutes = new Hono<AppEnv>();

orderRoutes.post(
    "/",
    requireUser,
    orderControllers.createOrderController,
);

orderRoutes.patch(
    "/:orderId/courier",
    requireAdmin,
    orderControllers.assignCourierController,
);

orderRoutes.get(
    "/admin",
    requireAdmin,
    orderControllers.getAllOrdersController,
);

orderRoutes.patch(
    "/:orderId",
    requireAdmin,
    orderControllers.updateOrderDetailsController,
);

orderRoutes.delete(
    "/:orderId",
    requireAdmin,
    orderControllers.deleteOrderController,
);

orderRoutes.patch(
    "/:orderId/status",
    requireAdmin,
    orderControllers.updateOrderStatusController,
);

orderRoutes.get(
    "/my-orders",
    requireUser,
    orderControllers.getMyOrdersController,
);


orderRoutes.get(
    "/:id",
    requireUser,
    orderControllers.getMyOrderByIdController,
);

export default orderRoutes;
