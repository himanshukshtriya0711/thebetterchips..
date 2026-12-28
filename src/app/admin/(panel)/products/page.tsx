import { Suspense } from "react";
import Sections from "@/admin/Sections";

export default function ProductsPage() {
  return (
    <>
      <h1>Products</h1>
      <p>Prices, stock, photos and the text of each flavour.</p>
      <Suspense fallback={<p>Loading…</p>}><Sections tab="products" /></Suspense>
    </>
  );
}
