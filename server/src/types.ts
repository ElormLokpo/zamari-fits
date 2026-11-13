export const CATEGORIES = ["footwear", "clothing", "accessories"] as const;
export const GENDERS = ["men", "women", "kids", "unisex"] as const;
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "failed",
] as const;
export const REQUEST_STATUSES = ["open", "stocked", "rejected"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Gender = (typeof GENDERS)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  footwear: "Shoes",
  clothing: "Clothing",
  accessories: "Accessories",
};

export const GENDER_LABELS: Record<Gender, string> = {
  men: "Men",
  women: "Women",
  kids: "Kids",
  unisex: "Unisex",
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Delivery failed",
};

export const SORT_OPTIONS = [
  "price_asc",
  "price_desc",
  "newest",
] as const;

export type SortBy = (typeof SORT_OPTIONS)[number];

export type ProductFilters = {
    category?: Category[];
    brand?: string[];
    gender?: Gender[];
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sortBy?: "price_asc" | "price_desc" | "newest";
    page?: number;
    limit?: number;
};
