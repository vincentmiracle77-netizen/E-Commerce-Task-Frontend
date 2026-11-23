import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Checkout | Shopcart",
  description: "Review your cart and place your Shopcart order.",
};

export default function CheckoutPage() {
  return (
    <>
      <Navbar />
      <CheckoutView />
    </>
  );
}
