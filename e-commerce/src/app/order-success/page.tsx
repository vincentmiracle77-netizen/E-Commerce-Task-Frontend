import type { Metadata } from "next";
import OrderSuccessView from "@/components/checkout/OrderSuccessView";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Order Confirmation | Shopcart",
  description: "Your Shopcart order confirmation.",
};

interface OrderSuccessPageProps {
  searchParams: Promise<{
    items?: string | string[];
    total?: string | string[];
    placedAt?: string | string[];
  }>;
}

function firstValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function OrderSuccessPage({
  searchParams,
}: OrderSuccessPageProps) {
  const params = await searchParams;
  const itemCount = Number(firstValue(params.items));
  const total = Number(firstValue(params.total));
  const placedAt = firstValue(params.placedAt) ?? "";
  const isConfirmed =
    Number.isSafeInteger(itemCount) &&
    itemCount > 0 &&
    Number.isFinite(total) &&
    total >= 0 &&
    Number.isFinite(Date.parse(placedAt));

  return (
    <>
      <Navbar />
      <OrderSuccessView
        itemCount={isConfirmed ? itemCount : 0}
        total={isConfirmed ? total : 0}
        placedAt={placedAt}
        isConfirmed={isConfirmed}
      />
    </>
  );
}
