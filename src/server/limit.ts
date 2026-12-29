import "server-only";
import { headers } from "next/headers";
import { hasDb, query } from "./db";

/** The visitor's address. On Vercel these headers are set by Vercel itself, so they can't be faked. */
export async function visitor() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

// Counted here first, so a flood from one address doesn't reach the database
const here = new Map<string, { count: number; until: number }>();
function countHere(key: string, minutes: number) {
  const now = Date.now();
  if (here.size > 5000) for (const [k, v] of here) if (v.until < now) here.delete(k);
  let at = here.get(key);
  if (!at || at.until < now) here.set(key, (at = { count: 0, until: now + minutes * 60000 }));
  return ++at.count;
}

/**
 * True when this visitor has done `what` more than `max` times in `minutes`.
 * The database holds the shared count, because the site runs on several servers at once. Without it, each server counts for itself.
 */
export async function tooMany(what: string, max: number, minutes: number) {
  const key = `${what}:${await visitor()}`;
  if (countHere(key, minutes) > max) return true;
  if (!hasDb()) return false;
  try {
    const [{ count }] = await query<{ count: number }>(
      `insert into limits (key, count, until) values ($1, 1, now() + $2::int * interval '1 minute')
       on conflict (key) do update set
         count = case when limits.until < now() then 1 else limits.count + 1 end,
         until = case when limits.until < now() then excluded.until else limits.until end
       returning count`, [key, minutes]);
    if (count === 1) await query("delete from limits where until < now() - interval '1 day'");
    return count > max;
  } catch (error) {
    // Better to sell without a limit than not to sell
    console.error("Could not count the visit.", error);
    return false;
  }
}

export const slowDown = (minutes: number) => Response.json({ error: "busy" }, { status: 429, headers: { "retry-after": `${minutes * 60}` } });

/** Reads a small JSON body. Null when it is too large or isn't JSON. */
export async function smallJson(request: Request, limit = 20_000) {
  if (Number(request.headers.get("content-length")) > limit) return null;
  const text = await request.text();
  if (text.length > limit) return null;
  try { return JSON.parse(text); } catch { return null; }
}
