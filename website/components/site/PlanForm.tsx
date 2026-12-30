"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { HOTEL_CATEGORIES, MEAL_PLANS, PICKUPS, STAY_MIXES, TRANSPORT, TRIP_TYPES, addDays, fmtDate, plural, todayIST } from "@/lib/constants";
import { PLACES } from "@/lib/places";
import { contactSchema, tripProblems, type Trip } from "@/lib/schema";
import { source, track } from "./Track";

export type Contact = { name: string; whatsapp: string; email: string; city: string; consent: boolean };
type V = { slug: string; name: string; examples: string; seats: number };
type A = { slug: string; name: string; details: string };
const STEPS = ["Travel dates", "Guests", "Stay", "Meals", "Transport", "Preferences", "Your details"];

export function Stepper({ label, hint, value, set, min = 0, max }: { label: string; hint?: string; value: number; set: (n: number) => void; min?: number; max: number }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-mist py-3">
      <span className="text-lg leading-snug font-semibold">{label}{hint && <span className="hint block font-normal">{hint}</span>}</span>
      <span className="flex items-center gap-1" role="group" aria-label={label}>
        <button type="button" className="grid size-12 place-items-center rounded-lg bg-mist text-2xl font-bold disabled:opacity-40" disabled={value <= min} onClick={() => set(value - 1)} aria-label={`Fewer: ${label}`}>−</button>
        <output className="w-10 text-center text-xl font-bold">{value}</output>
        <button type="button" className="grid size-12 place-items-center rounded-lg bg-mist text-2xl font-bold disabled:opacity-40" disabled={value >= max} onClick={() => set(value + 1)} aria-label={`More: ${label}`}>+</button>
      </span>
    </div>
  );
}
export function Choices({ legend, name, opts, value, set, cols = "sm:grid-cols-2" }: { legend: string; name: string; opts: readonly (readonly [string, string])[]; value: string; set: (v: string) => void; cols?: string }) {
  return <fieldset><legend className="lbl text-lg">{legend}</legend><div className={`grid gap-2 ${cols}`}>{opts.map(([k, n]) => <label key={k} className="choice"><input type="radio" name={name} checked={value === k} onChange={() => set(k)} />{n}</label>)}</div></fieldset>;
}
export function ContactFields({ c, set }: { c: Contact; set: (c: Contact) => void }) {
  const on = (k: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement>) => set({ ...c, [k]: e.target.value });
  return (
    <>
      <label className="block"><span className="lbl">Full name</span><input className="field" autoComplete="name" value={c.name} onChange={on("name")} maxLength={80} /></label>
      <label className="block"><span className="lbl">WhatsApp number</span><input className="field" type="tel" autoComplete="tel" inputMode="tel" value={c.whatsapp} onChange={on("whatsapp")} maxLength={24} /><span className="hint">With country code. +91 is India.</span></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className="lbl">Email <span className="font-normal text-reed">(optional)</span></span><input className="field" type="email" autoComplete="email" value={c.email} onChange={on("email")} maxLength={120} /></label>
        <label className="block"><span className="lbl">City <span className="font-normal text-reed">(optional)</span></span><input className="field" autoComplete="address-level2" value={c.city} onChange={on("city")} maxLength={80} /></label>
      </div>
      <label className="choice"><input type="checkbox" checked={c.consent} onChange={(e) => set({ ...c, consent: e.target.checked })} />Send me my quotation and booking messages on WhatsApp, phone or email.</label>
    </>
  );
}
export const emptyContact: Contact = { name: "", whatsapp: "+91 ", email: "", city: "", consent: false };
/** Posts an enquiry and returns the quotation address, or an error to show. */
export async function sendEnquiry(kind: "tour" | "cab", body: object): Promise<{ url?: string; error?: string }> {
  try {
    const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, source: source(), ...body }) });
    const j = await r.json();
    if (r.ok) track("enquiry");
    return j;
  } catch { return { error: "We could not reach the server. Check your connection and try again; your answers are still here." }; }
}

/** A full page load, so Google and Meta scripts already on this page never see the private quotation link. */
export const openQuote = (url: string) => setTimeout(() => location.assign(url), 300);

export function PlanForm({ initial, vehicles, activities }: { initial: Trip; vehicles: V[]; activities: A[] }) {
  const [t, setT] = useState(initial);
  const [contact, setContact] = useState(emptyContact);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [trap, setTrap] = useState("");
  const [multi, setMulti] = useState(initial.vehicles.length > 1);
  const top = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const guests = t.adults + t.children.length;

  const best = (n: number) => vehicles.find((v) => v.seats >= n) ?? [...vehicles].sort((a, b) => b.seats - a.seats)[0];
  const carsFor = (slug: string, n: number) => { const v = vehicles.find((x) => x.slug === slug); return v ? [{ slug, qty: Math.max(1, Math.ceil(n / v.seats)) }] : []; };
  const up = (patch: Partial<Trip>) => {
    if (!started.current) { started.current = true; track("form_start"); }
    setT((old) => {
      const x = { ...old, ...patch };
      const n = x.adults + x.children.length, was = old.adults + old.children.length;
      if (x.adults !== old.adults || patch.children) x.rooms = Math.max(1, Math.ceil(x.adults / 2), Math.ceil((x.adults + x.children.filter((c) => c.bed).length) / 3));
      if (x.adults !== old.adults) x.couples = Math.min(x.couples, Math.floor(x.adults / 2));
      x.extraBeds = Math.min(x.extraBeds, x.rooms);
      // Keep one vehicle type big enough for everyone. A mix the customer built is left alone.
      if (n !== was && x.vehicles.length === 1) { const v = vehicles.find((y) => y.slug === x.vehicles[0].slug); x.vehicles = v && v.seats >= n ? carsFor(v.slug, n) : carsFor(best(n).slug, n); }
      return x;
    });
  };
  useEffect(() => { if (step || error) top.current?.focus(); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const endDate = addDays(t.startDate, t.nights);
  const seats = useMemo(() => t.vehicles.reduce((a, v) => a + (vehicles.find((x) => x.slug === v.slug)?.seats ?? 0) * v.qty, 0), [t.vehicles, vehicles]);
  const check = (s: number) => {
    if (s === 0 && (!t.startDate || t.startDate < todayIST())) return "Choose an arrival date from today on.";
    if (s === 0 && (t.nights < 1 || t.nights > 21)) return "The trip must be between 1 and 21 nights.";
    if (s === 4 && t.transport !== "none" && seats < guests) return `The vehicles chosen seat ${seats}. You are ${guests}.`;
    if (s === 6) { const r = contactSchema.safeParse(contact); if (!r.success) return r.error.issues[0].message; }
    return tripProblems(t).find((p) => p.step === s)?.message ?? "";
  };
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const bad = check(step);
    setError(bad);
    if (bad) return;
    if (step < 6) return setStep(step + 1);
    for (let s = 0; s < 6; s++) { const m = check(s); if (m) { setStep(s); setError(m); return; } }
    setBusy(true);
    const r = await sendEnquiry("tour", { data: { ...t, contact }, website: trap });
    if (r.url) openQuote(r.url); else { setError(r.error ?? "Something went wrong. Please try again."); setBusy(false); }
  };
  const toggle = (k: "destinations" | "activities", v: string) => up({ [k]: (t[k] as string[]).includes(v) ? (t[k] as string[]).filter((x) => x !== v) : [...t[k], v] });
  const setQty = (slug: string, qty: number) => up({ vehicles: [...t.vehicles.filter((v) => v.slug !== slug), ...(qty ? [{ slug, qty }] : [])] });

  const Point = (k: "pickup" | "drop", label: string) => (
    <div><label className="block"><span className="lbl">{label}</span><select className="field" value={t[k]} onChange={(e) => up({ [k]: e.target.value })}>{PICKUPS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
      {t[k] === "other" && <label className="mt-3 block"><span className="lbl">Which place?</span><input className="field" maxLength={120} value={t[`${k}Other`]} onChange={(e) => up({ [`${k}Other`]: e.target.value })} /></label>}</div>
  );

  return (
    <form onSubmit={go} noValidate className="mx-auto max-w-2xl">
      <div className="flex gap-1" aria-hidden="true">{STEPS.map((s, i) => <span key={s} className={`h-1.5 grow rounded-full ${i <= step ? "bg-canopy-deep" : "bg-mist"}`} />)}</div>
      <p className="mt-3 text-lg text-reed">Step {step + 1} of 7</p>
      <h2 ref={top} tabIndex={-1} className="mt-1 text-3xl outline-none">{STEPS[step]}</h2>
      <div className="mt-6 space-y-6">
        {step === 0 && <>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><span className="lbl">Arrival</span><input type="date" className="field" min={todayIST()} value={t.startDate} onChange={(e) => e.target.value && up({ startDate: e.target.value })} /></label>
            <label className="block"><span className="lbl">Departure</span><input type="date" className="field" min={addDays(t.startDate, 1)} max={addDays(t.startDate, 21)} value={endDate} onChange={(e) => e.target.value && up({ nights: Math.round((Date.parse(e.target.value) - Date.parse(t.startDate)) / 864e5) })} /></label>
          </div>
          <p className="rounded-lg bg-mist px-4 py-3 text-lg font-semibold" role="status">{t.nights > 0 ? `${plural(t.nights, "night")}, ${t.nights + 1} days, until ${fmtDate(endDate)}` : "Departure must be after arrival"}</p>
          <div className="grid gap-5 sm:grid-cols-2">{Point("pickup", "Pickup from")}{Point("drop", "Drop at")}</div>
        </>}
        {step === 1 && <>
          <div>
            <Stepper label="Adults" min={1} max={60} value={t.adults} set={(adults) => up({ adults })} />
            <Stepper label="Children" hint="2 to 17 years" max={20} value={t.children.length} set={(n) => up({ children: n > t.children.length ? [...t.children, { age: 6, bed: false }] : t.children.slice(0, n) })} />
            <Stepper label="Infants" hint="Under 2" max={10} value={t.infants} set={(infants) => up({ infants })} />
            <Stepper label="Couples" max={30} value={t.couples} set={(couples) => up({ couples })} />
            <Stepper label="Families" max={20} value={t.families} set={(families) => up({ families })} />
          </div>
          {t.children.length > 0 && <fieldset><legend className="lbl text-lg">Each child&apos;s age on the trip</legend><p className="hint mb-3">Hotels set their own child prices, so age and bed both change the cost.</p>
            <div className="space-y-3">{t.children.map((c, i) => (
              <div key={i} className="grid grid-cols-[6.500rem_1fr] items-end gap-3">
                <label><span className="lbl">Child {i + 1}</span><select className="field" value={c.age} onChange={(e) => up({ children: t.children.map((x, j) => (j === i ? { ...x, age: Number(e.target.value) } : x)) })}>{Array.from({ length: 16 }, (_, a) => <option key={a} value={a + 2}>{a + 2} yrs</option>)}</select></label>
                <label className="choice"><input type="checkbox" checked={c.bed} onChange={(e) => up({ children: t.children.map((x, j) => (j === i ? { ...x, bed: e.target.checked } : x)) })} />Needs an extra bed</label>
              </div>))}</div></fieldset>}
        </>}
        {step === 2 && <>
          <Choices legend="Where would you like to stay?" name="mix" opts={STAY_MIXES} value={t.stayMix} set={(v) => up({ stayMix: v as Trip["stayMix"] })} />
          <Choices legend="Hotel category" name="cat" opts={[...HOTEL_CATEGORIES, ["custom", "Customized hotels"]]} value={t.category} set={(v) => up({ category: v as Trip["category"] })} />
          {t.category === "custom" && <label className="block"><span className="lbl">Which hotels, or what kind?</span><textarea className="field" rows={2} maxLength={300} value={t.hotelRequest} onChange={(e) => up({ hotelRequest: e.target.value })} /></label>}
          <div><Stepper label="Rooms" min={1} max={40} value={t.rooms} set={(rooms) => up({ rooms })} /><Stepper label="Extra beds for adults" hint={`${t.children.filter((c) => c.bed).length} of ${plural(t.children.length, "child", "children")} also need a bed`} max={t.rooms} value={t.extraBeds} set={(extraBeds) => up({ extraBeds })} /></div>
          <label className="block"><span className="lbl">Room sharing <span className="font-normal text-reed">(optional)</span></span><input className="field" maxLength={200} placeholder="For example: parents and children next to each other" value={t.sharing} onChange={(e) => up({ sharing: e.target.value })} /></label>
        </>}
        {step === 3 && <Choices legend="Meal plan" name="meal" cols="" opts={MEAL_PLANS.map(([k, n]) => [k, `${n} (${k})`] as const)} value={t.mealPlan} set={(v) => up({ mealPlan: v as Trip["mealPlan"] })} />}
        {step === 4 && <>
          <Choices legend="What transport do you need?" name="tr" cols="" opts={TRANSPORT} value={t.transport} set={(v) => up({ transport: v as Trip["transport"], vehicles: v === "none" ? [] : t.vehicles.length ? t.vehicles : carsFor(best(guests).slug, guests) })} />
          {t.transport !== "none" && <fieldset><legend className="lbl text-lg">Vehicle for {guests}</legend>
            {multi ? <div>{vehicles.map((v) => <Stepper key={v.slug} label={v.name} hint={`Seats ${v.seats}`} max={10} value={t.vehicles.find((x) => x.slug === v.slug)?.qty ?? 0} set={(q) => setQty(v.slug, q)} />)}<p className="mt-3 text-lg font-semibold" role="status">{seats} seats for {guests}</p></div>
              : <div className="grid gap-2 sm:grid-cols-2">{vehicles.map((v) => { const qty = carsFor(v.slug, guests)[0].qty; return <label key={v.slug} className="choice"><input type="radio" name="veh" checked={t.vehicles[0]?.slug === v.slug} onChange={() => up({ vehicles: carsFor(v.slug, guests) })} /><span>{qty > 1 && `${qty} × `}{v.name}<span className="hint block">{v.examples && `${v.examples}. `}Seats {v.seats}</span></span></label>; })}</div>}
            <button type="button" className="link mt-4 text-lg" onClick={() => { if (multi) up({ vehicles: carsFor(best(guests).slug, guests) }); setMulti(!multi); }}>{multi ? "Use one type of vehicle" : "Mix different vehicles"}</button></fieldset>}
        </>}
        {step === 5 && <>
          <Choices legend="What kind of trip is it?" name="type" opts={TRIP_TYPES} value={t.tripType} set={(v) => up({ tripType: v as Trip["tripType"] })} />
          <fieldset><legend className="lbl text-lg">Places you want to see</legend><p className="hint mb-3">Leave blank and we will choose for {plural(t.nights, "night")}.</p><div className="grid grid-cols-2 gap-2">{PLACES.map((p) => <label key={p.key} className="choice"><input type="checkbox" checked={t.destinations.includes(p.key)} onChange={() => toggle("destinations", p.key)} />{p.name}</label>)}</div></fieldset>
          {activities.length > 0 && <fieldset><legend className="lbl text-lg">Add to the trip</legend><div className="grid gap-2 sm:grid-cols-2">{activities.map((a) => <label key={a.slug} className="choice"><input type="checkbox" checked={t.activities.includes(a.slug)} onChange={() => toggle("activities", a.slug)} /><span>{a.name}{a.details && <span className="hint block">{a.details}</span>}</span></label>)}</div></fieldset>}
        </>}
        {step === 6 && <>
          <ContactFields c={contact} set={setContact} />
          <label className="block"><span className="lbl">Anything else? <span className="font-normal text-reed">(optional)</span></span><textarea className="field" rows={3} maxLength={1000} placeholder="Flight times, food needs, a birthday" value={t.requests} onChange={(e) => up({ requests: e.target.value })} /></label>
          <label className="absolute -left-[999rem]" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
        </>}
        {error && <p className="err" role="alert">{error}</p>}
      </div>
      <div className="sticky bottom-0 mt-8 flex gap-3 border-t border-mist bg-white py-3 md:static md:border-0">
        {step > 0 && <button type="button" className="btn-line" onClick={() => { setError(""); setStep(step - 1); }}>Back</button>}
        <button className="btn-main grow" disabled={busy}>{busy ? "Working out your price…" : step < 6 ? "Continue" : "Show my quotation"}</button>
      </div>
    </form>
  );
}
