import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { type User } from "../types";
import type { CartItem, AddToCartInput } from "../types";


type AuthState = {
  user: User | null;

  setAuth: (user: User) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setAuth: (user) => {
        set({
          user,
        });
      },

      clearAuth: () => {
        set({
          user: null,
        });
      },
    }),
    {
      name: "auth-storage",
    },
  ),
);


type CartState = {
  items: CartItem[];

  addItem: (input: AddToCartInput) => void;
  removeItem: (productId: string, size: string) => void;

  increaseQuantity: (productId: string, size: string) => void;
  decreaseQuantity: (productId: string, size: string) => void;

  updateQuantity: (
    productId: string,
    size: string,
    quantity: number
  ) => void;

  clearCart: () => void;

  getSubtotal: () => number;
  getTotalItems: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],


      addItem: ({ product, selected, quantity = 1 }) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.variantId === selected?.id
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.variantId === selected?.id
                  ? {
                    ...item,
                    quantity: Math.min(
                      item.quantity + quantity,
                      item.stock
                    ),
                  }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                product,
                productId: product.id,
                variantId: selected?.id,
                size: selected?.size,
                stock: selected?.stock,
                quantity: Math.min(quantity, selected?.stock),
              },
            ],
          };
        });
      },


      removeItem: (productId, size) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(item.productId === productId && item.size === size)
          ),
        }));
      },


      increaseQuantity: (productId, size) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.size === size
              ? {
                ...item,
                quantity: Math.min(item.quantity + 1, item.stock),
              }
              : item
          ),
        }));
      },


      decreaseQuantity: (productId, size) => {
        set((state) => ({
          items: state.items
            .map((item) =>
              item.productId === productId && item.size === size
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        }));
      },


      updateQuantity: (productId, size, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.size === size
              ? {
                ...item,
                quantity: Math.min(
                  Math.max(1, quantity),
                  item.stock
                ),
              }
              : item
          ),
        }));
      },


      clearCart: () => set({ items: [] }),


      getSubtotal: () =>
        get().items.reduce(
          (total, item) =>
            total + item.product.price * item.quantity,
          0
        ),


      getTotalItems: () =>
        get().items.reduce(
          (total, item) => total + item.quantity,
          0
        ),
    }),
    {
      name: "shopping-cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);







export type SortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "name_asc";

type ProductFilterState = {
  search: string;
  category: string;
  gender: string;
  minPrice: number | null;
  maxPrice: number | null;
  sort: SortOption;
  page: number;
  limit: number;

  setSearch: (search: string) => void;
  setCategory: (category: string) => void;
  setGender: (gender: string) => void;
  setPriceRange: (
    minPrice: number | null,
    maxPrice: number | null,
  ) => void;
  setSort: (sort: SortOption) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;

  setFiltersFromUrl: (
    filters: Partial<
      Pick<
        ProductFilterState,
        | "search"
        | "category"
        | "gender"
        | "minPrice"
        | "maxPrice"
        | "sort"
        | "page"
        | "limit"
      >
    >,
  ) => void;
};

const initialFilters = {
  search: "",
  category: "",
  gender: "",
  minPrice: null,
  maxPrice: null,
  sort: "newest" as SortOption,
  page: 1,
  limit: 12,
};

export const useProductFilterStore =
  create<ProductFilterState>((set) => ({
    ...initialFilters,

    setSearch: (search) =>
      set({ search, page: 1 }),

    setCategory: (category) =>
      set({ category, page: 1 }),

    setGender: (gender) =>
      set({ gender, page: 1 }),

    setPriceRange: (minPrice, maxPrice) =>
      set({ minPrice, maxPrice, page: 1 }),

    setSort: (sort) =>
      set({ sort, page: 1 }),

    setPage: (page) =>
      set({ page }),

    resetFilters: () =>
      set(initialFilters),

    // Used by URL synchronization.
    // Updates all filters together.
    setFiltersFromUrl: (filters) =>
      set({
        ...initialFilters,
        ...filters,
      }),
  }));
