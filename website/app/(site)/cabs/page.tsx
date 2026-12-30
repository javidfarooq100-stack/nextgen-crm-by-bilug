import type { Metadata } from "next";
import { CabForm } from "@/components/site/CabForm";
import { addDays, todayIST } from "@/lib/constants";
import { getCatalog } from "@/lib/data";
import { quoteCab } from "@/lib/engine";
export const metadata: Metadata = { title: "Kashmir Cab Booking and Taxi Service", description: "Book a private cab in Kashmir: Srinagar airport transfers, Gulmarg, Pahalgam and Sonmarg day trips, and vehicles from sedan to Tempo Traveller.", alternates: { canonical: "/cabs" } };
export default async function Cabs() {
  const cat = await getCatalog();
  const day = (vehicle: string) => quoteCab({ date: addDays(todayIST(), 7), time: "10:00", pickup: "srinagar", pickupOther: "", drop: "srinagar", dropOther: "", passengers: 1, bags: 0, vehicle, type: "full_day", days: 1, requests: "" }, cat).total;
  return <div className="wrap py-8 md:py-12"><h1 className="text-4xl md:text-5xl">Book a private cab in Kashmir</h1><p className="mt-3 mb-8 max-w-2xl text-xl">Airport transfers, day trips and vehicles for your whole stay, with local drivers.</p><CabForm vehicles={cat.vehicles.map(({ slug, name, examples, seats, bags, image }) => ({ slug, name, examples, seats, bags, image, dayRate: day(slug) }))} /></div>;
}
