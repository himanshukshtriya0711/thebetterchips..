"use client";

import { useEffect } from "react";
import styles from "./lost.module.css";

/** Shown when a page breaks. A full reload is the surest way back, so the home link is a plain one. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className={styles.lost}>
      <h1>This page didn’t load</h1>
      <p>Something broke on our side. Your cart is safe on this device. Try again, or start from the home page.</p>
      <nav aria-label="Where to go next">
        <button type="button" onClick={() => retry()}>Try again</button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- see above */}
        <a href="/">Go to the home page</a>
      </nav>
    </main>
  );
}
