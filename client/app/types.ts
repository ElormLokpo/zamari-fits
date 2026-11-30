export const SITE = {
  name: "Zamari Fits",
  tagline: "Sneakers and fitness wear. Pay when it arrives.",
  currency: "GHS",
};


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


export type User = {
  name: string;
  id: string;
  phone: string;
  role: "customer" | "admin";
  verifiedAt: Date | null;
  createdAt: Date;
}

export type AuthResponseType = {
  user: User

};


export type ProductCard = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  gender: Gender;
  price: number;
  images: string[] | null | [];
  inStock: boolean;
};



export interface DemandProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  gender: string;
  image: string;
  views: number;
  requests: number;
  unitsSold: number;
  score: number;
}

export interface AnalyticsResponse {
  overview: {
    pending: number;
    confirmed: number;
    out_for_delivery: number;
    delivered: number;
    revenue: number;
  };
  inDemand: DemandProduct[];
  wanted: {
    id: string;
    title: string;
    details: string;
    createdAt: string;
  }[];
  topSizes: { size: string; units: number }[];
  lowStock: {
    product_id: string;
    slug: string;
    name: string;
    size: string;
    stock: number;
  }[];
  perDay: {
    day: string;
    orders: number;
  }[];
}


export type LatestProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  gender: "men" | "women" | "unisex";
  price: number;
  image: string;
  inStock: boolean;

}

export const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45", "46", "47"];
export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];


export type CartProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
};

export type ProductVariant = {
  id: string;
  size: string;
  stock: number;
};

export type CartItem = {
  product: CartProduct;
  productId: string;
  variantId: string;
  size: string;
  quantity: number;
  stock: number;
};

export type AddToCartInput = {
  product: CartProduct;
  selected: ProductVariant;
  quantity?: number;
};



export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  description: string;
  category: Category;
  gender: Gender;
  price: number;
  images: string[];
  isActive: boolean;
  stock: number;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProductFilters = {
  search: string;
  category: string;
  gender: string;
  minPrice: number | null;
  maxPrice: number | null;
  sort: "newest" | "price_asc" | "price_desc" | "name_asc";
  page: number;
  limit: number;
};

export type ProductsResponse = {
  success: boolean;
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
