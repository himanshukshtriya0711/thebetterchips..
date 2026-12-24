import type { Metadata } from "next";
import Footer from "@/components/Footer";
import CheckoutView from "@/components/shop/CheckoutView";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Checkout: The Better Chips", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <SiteHeader home="/" />
      <CheckoutView />
      <Footer home="/" />
    </>
  );
}
