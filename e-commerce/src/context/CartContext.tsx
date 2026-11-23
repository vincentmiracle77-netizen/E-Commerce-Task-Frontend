"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import {
  addCartItem,
  clearRemoteCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/lib/api/cart";
import { getApiRequestError } from "@/lib/api/client";
import { useCatalog } from "@/context/CatalogContext";
import { MAX_QUANTITY, resolveLines, summarize } from "@/lib/cart";
import type { CartLine, CartTotals } from "@/types/cart";
import type { ResolvedLine } from "@/lib/cart";

interface CartContextValue {
  lines: CartLine[];
  resolvedLines: ResolvedLine[];
  count: number;
  totals: CartTotals;
  isOpen: boolean;
  isLoading: boolean;
  isCartLoading: boolean;
  isMutating: boolean;
  error: string | null;
  isInCart: (id: string) => boolean;
  quantityOf: (id: string) => number;
  addItem: (id: string, quantity?: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  setQuantity: (id: string, quantity: number) => Promise<void>;
  increment: (id: string) => Promise<void>;
  decrement: (id: string) => Promise<void>;
  toggleItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  clearError: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const clampQuantity = (quantity: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, quantity));

export function CartProvider({ children }: { children: ReactNode }) {
  const { token, isRestoringSession } = useAuth();
  const {
    products,
    isLoading: isCatalogLoading,
    error: catalogError,
  } = useCatalog();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loadedToken, setLoadedToken] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [cartError, setCartError] = useState<{
    token: string;
    message: string;
  } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const cartLines = useMemo(
    () => (token && loadedToken === token ? lines : []),
    [token, loadedToken, lines],
  );
  const error =
    token && cartError?.token === token ? cartError.message : null;

  const refreshCart = useCallback(async () => {
    if (!token) {
      setLines([]);
      return;
    }
    const nextLines = await getCart(token);
    setLines(nextLines);
    setLoadedToken(token);
  }, [token]);

  useEffect(() => {
    let active = true;

    if (isRestoringSession || !token) {
      return () => {
        active = false;
      };
    }

    getCart(token)
      .then((result) => {
        if (active) {
          setLines(result);
          setLoadedToken(token);
          setCartError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setLines([]);
          setCartError({
            token,
            message: getApiRequestError(cause, "Unable to load your cart."),
          });
          setLoadedToken(token);
        }
      });

    return () => {
      active = false;
    };
  }, [token, isRestoringSession]);

  const mutateCart = useCallback(
    async (mutation: () => Promise<void>) => {
      setCartError(null);
      setIsMutating(true);
      try {
        await mutation();
        await refreshCart();
      } catch (cause) {
        setCartError({
          token: token ?? "",
          message: getApiRequestError(cause, "Unable to update your cart."),
        });
      } finally {
        setIsMutating(false);
      }
    },
    [refreshCart, token],
  );

  const requireToken = useCallback(() => {
    if (!token) throw new Error("Please sign in to use your cart.");
    return token;
  }, [token]);

  const addItem = useCallback(
    (id: string, quantity = 1) =>
      mutateCart(() => addCartItem(requireToken(), id, clampQuantity(quantity))),
    [mutateCart, requireToken],
  );

  const removeItem = useCallback(
    async (id: string) => {
      const cartToken = requireToken();
      setCartError(null);
      setIsMutating(true);
      try {
        await removeCartItem(cartToken, id);
        setLines((current) =>
          current.filter((line) => line.productId !== id),
        );
        setLoadedToken(cartToken);
      } catch (cause) {
        setCartError({
          token: cartToken,
          message: getApiRequestError(
            cause,
            "Unable to remove the item from your cart.",
          ),
        });
      } finally {
        setIsMutating(false);
      }
    },
    [requireToken],
  );

  const setQuantity = useCallback(
    (id: string, quantity: number) =>
      mutateCart(() =>
        updateCartItem(requireToken(), id, clampQuantity(quantity)),
      ),
    [mutateCart, requireToken],
  );

  const increment = useCallback(
    (id: string) => {
      const current =
        cartLines.find((line) => line.productId === id)?.quantity ?? 0;
      if (current > 0 && current < MAX_QUANTITY) {
        return setQuantity(id, current + 1);
      }
      return Promise.resolve();
    },
    [cartLines, setQuantity],
  );

  const decrement = useCallback(
    (id: string) => {
      const current =
        cartLines.find((line) => line.productId === id)?.quantity ?? 0;
      if (current > 1) return setQuantity(id, current - 1);
      if (current === 1) return removeItem(id);
      return Promise.resolve();
    },
    [cartLines, removeItem, setQuantity],
  );

  const toggleItem = useCallback(
    (id: string) =>
      cartLines.some((line) => line.productId === id)
        ? removeItem(id)
        : addItem(id),
    [cartLines, addItem, removeItem],
  );

  const clearCart = useCallback(async () => {
    if (!token) {
      setLines([]);
      return;
    }
    setCartError(null);
    setIsMutating(true);
    try {
      await clearRemoteCart(token);
      setLines([]);
      setLoadedToken(token);
    } catch (cause) {
      setCartError({
        token,
        message: getApiRequestError(cause, "Unable to clear your cart."),
      });
    } finally {
      setIsMutating(false);
    }
  }, [token]);

  const clearError = useCallback(() => setCartError(null), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const resolvedLines = useMemo(
    () => resolveLines(cartLines, products),
    [cartLines, products],
  );
  const totals = useMemo(() => summarize(resolvedLines), [resolvedLines]);
  const isCartLoading =
    isRestoringSession || Boolean(token && loadedToken !== token);
  const value = useMemo<CartContextValue>(() => {
    const quantityOf = (id: string) =>
      cartLines.find((line) => line.productId === id)?.quantity ?? 0;

    return {
      lines: cartLines,
      resolvedLines,
      count: totals.itemCount,
      totals,
      isOpen,
      isLoading: isCatalogLoading || isCartLoading,
      isCartLoading,
      isMutating,
      error: error ?? catalogError,
      isInCart: (id) => quantityOf(id) > 0,
      quantityOf,
      addItem,
      removeItem,
      setQuantity,
      increment,
      decrement,
      toggleItem,
      clearCart,
      refreshCart,
      clearError,
      openCart,
      closeCart,
    };
  }, [
    cartLines,
    resolvedLines,
    totals,
    isOpen,
    isCartLoading,
    isCatalogLoading,
    isMutating,
    error,
    catalogError,
    addItem,
    removeItem,
    setQuantity,
    increment,
    decrement,
    toggleItem,
    clearCart,
    refreshCart,
    clearError,
    openCart,
    closeCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
