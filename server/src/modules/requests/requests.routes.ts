import { Hono } from "hono";
import { AppEnv, requireAdmin, requireUser } from "../auth/auth.middleware";
import * as requestsController from "./requests.controller"

export const requestRoutes = new Hono<AppEnv>();


requestRoutes.get("/", requireAdmin, requestsController.getAllRequests);
requestRoutes.get("/:id", requireAdmin, requestsController.getRequest);
requestRoutes.patch("/:id", requireAdmin, requestsController.updateRequest);
requestRoutes.delete("/:id", requireAdmin, requestsController.deleteRequest);

requestRoutes.post("/", requireUser, requestsController.createRequest)