import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface User {
  email: string;
  isAdmin: boolean;
  token: string;
}

interface StoreState {
  cart: CartItem[];
  user: User | null;
  addToCart: (product: any) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  setUser: (user: User | null) => void;
  updateQuantity: (productId: string, quantity: number) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      cart: [],
      user: null,
      addToCart: (product) => set((state) => {
        const existing = state.cart.find((item) => item.id === product._id);
        if (existing) {
          return {
            cart: state.cart.map((item) =>
              item.id === product._id ? { ...item, quantity: item.quantity + 1 } : item
            ),
          };
        }
        return {
          cart: [...state.cart, { 
            id: product._id, 
            name: product.name, 
            price: product.price, 
            image: product.image, 
            quantity: 1 
          }],
        };
      }),
      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter((item) => item.id !== productId),
      })),
      updateQuantity: (productId, quantity) => set((state) => ({
        cart: state.cart.map((item) => 
          item.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
        ),
      })),
      clearCart: () => set({ cart: [] }),
      setUser: (user) => set({ user }),
    }),
    { name: "luxe-commerce-storage" }
  )
);
