import { Suspense } from "react";
import Sections from "@/admin/Sections";

export default function ContentPage() {
  return (
    <>
      <h1>Site content</h1>
      <p>Open a section, change the words and save. The site updates right away.</p>
      <Suspense fallback={<p>Loading…</p>}><Sections tab="content" /></Suspense>
    </>
  );
}
