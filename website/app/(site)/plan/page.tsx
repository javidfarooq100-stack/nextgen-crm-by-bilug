import type { Metadata } from "next";
import { PlanForm } from "@/components/site/PlanForm";
import { TRIP_TYPES, addDays, todayIST } from "@/lib/constants";
import { getCatalog, packageTrip } from "@/lib/data";
import { enquiryByToken } from "@/lib/enquiries";
import { place } from "@/lib/places";
import type { Trip } from "@/lib/schema";

export const metadata: Metadata = { title: "Plan Your Kashmir Trip and Get a Price", description: "Choose dates, guests, hotels, meals and vehicle. Get a day-by-day Kashmir quotation straight away.", alternates: { canonical: "/plan" } };
export default async function Plan({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const num = (k: string, lo: number, hi: number, or: number) => { const n = Number(s(k)); return Number.isInteger(n) && n >= lo && n <= hi ? n : or; };
  const cat = await getCatalog();
  const today = todayIST();
  const start = /^\d{4}-\d{2}-\d{2}$/.test(s("start")) && s("start") >= today && !Number.isNaN(Date.parse(s("start"))) ? s("start") : addDays(today, 30);
  const pkg = cat.packages.find((p) => p.slug === s("package"));
  const adults = num("adults", 1, 60, 2);
  const car = cat.vehicles.find((v) => v.seats >= adults) ?? cat.vehicles.at(-1);
  let t: Trip = {
    startDate: start, nights: num("nights", 1, 21, 5), pickup: "srinagar-airport", pickupOther: "", drop: "srinagar-airport", dropOther: "", adults, children: [], infants: 0, couples: 0, families: 0,
    category: "3-deluxe", hotelRequest: "", stayMix: "hotel_houseboat", rooms: Math.ceil(adults / 2), extraBeds: 0, sharing: "", mealPlan: "MAP", transport: "full", vehicles: car ? [{ slug: car.slug, qty: Math.ceil(adults / car.seats) }] : [],
    tripType: TRIP_TYPES.some((x) => x[0] === s("type")) ? (s("type") as Trip["tripType"]) : "family", destinations: s("places").split(",").filter((k) => place(k)) as Trip["destinations"], activities: [], requests: "",
  };
  if (pkg) { const p = packageTrip(pkg, start); t = { ...p, tripType: p.tripType === "stranger" ? "stranger" : (pkg.categories.find((c) => TRIP_TYPES.some((x) => x[0] === c)) ?? "family") as Trip["tripType"], vehicles: cat.vehicles.some((v) => v.slug === pkg.vehicle) ? p.vehicles : t.vehicles }; }
  if (s("edit")) { const old = await enquiryByToken(s("edit")); if (old?.enquiry.kind === "tour") { t = old.enquiry.input as Trip; if (t.startDate < today) t = { ...t, startDate: start }; } }
  return (
    <div className="wrap py-8 md:py-12">
      <div className="mx-auto mb-8 max-w-2xl"><h1 className="text-4xl md:text-5xl">{pkg ? pkg.title : "Plan your Kashmir trip"}</h1><p className="mt-2 text-xl">{pkg ? "Change anything you like, then see the price." : "Seven short steps, then your quotation."}</p></div>
      <PlanForm initial={t} vehicles={cat.vehicles.map(({ slug, name, examples, seats }) => ({ slug, name, examples, seats }))} activities={cat.activities.map(({ slug, name, details }) => ({ slug, name, details }))} />
    </div>
  );
}
