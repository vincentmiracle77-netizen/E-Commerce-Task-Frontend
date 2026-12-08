"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  PhoneIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
} from "@/components/ui/Icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import {
  createOrder,
  type OrderPaymentMethod,
} from "@/lib/api/orders";
import { getApiRequestError } from "@/lib/api/client";
import { formatPrice } from "@/lib/cart";

const paymentMethods = [
  { id: "CARD", title: "Card payment", detail: "Pay by debit or credit card", mark: "CARD" },
  { id: "BANK_TRANSFER", title: "Bank transfer", detail: "Transfer to a bank account", mark: "BANK" },
  { id: "CASH_ON_DELIVERY", title: "Cash on delivery", detail: "Pay when your order arrives", mark: "COD" },
] as const;

type PaymentMethod = OrderPaymentMethod;

function CheckoutField({
  label,
  placeholder,
  type = "text",
  icon,
  className = "",
  defaultValue,
  name,
}: {
  label: string;
  placeholder: string;
  type?: string;
  icon?: ReactNode;
  className?: string;
  defaultValue?: string;
  name: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold text-slate-800">
        {label}
      </span>
      <span className="flex h-11 items-center gap-2.5 rounded-lg border border-gray-200 bg-white px-3.5 focus-within:border-brand-800">
        {icon}
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          defaultValue={defaultValue}
          required
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
      </span>
    </label>
  );
}

export default function CheckoutView() {
  const router = useRouter();
  const { token, user } = useAuth();
  const {
    resolvedLines,
    totals,
    isCartLoading,
    isMutating,
    error: cartError,
    clearCart,
    clearError,
  } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CARD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      router.push("/login?next=%2Fcheckout");
      return;
    }

    const formData = new FormData(event.currentTarget);
    setOrderError(null);
    clearError();
    setIsSubmitting(true);
    try {
      await createOrder(token, {
        fullName: String(formData.get("fullName") ?? "").trim(),
        phone: String(formData.get("phone") ?? "").trim(),
        address: String(formData.get("address") ?? "").trim(),
        state: String(formData.get("state") ?? "").trim(),
        lga: String(formData.get("lga") ?? "").trim(),
        paymentMethod,
      });
      const completedAt = new Date().toISOString();
      const query = new URLSearchParams({
        items: String(totals.itemCount),
        total: String(Math.round(totals.total)),
        placedAt: completedAt,
      });
      await clearCart();
      router.push(`/order-success?${query.toString()}`);
    } catch (cause) {
      setOrderError(getApiRequestError(cause, "Unable to place your order."));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isCartLoading) {
    return (
      <main className="mx-auto min-h-[55vh] w-full max-w-6xl px-4 py-16">
        <p role="status" className="text-sm text-muted">Loading checkout...</p>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="mx-auto min-h-[55vh] w-full max-w-6xl px-4 py-12">
        <section className="mx-auto max-w-xl rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-50 text-brand-800">
            <UserIcon width={24} height={24} />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-brand-950">Sign in to checkout</h1>
          <p className="mt-2 text-sm text-muted">
            Your cart is linked to your account. Sign in to continue to checkout.
          </p>
          <Link
            href="/login?next=%2Fcheckout"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-brand-950 px-7 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Sign in
          </Link>
        </section>
      </main>
    );
  }

  if (resolvedLines.length === 0) {
    return (
      <main className="mx-auto min-h-[55vh] w-full max-w-6xl px-4 py-12">
        <section className="mx-auto max-w-xl rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-50 text-brand-800">
            <BagIcon width={24} height={24} />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-brand-950">Your cart is empty</h1>
          <p className="mt-2 text-sm text-muted">
            Add some products before continuing to checkout.
          </p>
          {cartError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {cartError}
            </p>
          )}
          <Link
            href="/#products"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-brand-950 px-7 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Browse products
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-gradient-to-b from-lime-50/70 via-white to-white">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-5 sm:pt-8">
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-lime-50 via-white to-green-50 px-5 py-7 sm:px-10 sm:py-9">
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
              Almost yours
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review your cart and place your order.
            </p>
          </div>
          <span className="absolute -right-4 -top-8 hidden h-36 w-36 items-center justify-center rounded-full bg-white/70 text-brand-700 sm:flex">
            <BagIcon width={70} height={70} />
            <span className="absolute right-8 top-12 flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-white">
              <CheckIcon width={20} height={20} />
            </span>
          </span>
        </header>

        <ol
          aria-label="Checkout progress"
          className="mx-auto my-6 grid max-w-2xl grid-cols-3 text-center"
        >
          {["Shipping info", "Payment method", "Review & place order"].map(
            (label, index) => (
              <li key={label} className="relative px-1">
                {index < 2 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-4 h-px w-full bg-gray-200"
                  />
                )}
                <span
                  className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    index === 0
                      ? "bg-brand-700 text-white"
                      : "border border-gray-300 bg-white text-slate-600"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`relative mt-1.5 block text-[10px] sm:text-xs ${
                    index === 0 ? "font-semibold text-brand-800" : "text-muted"
                  }`}
                >
                  {label}
                </span>
              </li>
            ),
          )}
        </ol>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
          <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
            <section
              aria-labelledby="shipping-heading"
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  1
                </span>
                <div>
                  <h2 id="shipping-heading" className="text-base font-bold text-brand-950">
                    Shipping information
                  </h2>
                  <p className="text-xs text-muted">Where should we deliver your order?</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <CheckoutField name="fullName" label="Full name" placeholder="Enter your full name" defaultValue={user?.name} icon={<UserIcon width={16} height={16} className="text-muted" />} />
                <CheckoutField name="phone" label="Phone number" placeholder="Enter your phone number" type="tel" icon={<PhoneIcon width={16} height={16} className="text-muted" />} />
                <CheckoutField name="address" label="Delivery address" placeholder="House number, street, city" className="sm:col-span-2" />
                <CheckoutField name="state" label="State" placeholder="Enter your state" />
                <CheckoutField name="lga" label="LGA" placeholder="Enter your LGA" />
              </div>
            </section>

            <section
              aria-labelledby="payment-heading"
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
                  2
                </span>
                <div>
                  <h2 id="payment-heading" className="text-base font-bold text-brand-950">
                    Payment method
                  </h2>
                  <p className="text-xs text-muted">Select how you would like to pay</p>
                </div>
              </div>
              <fieldset>
                <legend className="sr-only">Payment method</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex min-h-20 cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                        paymentMethod === method.id
                          ? "border-brand-700 bg-lime-50/70"
                          : "border-gray-200 hover:border-brand-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        className="mt-1 accent-brand-700"
                      />
                      <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-white px-1 text-[9px] font-bold text-brand-800 shadow-sm">
                        {method.mark}
                      </span>
                      <span>
                        <span className="block text-xs font-semibold text-slate-900">
                          {method.title}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-muted">
                          {method.detail}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>
          </form>

          <aside
            aria-labelledby="summary-heading"
            className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 lg:sticky lg:top-20"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="summary-heading" className="text-base font-bold text-slate-900">
                Order summary
              </h2>
              <Link
                href="/cart"
                className="text-xs font-medium text-brand-800 underline underline-offset-2"
              >
                Edit cart
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-gray-100">
              {resolvedLines.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="flex items-center gap-3 py-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                    <Image
                      src={product.imageUrl}
                      alt=""
                      fill
                      sizes="56px"
                      unoptimized
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-900">
                      {product.name}
                    </span>
                    <span className="mt-1 block text-[10px] text-muted">
                      {formatPrice(product.price)} × {quantity}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-bold text-slate-900">
                    {formatPrice(lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-2 space-y-2 border-t border-gray-100 pt-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span>Address submitted with order</span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3 text-sm font-bold text-brand-950">
                <span>Items total</span>
                <span>{formatPrice(totals.total)}</span>
              </div>
            </div>

            {cartError && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {cartError}
              </p>
            )}
            {orderError && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {orderError}
              </p>
            )}

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting || isMutating}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Placing order..." : "Place order"}
              <ArrowRightIcon width={16} height={16} />
            </button>
            <Link
              href="/cart"
              className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-600 hover:text-brand-800"
            >
              <ArrowLeftIcon width={14} height={14} />
              Back to cart
            </Link>
            <p className="mt-4 flex items-center justify-center gap-1.5 border-t border-gray-100 pt-4 text-center text-[10px] leading-relaxed text-muted">
              <TruckIcon width={15} height={15} />
              Order and delivery details are managed by the store.
            </p>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10px] leading-relaxed text-muted">
              <ShieldIcon width={15} height={15} />
              Payment method is submitted with your order. No payment details are collected here.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
