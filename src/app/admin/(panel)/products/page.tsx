import { Suspense } from "react";
import Sections from "@/admin/Sections";
import Skeleton from "@/admin/Skeleton";

export default function ProductsPage() {
  return (
    <>
      <h1>Products</h1>
      <p>Prices, stock, photos and the text of each flavour.</p>
      <Suspense fallback={<Skeleton of="forms" />}><Sections tab="products" /></Suspense>
    </>
  );
}
