"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  BagIcon,
  CalendarIcon,
  CheckIcon,
  ShieldIcon,
  TruckIcon,
} from "@/components/ui/Icons";
import { formatPrice } from "@/lib/cart";

interface OrderSuccessViewProps {
  itemCount: number;
  total: number;
  placedAt: string;
  isConfirmed: boolean;
}

export default function OrderSuccessView({
  itemCount,
  total,
  placedAt,
  isConfirmed,
}: OrderSuccessViewProps) {
  const formattedDate = isConfirmed
    ? new Intl.DateTimeFormat("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
      }).format(new Date(placedAt))
    : null;

  return (
    <main className="flex-1 bg-gradient-to-br from-lime-50 via-white to-green-50 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <section className="rounded-3xl border border-white bg-white/95 p-5 shadow-xl shadow-green-950/5 sm:p-10">
          <div className="mx-auto flex h-32 w-40 items-center justify-center rounded-full bg-lime-50 text-brand-700">
            <span className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-green-500 to-brand-950 text-white shadow-lg">
              <BagIcon width={56} height={56} />
              <span className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-green-500">
                <CheckIcon width={22} height={22} />
              </span>
            </span>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
              Shopcart order
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
              {isConfirmed ? "Order placed successfully!" : "Order confirmation"}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {isConfirmed
                ? "Thank you for shopping with Shopcart. The store has received your order."
                : "There are no recent order details to display. Place an order from your cart to see its confirmation here."}
            </p>
          </div>

          {isConfirmed ? (
            <>
              <div className="mt-8 grid gap-3 rounded-2xl bg-lime-50 p-4 sm:grid-cols-3 sm:p-5">
                <div className="flex items-center gap-3 sm:border-r sm:border-brand-900/20 sm:pr-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white">
                    <CalendarIcon width={21} height={21} />
                  </span>
                  <span>
                    <span className="block text-[11px] text-slate-600">Order date</span>
                    <span className="mt-1 block text-sm font-bold text-brand-950">
                      {formattedDate}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-3 sm:border-r sm:border-brand-900/20 sm:px-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white">
                    <BagIcon width={21} height={21} />
                  </span>
                  <span>
                    <span className="block text-[11px] text-slate-600">Items</span>
                    <span className="mt-1 block text-sm font-bold text-brand-950">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-3 sm:pl-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white">
                    <TruckIcon width={21} height={21} />
                  </span>
                  <span>
                    <span className="block text-[11px] text-slate-600">Items total</span>
                    <span className="mt-1 block text-sm font-bold text-brand-950">
                      {formatPrice(total)}
                    </span>
                  </span>
                </div>
              </div>

              <div
                role="note"
                className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 sm:text-sm"
              >
                <ShieldIcon width={20} height={20} className="mt-0.5 shrink-0" />
                <p>
                  This confirms that the store accepted the cart order. Payment,
                  shipping details, delivery estimates and order references are
                  not provided by the current API.
                </p>
              </div>
            </>
          ) : (
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/cart"
                className="inline-flex h-11 items-center justify-center rounded-full bg-brand-950 px-6 text-sm font-semibold text-white hover:bg-brand-800"
              >
                Go to cart
              </Link>
            </div>
          )}

          {isConfirmed && (
            <>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-950 px-7 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
                >
                  Back to home
                </Link>
                <Link
                  href="/#products"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-brand-800 px-7 text-sm font-semibold text-brand-800 transition-colors hover:bg-lime-50"
                >
                  Continue shopping
                  <ArrowRightIcon width={15} height={15} />
                </Link>
              </div>

              <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl bg-lime-50 px-5 py-4 sm:flex-row">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-800">
                    <ShieldIcon width={22} height={22} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-950">Need help?</span>
                    <span className="block text-xs text-slate-600">
                      Visit your cart to review your order items.
                    </span>
                  </span>
                </div>
                <Link
                  href="/cart"
                  className="inline-flex h-9 items-center justify-center rounded-full border border-brand-800 px-4 text-xs font-semibold text-brand-800 hover:bg-white"
                >
                  View cart
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
