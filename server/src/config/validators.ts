import { z } from "zod";
import { CATEGORIES, GENDERS, ORDER_STATUSES, REQUEST_STATUSES } from "../types";
import { normalizePhone } from "../lib/utils";

const phone = z.string().transform((value, ctx) => {
  const normalized = normalizePhone(value);
  if (!normalized) {
    ctx.addIssue({
      code: "custom",
      message: "Enter a valid phone number, like 024 123 4567.",
    });
    return z.NEVER;
  }
  return normalized;
});

const password = z.string().min(8, "Use at least 8 characters.").max(100);
const code = z.string().regex(/^\d{6}$/, "The code is 6 digits.");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  phone,
  password,
});
export const verifySchema = z.object({ phone, code });
export const loginSchema = z.object({
  phone,
  password: z.string().min(1, "Enter your password."),
});
export const forgotSchema = z.object({ phone });
export const resetSchema = z.object({ phone, code, password });

export const orderSchema = z.object({
  items: z
    .array(z.object({ variantId: z.uuid(), quantity: z.number().int().min(1).max(10) }))
    .min(1, "Your bag is empty.")
    .max(20),
  contactPhone: phone,
  address: z.string().trim().min(5, "Enter your delivery address.").max(200),
  city: z.string().trim().min(2, "Enter your city or town.").max(80),
  note: z.string().trim().max(300).default(""),
});

export const requestSchema = z.object({
  title: z.string().trim().min(3, "Tell us what you are looking for.").max(120),
  details: z.string().trim().max(500).default(""),
  images: z.array(z.url()).max(8).default([]),

});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(60),
  description: z.string().trim().max(2000).default(""),
  category: z.enum(CATEGORIES),
  gender: z.enum(GENDERS),
  price: z.number().int().min(100, "Price must be at least GH₵1."),
  images: z.array(z.url()).max(8).default([]),
  isActive: z.boolean().default(true),
  variants: z
    .array(
      z.object({
        size: z.string().trim().min(1).max(20),
        stock: z.number().int().min(0),
      }),
    )
    .min(1, "Add at least one size.")
    .max(30),
});

export const courierSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone,
  isActive: z.boolean().default(true),
});

export const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  courierId: z.uuid().optional(),
});
export const deliverSchema = z.object({ code });
export const requestUpdateSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
  productId: z.uuid().nullable().optional(),
});


export const createOrderSchema = z.object({
  contactPhone: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(500),
  city: z.string().trim().min(2).max(100),
  note: z.string().trim().max(500).optional().default(""),

  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export const assignCourierSchema = z.object({
  courierId: z.string().uuid(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "out_for_delivery",
    "delivered",
    "cancelled",
    "failed",
  ]),
});

export const updateOrderDetailsSchema = z.object({
  contactPhone: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(500),
  city: z.string().trim().min(2).max(100),
  note: z.string().trim().max(500).default(""),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export type ProductInput = z.infer<typeof productSchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type CourierInput = z.infer<typeof courierSchema>;
export type RequestInput = z.infer<typeof requestSchema>;
