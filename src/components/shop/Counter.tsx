import styles from "./shop.module.css";

export default function Counter({ packs, name, full, onChange }: { packs: number; name: string; full: boolean; onChange: (n: number) => void }) {
  return (
    <div className={styles.counter} role="group" aria-label={`Packs of ${name}`}>
      <button type="button" aria-label="One pack less" disabled={packs === 0} onClick={() => onChange(packs - 1)}>−</button>
      <output key={packs}>{packs}</output>
      <button type="button" aria-label="One pack more" disabled={full} onClick={() => onChange(packs + 1)}>+</button>
    </div>
  );
}
