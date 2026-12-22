"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useToast } from "./ToastProvider";

export type CartProduct = {
  id: number;
  title: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  image?: string | null;
  quantity: number;
};

type AddToCartOptions = {
  silent?: boolean;
};

type CartContextType = {
  cart: CartProduct[];
  lastAddedTick: number;
  addToCart: (
    product: Omit<CartProduct, "quantity">,
    quantity?: number,
    options?: AddToCartOptions
  ) => boolean;
  increaseQuantity: (productId: number) => boolean;
  decreaseQuantity: (productId: number) => void;
  removeFromCart: (productId: number, options?: { silent?: boolean }) => void;
  clearCart: (options?: { silent?: boolean }) => void;
};

const CART_STORAGE_KEY = "cc_cart_v1";
const MAX_ITEM_QTY = 20;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const toast = useToast();
  const [cart, setCart] = useState<CartProduct[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [lastAddedTick, setLastAddedTick] = useState(0);
  const cartRef = useRef<CartProduct[]>([]);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCart(parsed);
            cartRef.current = parsed;
          }
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      toast.error(
        "Couldn't save your bag",
        "Your browser storage is full. Please free up space and try again.",
        "cart-storage-error"
      );
    }
  }, [cart, hydrated, toast]);

  const addToCart = useCallback(
    (
      product: Omit<CartProduct, "quantity">,
      quantity = 1,
      options?: AddToCartOptions
    ): boolean => {
      const safeQty = Math.floor(Number(quantity));
      if (
        !product ||
        !Number.isFinite(product.id) ||
        product.id <= 0 ||
        !product.title?.trim() ||
        !Number.isFinite(product.price) ||
        product.price < 0 ||
        !Number.isFinite(safeQty) ||
        safeQty < 1
      ) {
        if (!options?.silent) {
          toast.error(
            "Couldn't add that, please try again",
            "That item has missing or invalid details.",
            `bag-err-${product?.id ?? "invalid"}`
          );
        }
        return false;
      }

      const existing = cartRef.current.find((item) => item.id === product.id);
      const currentQty = existing?.quantity ?? 0;

      if (currentQty >= MAX_ITEM_QTY || currentQty + safeQty > MAX_ITEM_QTY) {
        if (!options?.silent) {
          toast.error(
            "Couldn't add that, please try again",
            `You can pack up to ${MAX_ITEM_QTY} of the same item in one bag.`,
            `bag-limit-${product.id}`
          );
        }
        return false;
      }

      setCart((currentCart) => {
        const found = currentCart.find((item) => item.id === product.id);
        if (found) {
          return currentCart.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: Math.min(MAX_ITEM_QTY, item.quantity + safeQty),
                }
              : item
          );
        }
        return [
          ...currentCart,
          {
            ...product,
            quantity: Math.min(MAX_ITEM_QTY, safeQty),
          },
        ];
      });

      setLastAddedTick((n) => n + 1);

      if (!options?.silent) {
        toast.bagAdded({
          id: product.id,
          title: product.title,
          image: product.image,
          quantity: safeQty,
        });
      }

      return true;
    },
    [toast]
  );

  const increaseQuantity = useCallback(
    (productId: number): boolean => {
      const existing = cartRef.current.find((item) => item.id === productId);
      if (!existing) return false;
      if (existing.quantity >= MAX_ITEM_QTY) {
        toast.error(
          "Couldn't add that, please try again",
          `Maximum ${MAX_ITEM_QTY} units per item per checkout.`,
          `bag-limit-${productId}`
        );
        return false;
      }

      setCart((currentCart) =>
        currentCart.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(MAX_ITEM_QTY, item.quantity + 1) }
            : item
        )
      );
      setLastAddedTick((n) => n + 1);
      return true;
    },
    [toast]
  );

  const decreaseQuantity = useCallback((productId: number) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (productId: number, options?: { silent?: boolean }) => {
      const removed = cartRef.current.find((item) => item.id === productId);
      if (!removed) return;

      setCart((currentCart) =>
        currentCart.filter((item) => item.id !== productId)
      );

      if (!options?.silent) {
        toast.showToast({
          variant: "info",
          title: removed.title,
          message: "Taken out of your bag.",
          productImage: removed.image ?? null,
          productAlt: removed.title,
          groupKey: `bag-remove-${removed.id}`,
          durationMs: 5000,
          actions: [
            {
              label: "Undo",
              emphasis: "primary",
              onClick: () => {
                const restored = addToCart(removed, removed.quantity, {
                  silent: true,
                });
                if (restored) {
                  toast.success(
                    "Back in your bag!",
                    `${removed.title} (×${removed.quantity}) was restored.`,
                    `bag-undo-${removed.id}`
                  );
                }
              },
            },
            { label: "Keep shopping", href: "/Marketplace", emphasis: "secondary" },
          ],
        });
      }
    },
    [addToCart, toast]
  );

  const clearCart = useCallback(
    (options?: { silent?: boolean }) => {
      const previous = [...cartRef.current];
      setCart([]);

      if (previous.length > 0 && !options?.silent) {
        toast.showToast({
          variant: "info",
          title: "Bag cleared",
          message: `Removed ${previous.length} ${
            previous.length === 1 ? "item" : "items"
          } from your bag.`,
          groupKey: "bag-clear-all",
          durationMs: 5000,
          actions: [
            {
              label: "Undo",
              emphasis: "primary",
              onClick: () => {
                setCart(previous);
                setLastAddedTick((n) => n + 1);
                toast.success(
                  "Bag restored",
                  "All your saved items are back.",
                  "bag-restore-all"
                );
              },
            },
          ],
        });
      }
    },
    [toast]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        lastAddedTick,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};
