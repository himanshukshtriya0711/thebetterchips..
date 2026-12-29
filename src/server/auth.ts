import "server-only";
import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { query } from "./db";
import { tooMany, visitor } from "./limit";

const LIVE = process.env.NODE_ENV === "production";
// With "__Host-" the browser itself insists on https, on this exact domain and on the whole site
const COOKIE = LIVE ? "__Host-tbc-admin" : "tbc-admin";
/** Scripts can't read it, other sites can't send it, and it only travels over https. */
const SAFE = { httpOnly: true, sameSite: "strict", secure: LIVE, path: "/", priority: "high" } as const;
const DAYS = 7;
const MIN_LENGTH = 10;

/** One owner login. A password that is missing or too short switches the panel off. */
const password = () => { const p = process.env.ADMIN_PASSWORD ?? ""; return p.length >= MIN_LENGTH ? p : null; };
export const canLogIn = () => password() !== null;

// The signing key comes from the password, so changing the password logs everyone out
let made: { from: string; key: Buffer } | undefined;
const keyFor = (from: string) => (made?.from === from ? made : (made = { from, key: scryptSync(from, "tbc-admin-session", 32) })).key;

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const sign = (until: string, secret: string) => createHmac("sha256", keyFor(secret)).update(until).digest("hex");

export async function isAdmin() {
  const [until, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  const secret = password();
  await io(); // the clock below belongs to this visit
  return Boolean(secret && until && signature && same(signature, sign(until, secret)) && Number(until) > Date.now());
}

/** Call this first in every admin page and action: a layout alone doesn't protect them. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** Returns what went wrong, or nothing. */
export async function logIn(typed: string): Promise<string | undefined> {
  const secret = password();
  if (!secret) return "The admin password isn’t set up yet.";
  // Counts before looking at the password, so a burst of tries at the same moment is stopped too
  if (await tooMany("login", 20, 15)) return "Too many wrong tries. Wait 15 minutes, then try again.";
  const ip = await visitor();
  // Per address, and in total for someone who switches addresses
  const [{ mine, all }] = await query<{ mine: number; all: number }>(
    "select (count(*) filter (where ip = $1))::int as mine, count(*)::int as all from logins where at > now() - interval '15 minutes'", [ip]);
  if (mine >= 8 || all >= 60) return "Too many wrong tries. Wait 15 minutes, then try again.";
  if (!same(typed, secret)) {
    await query("insert into logins (ip) values ($1)", [ip]);
    await query("delete from logins where at < now() - interval '1 day'");
    return "That password isn’t right.";
  }
  const until = `${Date.now() + DAYS * 864e5}`;
  (await cookies()).set(COOKIE, `${until}.${sign(until, secret)}`, { ...SAFE, maxAge: DAYS * 86400 });
}

export async function logOut() {
  // Browsers only clear a "__Host-" cookie when the same safety flags come along
  (await cookies()).set(COOKIE, "", { ...SAFE, maxAge: 0 });
}
