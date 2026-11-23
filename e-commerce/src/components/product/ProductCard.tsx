"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/cart";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { token } = useAuth();
  const { isInCart, addItem, openCart, isLoading, isMutating } = useCart();
  const inCart = isInCart(product.id);

  const handleAddToCart = async () => {
    if (!token) {
      router.push("/login?next=%2F");
      return;
    }
    if (!inCart && product.stock > 0) await addItem(product.id);
    openCart();
  };

  return (
    <article className="flex flex-col">
      <div className="relative aspect-[4/3.6] overflow-hidden rounded-lg bg-surface">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 100vw"
          unoptimized
          className="object-cover"
        />
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-semibold leading-snug">{product.name}</h3>
        <span className="shrink-0 text-[13px] font-bold">{formatPrice(product.price)}</span>
      </div>
      <p className="mt-0.5 text-[10px] leading-snug text-muted">{product.description}</p>
      <div className="mt-1.5 flex justify-between text-[10px] text-muted">
        <span>{product.categoryName}</span>
        <span>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</span>
      </div>

      <Button
        size="sm"
        variant={inCart ? "solid" : "outline"}
        className="mt-3 w-full"
        disabled={isLoading || isMutating || product.stock === 0}
        aria-label={
          inCart ? `View ${product.name} in cart` : `Add ${product.name} to cart`
        }
        onClick={handleAddToCart}
      >
        {product.stock === 0
          ? "Out of Stock"
          : inCart
            ? "View in Cart"
            : token
              ? "Add to Cart"
              : "Sign in to add"}
      </Button>
    </article>
  );
}
