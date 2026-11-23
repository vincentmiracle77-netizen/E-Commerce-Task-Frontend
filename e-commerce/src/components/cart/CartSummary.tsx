"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/cart";

export default function CartSummary({
  variant = "compact",
}: {
  variant?: "compact" | "wide";
}) {
  const { token } = useAuth();
  const { totals, error } = useCart();
  const isWide = variant === "wide";
  const checkoutHref = token ? "/checkout" : "/login?next=%2Fcheckout";

  return (
    <section
      aria-label="Order summary"
      className={`rounded-lg border border-gray-100 bg-white ${
        isWide ? "p-5 sm:p-6" : "p-4"
      }`}
    >
      <h2 className={`font-bold tracking-tight ${isWide ? "text-base" : "text-sm"}`}>
        Order Summary
      </h2>
      <p className="mt-1 text-[10px] text-muted">
        {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"} in your cart
      </p>

      <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-[11px]">
        <div className="flex justify-between text-muted">
          <span>Subtotal</span>
          <span className="font-medium text-foreground">
            {formatPrice(totals.subtotal)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between border-t border-gray-100 pt-4">
        <span className={`font-bold ${isWide ? "text-sm" : "text-[13px]"}`}>
          Items total
        </span>
        <span className={`font-bold ${isWide ? "text-lg" : "text-base"}`}>
          {formatPrice(totals.total)}
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs text-red-600">
          {error}
        </p>
      )}

      <Link
        href={checkoutHref}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-900 text-sm font-semibold text-white transition-colors hover:bg-brand-800 sm:h-10"
      >
        Proceed to checkout
        <ArrowRightIcon width={15} height={15} />
      </Link>

      <Link
        href="/#products"
        className="mt-2 flex h-9 w-full items-center justify-center rounded-full text-[11px] font-medium text-brand-800 transition-colors hover:bg-surface"
      >
        Continue shopping
      </Link>
    </section>
  );
}
