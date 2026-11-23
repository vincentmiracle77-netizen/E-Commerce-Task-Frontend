import type { CartLine } from "@/types/cart";
import {
  deleteWithToken,
  getForJson,
  postWithToken,
  putWithToken,
} from "./client";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findItems(value: unknown, depth = 0): unknown[] | undefined {
  if (Array.isArray(value)) return value;
  if (!isRecord(value) || depth > 4) return undefined;

  for (const key of ["items", "cartItems", "products", "data", "cart"]) {
    const items = findItems(value[key], depth + 1);
    if (items) return items;
  }
  return undefined;
}

export function parseCartLines(response: unknown): CartLine[] {
  const items = findItems(response);
  if (!items) {
    throw new Error("The cart response did not contain an items list.");
  }

  return items.map((item) => {
    if (!isRecord(item) || typeof item.quantity !== "number") {
      throw new Error("The cart response contained an invalid item.");
    }

    const product = isRecord(item.product) ? item.product : undefined;
    const productId =
      typeof item.productId === "string"
        ? item.productId
        : product && typeof product.id === "string"
          ? product.id
          : undefined;

    if (!productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error("The cart response contained an invalid item.");
    }

    return { productId, quantity: item.quantity };
  });
}

export async function getCart(token: string): Promise<CartLine[]> {
  return parseCartLines(await getForJson("/api/v1/cart/", token));
}

export function addCartItem(
  token: string,
  productId: string,
  quantity: number,
): Promise<void> {
  return postWithToken("/api/v1/cart/items", token, { productId, quantity });
}

export function updateCartItem(
  token: string,
  productId: string,
  quantity: number,
): Promise<void> {
  return putWithToken(
    `/api/v1/cart/items/${encodeURIComponent(productId)}`,
    token,
    { quantity },
  );
}

export function removeCartItem(token: string, productId: string): Promise<void> {
  return deleteWithToken(
    `/api/v1/cart/items/${encodeURIComponent(productId)}`,
    token,
  );
}

export function clearRemoteCart(token: string): Promise<void> {
  return deleteWithToken("/api/v1/cart/", token);
}
