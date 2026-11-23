import type { CartLine, CartTotals } from "@/types/cart";
import type { Product } from "@/types/product";

export const MAX_QUANTITY = 10;

export interface ResolvedLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export function resolveLines(
  lines: CartLine[],
  products: Product[],
): ResolvedLine[] {
  const productsById = new Map(products.map((product) => [product.id, product]));
  return lines.flatMap((line) => {
    const product = productsById.get(line.productId);
    return product
      ? [{
          product,
          quantity: line.quantity,
          lineTotal: product.price * line.quantity,
        }]
      : [];
  });
}

export function summarize(lines: ResolvedLine[]): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  return {
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    total: subtotal,
  };
}

export function formatPrice(value: number): string {
  return `₦${(value / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
