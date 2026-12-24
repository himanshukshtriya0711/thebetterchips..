import type { Metadata } from "next";
import Footer from "@/components/Footer";
import CartView from "@/components/shop/CartView";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Cart: The Better Chips", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <SiteHeader home="/" />
      <CartView />
      <Footer home="/" />
    </>
  );
}
