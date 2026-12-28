"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { Section } from "@/content";
import { saveAction } from "./actions";
import styles from "./admin.module.css";
import { blank, clean, type Field, SECTIONS, type Shape } from "./fields";
import Picture from "./Picture";

type Errors = Record<string, string>;
type Group = Record<string, unknown>;
type Part<S = Shape> = { shape: S; value: unknown; path: string; errors: Errors; address: string; onChange: (value: unknown) => void };

const join = (path: string, key: string | number) => (path ? `${path}.${key}` : `${key}`);

/** How the page may look in Google's results. */
function Preview({ page, address }: { page: Group; address: string }) {
  const cut = (s: unknown, n: number) => (`${s}`.length > n ? `${`${s}`.slice(0, n).trimEnd()} …` : `${s}`);
  return (
    <div className={styles.google} aria-hidden="true">
      <span>{(address || "https://your-website").replace(/\/+$/, "")}{page.path === "/" ? "" : `${page.path ?? "/products"}`}</span>
      <b>{cut(page.title || "Made from the name", 60)}</b>
      <p>{cut(page.description || "Made from the kind and the pack line", 155)}</p>
    </div>
  );
}

function Control({ field, ...part }: { field: Field } & Omit<Part, "shape">) {
  const id = useId();
  const { shape, label, help } = field;
  const { value, path, errors, onChange } = part;
  if (shape.kind === "group" || shape.kind === "rows")
    return <fieldset className={styles.nested}><legend>{label}</legend>{help && <p className={styles.help}>{help}</p>}<Body {...part} shape={shape} /></fieldset>;

  const error = errors[path];
  const about = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const common = { id, "aria-describedby": about, "aria-invalid": !!error };
  const long = shape.kind === "text" || shape.kind === "area" ? `${value}`.length : 0;
  return (
    <div className={styles.field} data-kind={shape.kind}>
      <label htmlFor={id}>{label}</label>
      {shape.kind === "text" && <input {...common} value={value as string} onChange={(e) => onChange(e.target.value)} />}
      {shape.kind === "area" && <textarea {...common} rows={Math.min(8, Math.max(2, Math.ceil(long / 70)))} value={value as string} onChange={(e) => onChange(e.target.value)} />}
      {shape.kind === "lines" && <textarea {...common} rows={Math.max(3, (value as string[]).length)} value={(value as string[]).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} />}
      {shape.kind === "price" && (
        <span className={styles.rupees}>₹<input {...common} inputMode="numeric" value={value === null ? "" : `${value}`} onChange={(e) => { const t = e.target.value.replace(/\D/g, "").slice(0, 7); onChange(t ? Number(t) : null); }} /></span>
      )}
      {shape.kind === "number" && <input {...common} className={styles.short} inputMode="decimal" value={value === null ? "" : `${value}`} onChange={(e) => onChange(e.target.value)} />}
      {shape.kind === "select" && <select {...common} className={styles.short} value={value as string} onChange={(e) => onChange(e.target.value)}>{Object.entries(shape.options).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select>}
      {shape.kind === "switch" && <input {...common} type="checkbox" role="switch" checked={value === true} onChange={(e) => onChange(e.target.checked)} />}
      {shape.kind === "image" && <Picture {...common} use={shape.use} src={value as string} onChange={onChange} />}
      {(shape.kind === "text" || shape.kind === "area") && long > shape.max * 0.8 && <small className={styles.count} data-over={long > shape.max}>{long} of {shape.max}</small>}
      {help && <small id={`${id}-help`} className={styles.help}>{help}</small>}
      {error && <small id={`${id}-error`} className={styles.wrong}>{error}</small>}
    </div>
  );
}

/** Starts open when it is new, and opens by itself when something in it needs a change. Otherwise the person decides. */
function Row({ name, wrong, fresh, children }: { name: string; wrong: boolean; fresh: boolean; children: ReactNode }) {
  const root = useRef<HTMLDetailsElement>(null);
  const [startsOpen] = useState(fresh);
  useEffect(() => { if (wrong || startsOpen) root.current!.open = true; }, [wrong, startsOpen]);
  return (
    <details ref={root} className={styles.row}>
      <summary>{name}{wrong && <em>Needs a change</em>}</summary>
      <div>{children}</div>
    </details>
  );
}

function Body({ shape, value, path, errors, address, onChange }: Part<Extract<Shape, { kind: "group" | "rows" }>>) {
  if (shape.kind === "group") {
    const group = value as Group;
    return (
      <>
        {shape.preview && <Preview page={group} address={address} />}
        {shape.fields.map((f) => (
          <Control key={f.key} field={f} value={group[f.key]} path={join(path, f.key)} errors={errors} address={address} onChange={(v) => onChange({ ...group, [f.key]: v })} />
        ))}
      </>
    );
  }
  return <Rows shape={shape} value={value} path={path} errors={errors} address={address} onChange={onChange} />;
}

let made = 0;
function Rows({ shape, value, path, errors, address, onChange }: Part<Extract<Shape, { kind: "rows" }>>) {
  const rows = value as Group[];
  // Every row keeps its own id, so an open row stays the same row when others are added, moved or removed
  const [ids, setIds] = useState(() => rows.map(() => ++made));
  if (ids.length !== rows.length) setIds(rows.map((_, i) => ids[i] ?? ++made));
  const set = (nextIds: number[], next: Group[]) => { setIds(nextIds); onChange(next); };
  const add = () => { const row = blank(shape.item) as Group; if (shape.newest) set([++made, ...ids], [row, ...rows]); else set([...ids, ++made], [...rows, row]); };
  const empty = JSON.stringify(blank(shape.item));
  const wrongIn = (i: number) => Object.keys(errors).some((k) => k.startsWith(`${join(path, i)}.`));
  const swapped = <T,>(list: T[], i: number, j: number) => list.map((r, n) => (n === i ? list[j] : n === j ? list[i] : r));
  const swap = (i: number, j: number) => set(swapped(ids, i, j), swapped(rows, i, j));
  const adder = !shape.fixed && <button type="button" className={styles.add} onClick={add} disabled={!shape.newest && rows.length >= (shape.max ?? 30)}>Add a {shape.one}</button>;
  return (
    <>
      {shape.newest && adder}
      {rows.map((row, i) => (
        <Row key={ids[i] ?? `new-${i}`} name={`${row[shape.name] || row.link || "New"}`} wrong={wrongIn(i)} fresh={JSON.stringify(row) === empty}>
          <Body shape={shape.item} value={row} path={join(path, i)} errors={errors} address={address} onChange={(v) => onChange(rows.map((r, n) => (n === i ? v : r)))} />
          {!shape.fixed && (
            <p className={styles.rowTools}>
              <button type="button" disabled={i === 0} onClick={() => swap(i, i - 1)}>Move up</button>
              <button type="button" disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}>Move down</button>
              <button type="button" onClick={() => set(ids.filter((_, n) => n !== i), rows.filter((_, n) => n !== i))}>Remove</button>
            </p>
          )}
        </Row>
      ))}
      {!shape.newest && adder}
      {errors[path] && <small className={styles.wrong}>{errors[path]}</small>}
    </>
  );
}

/** The form for one section. Nothing is live until Save. */
export default function Editor({ section, saved, original, address }: { section: Section; saved: unknown; original: unknown; address: string }) {
  const { shape } = SECTIONS[section];
  const [value, setValue] = useState(saved);
  const [last, setLast] = useState(saved);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const changed = JSON.stringify(value) !== JSON.stringify(last);

  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);
  useEffect(() => { if (Object.keys(errors).length) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(); }, [errors]);

  const change = (next: unknown) => { setValue(next); setState("idle"); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const tidy = clean(shape, value, original);
    setErrors(tidy.errors);
    if (Object.keys(tidy.errors).length) return;
    setState("saving");
    try {
      const result = await saveAction(section, value);
      setErrors(result.errors);
      if (Object.keys(result.errors).length) return setState("failed");
      setValue(result.value);
      setLast(result.value);
      setState("saved");
    } catch {
      setState("failed");
    }
  };

  return (
    <form ref={form} onSubmit={submit} className={styles.editor} data-section={section} noValidate>
      <Body shape={shape as Extract<Shape, { kind: "group" | "rows" }>} value={value} path="" errors={errors} address={address} onChange={change} />
      <div className={styles.saveBar} data-changed={changed}>
        <button className={styles.save} disabled={!changed || state === "saving"}>{state === "saving" ? "Saving…" : "Save"}</button>
        {changed && state !== "saving" && <button type="button" onClick={() => { setValue(last); setErrors({}); setState("idle"); }}>Undo changes</button>}
        <p role="status">
          {Object.keys(errors).length ? "Fix the marked fields, then save." : state === "failed" ? "It didn’t save. Check your connection, then try again." : state === "saved" && !changed ? "Saved. It’s live on the site." : changed ? "Not saved yet" : ""}
        </p>
      </div>
    </form>
  );
}
