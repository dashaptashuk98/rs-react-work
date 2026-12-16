import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, Product } from "../types/shop";

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (id: number) => void;
  decrementItem: (id: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === product.id);
          if (!existing) {
            return {
              items: [...state.items, { ...product, qty: 1 }],
            };
          }
          return {
            items: state.items.map((item) =>
              item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
            ),
          };
        }),

      decrementItem: (id) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id ? { ...item, qty: item.qty - 1 } : item,
            )
            .filter((item) => item.qty > 0),
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clearCart: () => {
        set({ items: [] });
      },
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
export const getItemQty = (id: number) => (state: CartState) =>
  state.items.find((item) => item.id === id)?.qty ?? 0;
