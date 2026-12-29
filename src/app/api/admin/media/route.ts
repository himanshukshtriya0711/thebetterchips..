import { randomBytes } from "node:crypto";
import { isAdmin } from "@/server/auth";
import { tooMany } from "@/server/limit";
import { query } from "@/server/db";

const LIMIT = 3_000_000;
const typeOf = (b: Buffer) =>
  b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" ? "image/webp"
    : b.subarray(0, 3).toString("hex") === "ffd8ff" ? "image/jpeg"
      : b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "image/png"
        : null;

/** Takes a picture that the admin form has already resized. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Log in again, then retry." }, { status: 401 });
  if (await tooMany("upload", 60, 10)) return Response.json({ error: "That’s a lot of pictures at once. Wait ten minutes, then go on." }, { status: 429 });
  if (Number(request.headers.get("content-length")) > LIMIT) return Response.json({ error: "That picture is too large." }, { status: 413 });
  const file = Buffer.from(await request.arrayBuffer());
  const type = typeOf(file);
  if (!type || file.length > LIMIT) return Response.json({ error: "Use a PNG, JPG or WebP picture." }, { status: 400 });
  // A new id for every upload: the address never changes meaning, so it can be cached for good
  const id = randomBytes(9).toString("hex");
  await query("insert into media (id, type, data) values ($1, $2, $3)", [id, type, file.toString("base64")]);
  return Response.json({ src: `/media/${id}` });
}
