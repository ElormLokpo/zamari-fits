import { Category, CATEGORY_LABELS, Gender, CLOTHING_SIZES } from "../types";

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


export function sortSizes(sizes: string[]): string[] {
  const rank = (size: string) => {
    if (/^\d+(\.\d+)?$/.test(size)) return [0, Number(size)];
    const index = CLOTHING_SIZES.indexOf(size.toUpperCase());
    return index >= 0 ? [1, index] : [2, 0];
  };
  return [...sizes].sort((a, b) => {
    const [groupA = 0, valueA = 0] = rank(a);
    const [groupB = 0, valueB = 0] = rank(b);
    return groupA - groupB || valueA - valueB || a.localeCompare(b);
  });
}


export function buildHref(
  path: string,
  current: Record<string, string | undefined>,
  changes: Record<string, string | null>,
): string {
  const params = new URLSearchParams();
  const merged = { ...current, page: undefined, ...changes };

  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}


export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}
