import { Suspense } from "react";
import Sections from "@/admin/Sections";
import Skeleton from "@/admin/Skeleton";

export default function SeoPage() {
  return (
    <>
      <h1>SEO</h1>
      <p>How the site looks on Google and when someone shares a link.</p>
      <Suspense fallback={<Skeleton of="forms" />}><Sections tab="seo" /></Suspense>
    </>
  );
}
