/** The scalloped seal printed on the pack. */
const d =
  Array.from({ length: 181 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    const r = 0.455 + 0.04 * Math.cos(a * 14);
    return `${i ? "L" : "M"}${(0.5 + Math.cos(a) * r).toFixed(4)} ${(0.5 + Math.sin(a) * r).toFixed(4)}`;
  }).join("") + "Z";

export default function Burst({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1 1" aria-hidden="true">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
