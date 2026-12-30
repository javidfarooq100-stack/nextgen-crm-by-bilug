"use client";
import { useEffect, useState } from "react";
import { addDays, inr, todayIST } from "@/lib/constants";
import { ROUTE_POINTS } from "@/lib/places";
import { CAB_TYPES, cabProblems, contactSchema, type CabTrip } from "@/lib/schema";
import { VehicleArt } from "../VehicleArt";
import { Choices, ContactFields, Stepper, emptyContact, openQuote, sendEnquiry } from "./PlanForm";
import { track } from "./Track";

type V = { slug: string; name: string; examples: string; seats: number; bags: number; image: string; dayRate: number | null };
export function CabForm({ vehicles }: { vehicles: V[] }) {
  const [t, setT] = useState<CabTrip>({ date: addDays(todayIST(), 7), time: "10:00", pickup: "srinagar-airport", pickupOther: "", drop: "gulmarg", dropOther: "", passengers: 2, bags: 2, vehicle: vehicles[0]?.slug ?? "", type: "one_way", days: 1, requests: "" });
  const [contact, setContact] = useState(emptyContact);
  const [est, setEst] = useState<{ total: number | null; vehicles?: string; ready: boolean } | null>(null);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [begun, setBegun] = useState(false); const [trap, setTrap] = useState("");
  const up = (p: Partial<CabTrip>) => { if (!begun) { setBegun(true); track("form_start"); } setT({ ...t, ...p }); };
  const transfer = t.type === "one_way" || t.type === "round_trip";
  useEffect(() => {
    const stop = new AbortController();
    const wait = setTimeout(() => fetch("/api/cab-estimate", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) }).then((r) => r.json()).then(setEst).catch(() => {}), 250);
    return () => { clearTimeout(wait); stop.abort(); };
  }, [t]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = contactSchema.safeParse(contact);
    const bad = (t.date < todayIST() ? "Choose a date from today on." : "") || cabProblems(t)[0] || (c.success ? "" : c.error.issues[0].message);
    setError(bad); if (bad) return;
    setBusy(true);
    const r = await sendEnquiry("cab", { data: { ...t, contact }, website: trap });
    if (r.url) openQuote(r.url); else { setError(r.error ?? "Something went wrong. Please try again."); setBusy(false); }
  };
  const Point = (k: "pickup" | "drop", label: string) => <div><label className="block"><span className="lbl">{label}</span><select className="field" value={t[k]} onChange={(e) => up({ [k]: e.target.value })}>{[...ROUTE_POINTS, ["other", "Other place"]].map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>{t[k] === "other" && <label className="mt-3 block"><span className="lbl">Address or place</span><input className="field" maxLength={120} value={t[`${k}Other`]} onChange={(e) => up({ [`${k}Other`]: e.target.value })} /></label>}</div>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[1.600fr_1fr]">
      <div className="space-y-7">
        <Choices legend="What do you need?" name="kind" opts={CAB_TYPES} value={t.type} set={(v) => up({ type: v as CabTrip["type"], days: v === "multi_day" ? Math.max(2, t.days) : 1 })} />
        <div className="grid gap-5 sm:grid-cols-2">
          <label><span className="lbl">Pickup date</span><input type="date" className="field" min={todayIST()} value={t.date} onChange={(e) => e.target.value && up({ date: e.target.value })} /></label>
          <label><span className="lbl">Pickup time</span><input type="time" className="field" value={t.time} onChange={(e) => e.target.value && up({ time: e.target.value })} /></label>
          {Point("pickup", "Pickup from")}{transfer && Point("drop", "Drop at")}
        </div>
        <div>{t.type === "multi_day" && <Stepper label="Days" min={2} max={21} value={t.days} set={(days) => up({ days })} />}<Stepper label="Passengers" min={1} max={60} value={t.passengers} set={(passengers) => up({ passengers })} /><Stepper label="Bags" max={80} value={t.bags} set={(bags) => up({ bags })} /></div>
        <fieldset><legend className="lbl text-lg">Vehicle</legend><div className="grid gap-3 sm:grid-cols-2">{vehicles.map((v) => { const n = Math.ceil(t.passengers / v.seats); return (
          <label key={v.slug} className="choice items-start !p-3"><input type="radio" name="vehicle" className="mt-1" checked={t.vehicle === v.slug} onChange={() => up({ vehicle: v.slug })} /><span className="grow"><VehicleArt slug={v.slug} image={v.image} name={v.name} className="mb-2 h-20 w-full" /><strong>{n > 1 && `${n} × `}{v.name}</strong><span className="hint block">{v.examples && `${v.examples}. `}{v.seats} seats, about {v.bags} bags</span>{v.dayRate != null && <span className="block font-semibold">Day hire from {inr(v.dayRate)}</span>}</span></label>); })}</div></fieldset>
        <label className="block"><span className="lbl">Stops or requests <span className="font-normal text-reed">(optional)</span></span><textarea className="field" rows={2} maxLength={500} placeholder="Flight number, child seat, places to stop" value={t.requests} onChange={(e) => up({ requests: e.target.value })} /></label>
        <h2 className="pt-2 text-3xl">Your details</h2><div className="space-y-5"><ContactFields c={contact} set={setContact} /></div>
        <label className="absolute -left-[999rem]" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
      </div>
      <aside className="sticky bottom-0 -mx-4 h-fit border-t-2 border-ink bg-white p-4 lg:top-20 lg:mx-0 lg:rounded-xl lg:border-2 lg:p-5" aria-live="polite">
        <div className="mb-3">{est?.total != null ? <><p className="text-3xl font-bold">{inr(est.total)}</p><p className="text-lg leading-snug">{est.vehicles}. Estimate with taxes.</p></> : est?.ready ? <><p className="font-display text-2xl font-semibold">Price on request</p><p className="text-lg leading-snug">Send your trip and we will message you the fare.</p></> : <p className="text-lg">Complete the trip to see the fare.</p>}</div>
        {error && <p className="err mb-3" role="alert">{error}</p>}
        <button className="btn-main w-full" disabled={busy}>{busy ? "Sending…" : "Request this cab"}</button>
      </aside>
    </form>
  );
}
