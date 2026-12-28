import { hasDb, query } from "@/server/db";

/** Pictures uploaded in the admin panel. */
export async function GET(_: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  const [file] = hasDb() ? await query<{ type: string; data: string }>("select type, data from media where id = $1", [id]) : [];
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(file.data, "base64"), {
    headers: { "content-type": file.type, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
  });
}
