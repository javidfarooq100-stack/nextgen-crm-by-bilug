import "server-only";
import { createHash } from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { DEFAULT_CONTENT, placePhoto, type Content } from "./content";
import { quoteTour, type Catalog, type Pricing } from "./engine";
import { addDays, todayIST } from "./constants";
import type { Trip } from "./schema";

export type Package = { id: number; slug: string; title: string; summary: string; categories: string[]; nights: number; start_from: string; hotel_category: string; stay_mix: string; meal_plan: string; vehicle: string; destinations: string[]; seasons: string[]; min_guests: number; max_guests: number; art: string; image: string; from_price: number | null; from_note: string };
export type Testimonial = { id: number; name: string; place: string; trip: string; quote: string; rating: number | null };
export type Settings = { pricing: Pricing & { validDays: number }; content: Content };

export const TAG = "catalog";
const DEFAULT_PRICING = { marginPercent: null, cabMarginPercent: null, taxPercent: null, validDays: 7 };

/** Part of the cache key, so rates cached from one database can never show up on another. */
const DB_KEY = createHash("sha256").update(process.env.DATABASE_URL ?? "").digest("hex").slice(0, 16);

/** Everything an admin edits, in one cached read. Admin saves clear it at once. */
const load = unstable_cache(async () => {
  const q = db();
  const [seasons, stays, stayRates, vehicles, vehicleRates, routes, routeFares, activities, packages, testimonials, settings] = await Promise.all([
    q`select * from seasons`, q`select id,name,kind,category,location,room_type,priority,max_extra_beds,child_free_upto,adult_from from stays where active`, q`select * from stay_rates`,
    q`select * from vehicles where active order by sort, id`, q`select * from vehicle_rates`, q`select * from routes order by id`, q`select * from route_fares`,
    q`select * from activities where active order by sort, id`, q`select * from packages where active order by sort, id`,
    q`select id,name,place,trip,quote,rating from testimonials where published order by sort, id`, q`select * from settings`,
  ]);
  const get = (k: string) => settings.find((s) => s.key === k)?.value ?? {};
  const content: Content = { ...DEFAULT_CONTENT, ...get("content") };
  // An offbeat package keeps its drawing until it has its own photograph, so nobody is shown the wrong valley.
  const pictured = packages.map((p) => ({ ...p, image: p.image || (p.categories.includes("offbeat") ? "" : placePhoto(content, p.art)) }));
  return JSON.parse(JSON.stringify({
    seasons, stays, stayRates, vehicles, vehicleRates, routes, routeFares, activities, packages: pictured, testimonials,
    pricing: { ...DEFAULT_PRICING, ...get("pricing") }, content,
  })) as Catalog & Settings & { packages: Package[]; testimonials: Testimonial[] };
}, ["catalog-v3", DB_KEY], { tags: [TAG], revalidate: 300 });
export const getCatalog = cache(load);

/** A package as a trip for two adults in one room. */
export function packageTrip(p: Package, startDate = addDays(todayIST(), 30)): Trip {
  const adults = Math.max(2, p.min_guests);
  return {
    startDate, nights: p.nights, pickup: p.start_from as Trip["pickup"], pickupOther: "", drop: p.start_from as Trip["drop"], dropOther: "", adults, children: [], infants: 0, couples: 0, families: 0,
    category: p.hotel_category as Trip["category"], hotelRequest: "", stayMix: p.stay_mix as Trip["stayMix"], rooms: Math.ceil(adults / 2), extraBeds: 0, sharing: "",
    mealPlan: p.meal_plan as Trip["mealPlan"], transport: "full", vehicles: [{ slug: p.vehicle, qty: 1 }], tripType: p.categories.includes("stranger-trips") ? "stranger" : "family", destinations: p.destinations as Trip["destinations"], activities: [], requests: "",
  };
}
export function packagePrice(p: Package, c: Catalog) {
  const t = packageTrip(p);
  const o = quoteTour(t, c).options.find((x) => x.tier === "Recommended");
  return { perPerson: o?.perPerson ?? null, adults: t.adults, date: t.startDate };
}
