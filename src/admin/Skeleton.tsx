import styles from "./admin.module.css";

/** Grey shapes in the places where the real things will be, so the page doesn't jump when they arrive. */
export default function Skeleton({ of }: { of: "orders" | "sections" | "forms" | "login" }) {
  const bars = (count: number, height: number, width = "100%") => Array.from({ length: count }, (_, i) => <i key={i} style={{ height, width }} />);
  return (
    <div className={styles.skeleton} data-of={of} role="status" aria-label="Loading">
      {of === "orders" && <><div>{bars(4, 84)}</div>{bars(1, 52)}{bars(6, 58)}</>}
      {of === "sections" && bars(14, 52)}
      {of === "forms" && [0, 1].map((n) => <section key={n}>{bars(1, 32, "40%")}{bars(4, 46)}{bars(1, 42, "90px")}</section>)}
      {of === "login" && <>{bars(1, 24, "90px")}{bars(1, 46)}{bars(1, 42, "100px")}</>}
    </div>
  );
}
