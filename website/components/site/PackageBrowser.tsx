"use client";
import { useState } from "react";
import { HOTEL_CATEGORIES, PICKUPS, TRAVEL_SEASONS, inr } from "@/lib/constants";
import { PackageCard, type Priced } from "./bits";

/** The price on the card, so the filter agrees with what people see. */
const shownPrice = (p: Priced) => p.from_price ?? p.price.perPerson;
const BUDGETS = [10000, 15000, 20000, 30000, 50000];
const NIGHTS: [string, string, number, number][] = [["1-3", "Up to 3 nights", 1, 3], ["4-5", "4 or 5 nights", 4, 5], ["6-21", "6 nights or more", 6, 21]];
export function PackageBrowser({ packages }: { packages: Priced[] }) {
  const [f, set] = useState({ budget: "", nights: "", hotel: "", guests: "", season: "", start: "" });
  const pick = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => set({ ...f, [k]: e.target.value });
  const range = NIGHTS.find((n) => n[0] === f.nights);
  const shown = packages.filter((p) =>
    (!f.budget || (shownPrice(p) != null && shownPrice(p)! <= Number(f.budget))) && (!range || (p.nights >= range[2] && p.nights <= range[3])) && (!f.hotel || p.hotel_category === f.hotel) &&
    (!f.guests || (Number(f.guests) >= p.min_guests && Number(f.guests) <= p.max_guests)) && (!f.season || p.seasons.includes(f.season)) && (!f.start || p.start_from === f.start));
  const priced = packages.some((p) => shownPrice(p) != null);
  const starts = PICKUPS.filter(([k]) => packages.some((p) => p.start_from === k));
  const Sel = ({ k, label, any, opts }: { k: keyof typeof f; label: string; any: string; opts: readonly (readonly [string, string])[] }) => <label><span className="lbl">{label}</span><select className="field" value={f[k]} onChange={pick(k)}><option value="">{any}</option>{opts.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>;
  return (
    <>
      <details className="rounded-xl bg-snow p-4 md:hidden" open={false}><summary className="text-xl font-semibold">Filter packages</summary><div className="mt-4 grid gap-3">{controls()}</div></details>
      <div className="hidden gap-4 rounded-xl bg-snow p-5 md:grid md:grid-cols-3">{controls()}</div>
      <p className="mt-6 text-lg" role="status">{shown.length} of {packages.length} packages{Object.values(f).some(Boolean) && <> <button className="link ml-2" onClick={() => set({ budget: "", nights: "", hotel: "", guests: "", season: "", start: "" })}>Clear filters</button></>}</p>
      {shown.length ? <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => <PackageCard key={p.slug} p={p} />)}</div>
        : <div className="mt-4 rounded-xl bg-snow p-6 text-lg">No package matches all of these. Remove a filter, or <a className="link" href="/plan">build your own trip</a>.</div>}
    </>
  );
  function controls() {
    return <>
      {priced && Sel({ k: "budget", label: "Budget per person", any: "Any budget", opts: BUDGETS.map((b) => [String(b), `Up to ${inr(b)}`] as const) })}
      {Sel({ k: "nights", label: "Duration", any: "Any length", opts: NIGHTS.map((n) => [n[0], n[1]] as const) })}
      {Sel({ k: "hotel", label: "Hotel category", any: "Any hotel", opts: HOTEL_CATEGORIES })}
      <label><span className="lbl">Travellers</span><input className="field" type="number" inputMode="numeric" min={1} max={60} placeholder="Any number" value={f.guests} onChange={pick("guests")} /></label>
      {Sel({ k: "season", label: "Travel season", any: "Any season", opts: TRAVEL_SEASONS })}
      {Sel({ k: "start", label: "Starting from", any: "Anywhere", opts: starts })}
    </>;
  }
}
