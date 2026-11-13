import { Category, CATEGORY_LABELS, Gender } from "../types";

export function safeNext(next: string | string[] | undefined): string {
  const value = Array.isArray(next) ? next[0] : next;
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}


export function imageUrl(url: string, width: number): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}


export function productKind(gender: Gender, category: Category): string {
  const who = { men: "Men's", women: "Women's", kids: "Kids'", unisex: "Unisex" }[gender];
  return `${who} ${CATEGORY_LABELS[category]}`;
}


export function formatPrice(pesewas: number): string {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    minimumFractionDigits: pesewas % 100 === 0 ? 0 : 2,
  }).format(pesewas / 100);
}



export function getNItems<T>(
  items: T[] | null | undefined,
  n: number,
): T[] {
  if (!Array.isArray(items) || !Number.isFinite(n) || n <= 0) {
    return [];
  }

  return items.slice(0, Math.floor(n));
}