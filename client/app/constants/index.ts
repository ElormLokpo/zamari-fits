export const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45", "46", "47"];
export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];


const button =
  "inline-flex items-center justify-center rounded-full px-6 py-3 text-base font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export const btnPrimary = `${button} bg-ink text-white hover:bg-neutral-700`;
export const btnSecondary = `${button} border border-neutral-300 hover:border-ink`;
export const btnLight = `${button} bg-white text-ink hover:bg-neutral-200`;
export const btnSmall =
  "inline-flex items-center justify-center rounded-full border border-neutral-300 px-4 py-1.5 text-sm font-medium transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40";

export const input =
  "w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-base placeholder:text-muted focus:border-ink focus:outline-none";

export const label = "mb-1.5 block text-sm font-medium";
export const errorText = "mt-3 text-sm text-alert";

export const container = "mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12";



export const CLIENT_ROUTES = {
  home: "/",
  login: "login",
  register: "register",

  admin: {
    products: "/admin/products"
  }
}

export const API_ROUTES = {
  register: "auth/register",
  login: "auth/login",
  verify: "auth/verify",
  logout: "auth/logout",
  me: "auth/me",
  forgot: "auth/forgot",
  reset: "auth/reset",

  products: "products",
  catalogue: "catalogue",
  analytics: "analytics",

  couriers: "couriers",
  requests: "requests",
  orders: "orders"
}