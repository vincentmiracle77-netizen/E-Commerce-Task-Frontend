"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon, MailIcon } from "@/components/ui/Icons";
import { useCatalog } from "@/context/CatalogContext";

export default function SiteFooter() {
  const { categories, products } = useCatalog();
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const availableCategories = categories
    .filter((category) =>
      products.some((product) => product.categoryId === category.id),
    )
    .slice(0, 5);

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNewsletterMessage("Newsletter sign-up is not connected yet.");
  }

  return (
    <footer className="mt-auto pt-12">
      <section
        id="newsletter"
        aria-label="Newsletter"
        className="bg-lime-50 px-4 py-8 sm:py-10"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-5 lg:flex-row lg:items-center">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-brand-950"
          >
            <Image src="/logo.svg" alt="" width={38} height={38} />
            <span className="text-xl font-bold tracking-tight">Shopcart</span>
          </Link>
          <div className="hidden h-12 border-l border-brand-900/20 lg:block" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-brand-950">
              Subscribe to our newsletter
            </h2>
            <p className="text-sm text-slate-600">
              Get the latest deals, new arrivals and exclusive offers.
            </p>
          </div>
          <form
            onSubmit={handleNewsletterSubmit}
            className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl"
          >
            <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-gray-200 bg-white px-4">
              <MailIcon width={18} height={18} className="shrink-0 text-muted" />
              <span className="sr-only">Email address</span>
              <input
                type="email"
                required
                placeholder="Enter your email address"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              />
            </label>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
            >
              Subscribe
              <ArrowRightIcon width={16} height={16} />
            </button>
          </form>
        </div>
        {newsletterMessage && (
          <p role="status" className="mx-auto mt-3 max-w-6xl text-sm text-brand-800">
            {newsletterMessage}
          </p>
        )}
      </section>

      <div className="bg-brand-950 px-4 text-white">
        <div className="mx-auto grid max-w-6xl gap-9 py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1fr] lg:gap-8 lg:py-12">
          <section id="about" aria-labelledby="footer-brand">
            <Link href="/" className="inline-flex items-center gap-2">
              <Image src="/logo.svg" alt="" width={42} height={42} />
              <span id="footer-brand" className="text-2xl font-bold tracking-tight">
                Shopcart
              </span>
            </Link>
            <h2 className="mt-4 text-base font-semibold">Shop smarter. Live better.</h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/75">
              Your trusted e-commerce store for quality products at the best prices.
            </p>
          </section>

          <nav aria-label="Footer quick links">
            <h2 className="text-base font-bold">Quick Links</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li><Link className="hover:text-white" href="/">Home</Link></li>
              <li><Link className="hover:text-white" href="/#products">Shop</Link></li>
              <li><Link className="hover:text-white" href="/cart">Shopping Cart</Link></li>
              <li><Link className="hover:text-white" href="/#about">About Us</Link></li>
            </ul>
          </nav>

          <nav aria-label="Product categories">
            <h2 className="text-base font-bold">Categories</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              {availableCategories.length > 0 ? (
                availableCategories.map((category) => (
                  <li key={category.id}>
                    <Link className="hover:text-white" href="/#products">
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li><Link className="hover:text-white" href="/#products">Browse all products</Link></li>
              )}
            </ul>
          </nav>

          <section aria-labelledby="footer-support">
            <h2 id="footer-support" className="text-base font-bold">
              Customer Support
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Need help with an order? Review your cart or sign in to continue shopping.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link className="underline underline-offset-4 hover:text-white/80" href="/cart">
                View cart
              </Link>
              <Link className="underline underline-offset-4 hover:text-white/80" href="/login">
                Sign in
              </Link>
            </div>
          </section>
        </div>

        <div className="border-t border-white/20">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 py-5 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Shopcart. All rights reserved.</p>
            <p>Made with care in Nigeria</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
