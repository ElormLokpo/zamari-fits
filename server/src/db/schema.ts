import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { CATEGORIES, GENDERS, ORDER_STATUSES, REQUEST_STATUSES } from "../types";

export const roleEnum = pgEnum("role", ["customer", "admin"]);
export const categoryEnum = pgEnum("category", CATEGORIES);
export const genderEnum = pgEnum("gender", GENDERS);
export const orderStatusEnum = pgEnum("order_status", ORDER_STATUSES);
export const requestStatusEnum = pgEnum("request_status", REQUEST_STATUSES);

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  phone: text().notNull().unique(),
  passwordHash: text().notNull(),
  role: roleEnum().notNull().default("customer"),
  verifiedAt: timestamp({ withTimezone: true }),
  createdAt: createdAt(),
});

export const products = pgTable(
  "products",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    brand: text().notNull(),
    description: text().notNull().default(""),
    category: categoryEnum().notNull(),
    gender: genderEnum().default("men"),
    price: integer().notNull(),
    images: text().array().notNull().default([]),
    isActive: boolean().notNull().default(true),
    createdAt: createdAt(),
    updatedAt: createdAt(),
  },
  (t) => [
    index().on(t.isActive, t.category),
    index().on(t.isActive, t.gender),
    index().on(t.createdAt),
  ],
);


export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: uuid()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    size: text().notNull(),
    stock: integer().notNull().default(0),
  },
  (t) => [
    unique().on(t.productId, t.size),

    check("stock_not_negative", sql`${t.stock} >= 0`),
  ],
);

export const couriers = pgTable("couriers", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  phone: text().notNull(),
  isActive: boolean().notNull().default(true),
  createdAt: createdAt(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),

    number: integer().notNull().generatedAlwaysAsIdentity({ startWith: 1001 }),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    status: orderStatusEnum().notNull().default("pending"),
    contactPhone: text().notNull(),
    address: text().notNull(),
    city: text().notNull(),
    note: text().notNull().default(""),
    total: integer().notNull(),
    courierId: uuid().references(() => couriers.id, { onDelete: "set null" }),

    deliveryCodeHash: text(),
    deliveryCodeAttempts: integer().notNull().default(0),
    createdAt: createdAt(),
    updatedAt: createdAt(),
    deliveredAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    index().on(t.status, t.createdAt),
    index().on(t.userId, t.createdAt),
    index().on(t.number),
  ],
);


export const orderItems = pgTable(
  "order_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid().references(() => products.id, { onDelete: "set null" }),
    variantId: uuid().references(() => productVariants.id, { onDelete: "set null" }),
    productName: text().notNull(),
    size: text().notNull(),
    unitPrice: integer().notNull(),
    quantity: integer().notNull(),
  },
  (t) => [index().on(t.orderId), index().on(t.productId)],
);


export const productRequests = pgTable(
  "product_requests",
  {
    id: uuid().primaryKey().defaultRandom(),
    title: text().notNull(),
    details: text().notNull().default(""),
    imageUrl: text(),
    status: requestStatusEnum().notNull().default("open"),
    productId: uuid().references(() => products.id, { onDelete: "set null" }),
    createdBy: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.status)],
);

export const requestVotes = pgTable(
  "request_votes",
  {
    requestId: uuid()
      .notNull()
      .references(() => productRequests.id, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.requestId, t.userId] })],
);


export const productDailyViews = pgTable(
  "product_daily_views",
  {
    productId: uuid()
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    day: date().notNull(),
    views: integer().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.productId, t.day] })],
);


export const productsRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
}));
export const variantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));
export const ordersRelations = relations(orders, ({ one, many }) => ({
  items: many(orderItems),
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  courier: one(couriers, { fields: [orders.courierId], references: [couriers.id] }),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));


export type User = typeof users.$inferSelect