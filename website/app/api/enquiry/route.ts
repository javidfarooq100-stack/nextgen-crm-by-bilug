import { after } from "next/server";
import { allow, clientIp } from "@/lib/auth";
import { getCatalog } from "@/lib/data";
import { saveEnquiry } from "@/lib/enquiries";
import { notifyNewEnquiry } from "@/lib/notify";
import { cabEnquirySchema, cabProblems, enquirySchema, tripProblems } from "@/lib/schema";
import { z } from "zod";

const sourceSchema = z.record(z.string().max(30), z.string().max(200)).catch({});
// Only complete enquiries count. Mobile networks put many customers behind one address, so the limit is generous.
const tooMany = async () => !(await allow(`enquiry:${await clientIp()}`, 60, 60));
const BUSY = "Too many enquiries from this connection. Please message us on WhatsApp.";
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 20000) return fail("That is too long to send.", 413);
  let body: { kind?: string; data?: unknown; source?: unknown; website?: string };
  try { body = JSON.parse(raw); if (!body || typeof body !== "object") throw 0; } catch { return fail("The form did not arrive properly. Please try again."); }
  // People never see this field, so only bots fill it in.
  if (body.website) return fail("We could not accept this form. Please message us on WhatsApp.");
  const source = Object.fromEntries(Object.entries(sourceSchema.parse(body.source ?? {})).slice(0, 10));
  const { vehicles } = await getCatalog();
  let saved: { id: number; token: string };
  if (body.kind === "cab") {
    const p = cabEnquirySchema.safeParse(body.data);
    if (!p.success) return fail(p.error.issues[0].message);
    const { contact, ...trip } = p.data;
    const bad = cabProblems(trip)[0] ?? (vehicles.some((v) => v.slug === trip.vehicle) ? "" : "Choose a vehicle.");
    if (bad) return fail(bad);
    if (await tooMany()) return fail(BUSY, 429);
    saved = await saveEnquiry("cab", contact, trip, source);
  } else {
    const p = enquirySchema.safeParse(body.data);
    if (!p.success) return fail(p.error.issues[0].message);
    const { contact, ...trip } = p.data;
    if (trip.transport === "none") trip.vehicles = [];
    const bad = tripProblems(trip)[0]?.message ?? (trip.vehicles.every((v) => vehicles.some((x) => x.slug === v.slug)) ? "" : "Choose a vehicle from the list.");
    if (bad) return fail(bad);
    if (await tooMany()) return fail(BUSY, 429);
    saved = await saveEnquiry("tour", contact, trip, source);
  }
  after(() => notifyNewEnquiry(saved.id).catch((e) => console.error("notify failed", saved.id, e)));
  return Response.json({ url: `/quote/${saved.token}` });
}
