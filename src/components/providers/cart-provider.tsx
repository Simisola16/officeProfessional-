"use client";

import * as React from "react";
import type { CartDTO } from "@/lib/cart";
import { useToast } from "@/components/providers/toast-provider";

interface CartContextValue {
  cart: CartDTO;
  loading: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addItem: (params: {
    productId: string;
    billingCycle: "MONTHLY" | "ANNUAL";
    quantity?: number;
    openDrawer?: boolean;
  }) => Promise<boolean>;
  updateItem: (
    itemId: string,
    patch: { quantity?: number; billingCycle?: "MONTHLY" | "ANNUAL" }
  ) => Promise<boolean>;
  removeItem: (itemId: string) => Promise<boolean>;
  applyPromo: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removePromo: () => Promise<void>;
}

const EMPTY_CART: CartDTO = {
  id: null,
  items: [],
  itemCount: 0,
  totalSeats: 0,
  currency: "NGN",
  subtotalKobo: 0,
  discountKobo: 0,
  totalKobo: 0,
  promoCode: null,
  promoLabel: null,
  promoError: null,
  unavailableRemoved: [],
};

const CartContext = React.createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

export function useOptionalCart() {
  return React.useContext(CartContext);
}

export function CartProvider({
  initialCart,
  children,
}: {
  initialCart?: CartDTO;
  children: React.ReactNode;
}) {
  const [cart, setCart] = React.useState<CartDTO>(initialCart ?? EMPTY_CART);
  const [loading, setLoading] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const { toast } = useToast();

  const refreshCart = React.useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { cart: CartDTO };
        setCart(data.cart);
      }
    } catch {
      // ignore transient network failure
    }
  }, []);

  const addItem = React.useCallback(
    async (params: {
      productId: string;
      billingCycle: "MONTHLY" | "ANNUAL";
      quantity?: number;
      openDrawer?: boolean;
    }) => {
      setLoading(true);
      try {
        const res = await fetch("/api/cart/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: params.productId,
            billingCycle: params.billingCycle,
            quantity: params.quantity ?? 1,
          }),
        });
        const data = (await res.json()) as { cart?: CartDTO; error?: string };
        if (!res.ok || !data.cart) {
          toast({
            title: "Unable to add plan",
            description: data.error || "Please try again.",
            tone: "error",
          });
          return false;
        }
        setCart(data.cart);
        if (params.openDrawer !== false) {
          setDrawerOpen(true);
        } else {
          toast({
            title: "Added to cart",
            description: "Proceed to checkout whenever you are ready.",
            tone: "success",
          });
        }
        return true;
      } catch {
        toast({
          title: "Connection error",
          description: "Could not update your cart. Please retry.",
          tone: "error",
        });
        return false;
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  const updateItem = React.useCallback(
    async (
      itemId: string,
      patch: { quantity?: number; billingCycle?: "MONTHLY" | "ANNUAL" }
    ) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/cart/items/${encodeURIComponent(itemId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const data = (await res.json()) as { cart?: CartDTO; error?: string };
        if (!res.ok || !data.cart) {
          toast({
            title: "Could not update quantity",
            description: data.error || "Please verify seat limits.",
            tone: "error",
          });
          return false;
        }
        setCart(data.cart);
        return true;
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  const removeItem = React.useCallback(
    async (itemId: string) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/cart/items/${encodeURIComponent(itemId)}`, {
          method: "DELETE",
        });
        const data = (await res.json()) as { cart?: CartDTO };
        if (res.ok && data.cart) {
          setCart(data.cart);
          toast({ title: "Removed from cart", tone: "info" });
          return true;
        }
        return false;
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  const applyPromo = React.useCallback(async (code: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/cart/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { cart?: CartDTO; error?: string };
      if (!res.ok || !data.cart) {
        return { ok: false, error: data.error || "Invalid promotional code." };
      }
      setCart(data.cart);
      return { ok: true };
    } finally {
      setLoading(false);
    }
  }, []);

  const removePromo = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cart/promo", { method: "DELETE" });
      const data = (await res.json()) as { cart?: CartDTO };
      if (res.ok && data.cart) {
        setCart(data.cart);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        refreshCart,
        addItem,
        updateItem,
        removeItem,
        applyPromo,
        removePromo,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
