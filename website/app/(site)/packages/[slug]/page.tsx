import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Scene } from "@/components/Scene";
import { WaIcon } from "@/components/site/bits";
import { DayList } from "@/components/site/QuoteView";
import { MEAL_PLANS, STAY_MIXES, addDays, categoryName, fmtDate, inr, nameOf, plural, todayIST } from "@/lib/constants";
import { lines, waLink, waNumber } from "@/lib/content";
import { getCatalog, packageTrip } from "@/lib/data";
import { quoteTour } from "@/lib/engine";

type P = { params: Promise<{ slug: string }> };
const find = async (params: P["params"]) => { const { slug } = await params; const cat = await getCatalog(); return { cat, p: cat.packages.find((x) => x.slug === slug) }; };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await find(params);
  return p ? { title: `${p.title}, ${p.nights} Nights ${p.nights + 1} Days`, description: p.summary, alternates: { canonical: `/packages/${p.slug}` } } : {};
}
export default async function PackagePage({ params }: P) {
  const { cat, p } = await find(params);
  if (!p) notFound();
  const c = cat.content;
  const trip = packageTrip(p, addDays(todayIST(), 30));
  const q = quoteTour(trip, cat);
  const best = q.options.find((o) => o.tier === "Recommended")!;
  const facts = [["Length", `${plural(p.nights, "night")}, ${p.nights + 1} days`], ["Hotels", categoryName(p.hotel_category)], ["Stays", nameOf(STAY_MIXES, p.stay_mix)], ["Meals", nameOf(MEAL_PLANS, p.meal_plan)], ["Vehicle", q.vehicles]];
  return (
    <>
      <Scene art={p.art} image={p.image} alt={p.title} className="h-56 w-full md:h-96" />
      <div className="wrap grid gap-10 py-10 md:grid-cols-[1.7fr_1fr]">
        <div>
          <h1 className="text-4xl md:text-5xl">{p.title}</h1>
          <p className="mt-3 text-xl leading-relaxed">{p.summary}</p>
          <dl className="mt-6 grid gap-x-6 gap-y-3 text-lg sm:grid-cols-2">{facts.map(([k, v]) => <div key={k} className="border-t border-mist pt-2"><dt className="hint">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          <h2 className="mt-10 mb-5 text-3xl">Day by day</h2>
          <DayList days={q.days} showDates={false} />
          <div className="mt-10 grid gap-8 text-lg sm:grid-cols-2">{[["Included", c.inclusions], ["Not included", c.exclusions]].map(([t, s]) => <div key={t}><h2 className="text-2xl md:text-2xl">{t}</h2><ul className="mt-3 list-disc space-y-1.5 pl-5">{lines(s).map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
        </div>
        <aside className="h-fit rounded-xl border-2 border-ink p-5 md:sticky md:top-20">
          {p.from_price && <div className="mb-4 border-b border-mist pb-4"><p className="text-lg">Starting from</p><p className="text-4xl font-bold">{inr(p.from_price)}</p><p className="text-lg">per person{p.from_note && `, ${p.from_note}`}. This is our lowest price; yours depends on dates, hotels and group size.</p></div>}
          {best.perPerson != null ? <><p className={`${p.from_price ? "text-2xl" : "text-4xl"} font-bold`}>{inr(best.perPerson)}</p><p className="text-lg">per person, for {trip.adults} adults sharing {plural(trip.rooms, "room")}, arriving {fmtDate(trip.startDate)}. Estimate; the price changes with dates and guests.</p></> : <><p className="font-display text-2xl font-semibold">Price for your dates</p><p className="mt-1 text-lg">Rates change with season and group size. Tell us yours to get a quotation.</p></>}
          <Link href={`/plan?package=${p.slug}`} className="btn-main mt-5 w-full">Check price for my dates</Link>
          <a href={waLink(waNumber(c), `Hello Bilu G Travels Kashmir, I am interested in "${p.title}" (${p.nights} nights).`)} className="btn-wa mt-3 w-full"><WaIcon /> Ask on WhatsApp</a>
        </aside>
      </div>
    </>
  );
}
