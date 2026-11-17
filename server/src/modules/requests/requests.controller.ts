import { Context } from "hono";
import * as requestService from "./requests.service"




export const getAllRequests = async (c: Context) => {
    const requests = await requestService.getAllRequests();

    return c.json({
        success: true,
        data: requests
    })

}


export const getRequest = async (c: Context) => {
    const { id } = c.req.param();
    const request = await requestService.getRequest(id);

    return c.json({
        success: true,
        data: request
    })
}

export const createRequest = async (c: Context) => {
    await requestService.createRequest(await c.req.json());

    return c.json({
        success: true,
        message: "Request created successfully"
    })
}


export const updateRequest = async (c: Context) => {
    const { id } = c.req.param();
    const body = await c.req.json();

    await requestService.updateRequest(id, body)

    return c.json({
        success: true,
        message: "Request updated successfully"
    })
}


export const deleteRequest = async (c: Context) => {
    const { id } = c.req.param();
    await requestService.deleteRequest(id);

    return c.json({
        success: true,
        message: "Request deleted successfully"
    })
}