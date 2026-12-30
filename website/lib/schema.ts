import { z } from "zod";
import { HOTEL_CATEGORIES, MEAL_PLANS, PICKUPS, STAY_MIXES, TRANSPORT, TRIP_TYPES, addDays, todayIST } from "./constants";
import { PLACES, ROUTE_POINTS } from "./places";

const keys = <T extends readonly (readonly [string, ...string[]])[]>(l: T) => l.map((x) => x[0]) as [T[number][0], ...T[number][0][]];
const count = (max: number) => z.number().int().min(0).max(max);
const text = (max: number) => z.string().trim().max(max);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date").refine((d) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), "Choose a real date");
const futureDate = isoDate.refine((d) => d >= todayIST(), "This date has passed").refine((d) => d <= addDays(todayIST(), 730), "Choose a date within two years");

export const contactSchema = z.object({
  name: text(80).min(2, "Enter your name"),
  whatsapp: z.string().trim().transform((s) => s.replace(/[\s()-]/g, "")).pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "Enter your number with the country code, like +91 98765 43210")),
  email: z.union([z.literal(""), z.email("Check your email address").max(120)]).default(""),
  city: text(80).default(""),
  consent: z.literal(true, "Tick the box so we can send your quotation"),
});

export const tripSchema = z.object({
  startDate: isoDate,
  nights: z.number().int().min(1, "The trip needs at least one night").max(21, "For trips over 21 nights, message us on WhatsApp"),
  pickup: z.enum(keys(PICKUPS)), pickupOther: text(120).default(""),
  drop: z.enum(keys(PICKUPS)), dropOther: text(120).default(""),
  adults: z.number().int().min(1).max(60),
  children: z.array(z.object({ age: z.number().int().min(2).max(17), bed: z.boolean() })).max(20),
  infants: count(10), couples: count(30), families: count(20),
  category: z.enum([...keys(HOTEL_CATEGORIES), "custom"]),
  hotelRequest: text(300).default(""),
  stayMix: z.enum(keys(STAY_MIXES)),
  rooms: z.number().int().min(1).max(40), extraBeds: count(20),
  sharing: text(200).default(""),
  mealPlan: z.enum(keys(MEAL_PLANS)),
  transport: z.enum(keys(TRANSPORT)),
  vehicles: z.array(z.object({ slug: text(40), qty: z.number().int().min(1).max(10) })).max(6),
  tripType: z.enum(keys(TRIP_TYPES)),
  destinations: z.array(z.enum(PLACES.map((p) => p.key) as [string, ...string[]])).max(13),
  activities: z.array(text(60)).max(30),
  requests: text(1000).default(""),
});
export type Trip = z.infer<typeof tripSchema>;

/** Rules that need more than one field. Returned with the form step they belong to. */
export function tripProblems(t: Trip): { step: number; message: string }[] {
  const out: { step: number; message: string }[] = [];
  if (t.pickup === "other" && !t.pickupOther) out.push({ step: 0, message: "Tell us where to pick you up." });
  if (t.drop === "other" && !t.dropOther) out.push({ step: 0, message: "Tell us where to drop you." });
  if (t.couples * 2 > t.adults) out.push({ step: 1, message: `${t.couples} couples need at least ${t.couples * 2} adults.` });
  if (t.rooms > t.adults) out.push({ step: 2, message: "Each room needs at least one adult." });
  const beds = t.adults + t.children.filter((c) => c.bed).length;
  if (beds > t.rooms * 3) out.push({ step: 2, message: `A room sleeps two, plus one extra bed. For ${beds} beds you need ${Math.ceil(beds / 3)} rooms.` });
  if (t.extraBeds > t.rooms) out.push({ step: 2, message: "Hotels allow one extra bed per room." });
  if (t.transport !== "none" && t.vehicles.length === 0) out.push({ step: 4, message: "Choose a vehicle." });
  return out;
}
export const enquirySchema = tripSchema.extend({ contact: contactSchema, startDate: futureDate });

export const cabTripSchema = z.object({
  date: isoDate,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time"),
  pickup: z.enum([...keys(ROUTE_POINTS), "other"]), pickupOther: text(120).default(""),
  drop: z.enum([...keys(ROUTE_POINTS), "other"]), dropOther: text(120).default(""),
  passengers: z.number().int().min(1).max(60), bags: count(80),
  vehicle: text(40).min(1, "Choose a vehicle"),
  type: z.enum(["one_way", "round_trip", "full_day", "multi_day"]),
  days: z.number().int().min(1).max(21).default(1),
  requests: text(500).default(""),
});
export type CabTrip = z.infer<typeof cabTripSchema>;
export const CAB_TYPES = [["one_way", "One-way transfer"], ["round_trip", "Round trip"], ["full_day", "Full-day sightseeing"], ["multi_day", "Several days"]] as const;
export function cabProblems(t: CabTrip): string[] {
  const transfer = t.type === "one_way" || t.type === "round_trip";
  const out: string[] = [];
  if (t.pickup === "other" && !t.pickupOther) out.push("Tell us the pickup place.");
  if (transfer && t.drop === "other" && !t.dropOther) out.push("Tell us the drop place.");
  if (transfer && t.pickup === t.drop && t.pickup !== "other") out.push("Pickup and drop are the same place.");
  if (t.type === "multi_day" && t.days < 2) out.push("Choose two days or more.");
  return out;
}
export const cabEnquirySchema = cabTripSchema.extend({ contact: contactSchema, date: futureDate });
