import { Suspense } from "react";
import Sections from "@/admin/Sections";
import Skeleton from "@/admin/Skeleton";

export default function ContentPage() {
  return (
    <>
      <h1>Site content</h1>
      <p>Open a section, change the words and save. The site updates right away.</p>
      <Suspense fallback={<Skeleton of="sections" />}><Sections tab="content" /></Suspense>
    </>
  );
}
