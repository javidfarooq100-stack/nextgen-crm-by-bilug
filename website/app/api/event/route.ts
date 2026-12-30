import { z } from "zod";
import { db } from "@/lib/db";
const schema = z.object({ name: z.enum(["page_view", "whatsapp_click", "form_start", "enquiry"]), path: z.string().max(200), campaign: z.string().max(100), visitor: z.string().max(40) });
export async function POST(req: Request) {
  const raw = await req.text();
  const p = raw.length < 1000 ? schema.safeParse((() => { try { return JSON.parse(raw); } catch { return null; } })()) : null;
  if (p?.success && !/bot|crawl|spider|headlesschrome-lighthouse/i.test(req.headers.get("user-agent") ?? "")) await db()`insert into events ${db()(p.data)}`;
  return new Response(null, { status: 204 });
}
