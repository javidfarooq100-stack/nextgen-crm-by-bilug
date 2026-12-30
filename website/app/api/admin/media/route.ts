import sharp from "sharp";
import { currentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
export async function POST(req: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "Log in again." }, { status: 401 });
  // Only our own page can send this content type here without a CORS preflight failing.
  if (req.headers.get("content-type") !== "image/jpeg") return Response.json({ error: "Send a photograph." }, { status: 415 });
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > 4_000_000) return Response.json({ error: "This photograph is too large." }, { status: 413 });
  let webp: Buffer;
  try { webp = await sharp(buf, { limitInputPixels: 2e7 }).resize(1800, 1800, { fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer(); } catch { return Response.json({ error: "This file is not a photograph we can read." }, { status: 400 }); }
  const name = (new URL(req.url).searchParams.get("name") ?? "").slice(0, 200);
  const [m] = await db()`insert into media (name, mime, bytes) values (${name}, 'image/webp', ${webp}) returning id`;
  return Response.json({ url: `/media/${m.id}` });
}
