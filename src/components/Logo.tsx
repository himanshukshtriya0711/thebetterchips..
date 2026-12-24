import styles from "./logo.module.css";

/** Typeset from the pack until the client's logo file arrives. Sized by font-size. */
export default function Logo({ bang = "var(--yellow)" }: { bang?: string }) {
  return (
    <span className={styles.logo} role="img" aria-label="The Better Chips">
      <span aria-hidden="true">THE</span>
      <span aria-hidden="true">BETTER</span>
      <span aria-hidden="true">CH<b style={{ color: bang }}>!</b>PS</span>
    </span>
  );
}
