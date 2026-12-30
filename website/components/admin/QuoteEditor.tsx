"use client";
import { useState } from "react";
import { saveQuote, type QuoteEdit, type State } from "@/lib/admin/actions";
import { inr } from "@/lib/constants";
import type { Quote } from "@/lib/engine";
import { pointName } from "@/lib/places";

const START = ["Accommodation", "Transportation", "Meals", "Sightseeing and activities", "Additional services", "Taxes"];
export function QuoteEditor({ id, quote }: { id: number; quote: Quote }) {
  const [q, set] = useState<QuoteEdit>(() => { const { kind: _k, options, ...rest } = quote; return { ...rest, options: options.map(({ gaps: _g, total: _t, perPerson: _p, ...o }) => o) }; });
  const [state, setState] = useState<State>({}); const [busy, setBusy] = useState(false);
  const opt = (i: number, patch: Partial<QuoteEdit["options"][number]>) => set({ ...q, options: q.options.map((o, j) => (j === i ? { ...o, ...patch } : o)) });
  const list = (k: "notes" | "inclusions" | "exclusions" | "terms", label: string) => <label className="block"><span className="lbl">{label}</span><textarea className="field" rows={5} value={q[k].join("\n")} onChange={(e) => set({ ...q, [k]: e.target.value.split("\n") })} /></label>;
  const save = async () => {
    setBusy(true);
    const clean = (a: string[]) => a.map((x) => x.trim()).filter(Boolean);
    setState(await saveQuote(id, { ...q, notes: clean(q.notes), inclusions: clean(q.inclusions), exclusions: clean(q.exclusions), terms: clean(q.terms), options: q.options.map((o) => ({ ...o, unpriced: clean(o.unpriced) })) }).catch(() => ({ error: "Not saved. Check your connection and try again." })));
    setBusy(false);
  };
  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-3">{q.options.map((o, i) => (
        <section key={i} className="rounded-xl border border-reed/40 p-4">
          <div className="flex items-start justify-between gap-2"><input aria-label="Option name" className="field font-bold" value={o.tier} onChange={(e) => opt(i, { tier: e.target.value })} />{q.options.length > 1 && <button type="button" className="link min-h-12" onClick={() => set({ ...q, options: q.options.filter((_, j) => j !== i) })}>Remove</button>}</div>
          <p className="mt-3 lbl">Customer price, line by line</p>
          {o.lines.map((l, j) => <div key={j} className="mb-2 grid grid-cols-[1fr_5.5rem_1.5rem] gap-1"><input aria-label="Price line" title={l.label} className="field !px-2 !text-base" value={l.label} onChange={(e) => opt(i, { lines: o.lines.map((x, k) => (k === j ? { ...x, label: e.target.value } : x)) })} /><input aria-label={`${l.label} amount`} type="number" className="field !px-2 !text-base text-right" value={l.amount} onChange={(e) => opt(i, { lines: o.lines.map((x, k) => (k === j ? { ...x, amount: Math.round(Number(e.target.value)) || 0 } : x)) })} /><button type="button" aria-label={`Remove ${l.label}`} className="text-2xl" onClick={() => opt(i, { lines: o.lines.filter((_, k) => k !== j) })}>×</button></div>)}
          <button type="button" className="link" onClick={() => opt(i, { lines: o.lines.length ? [...o.lines, { key: `x${Date.now()}`, label: "Discount", amount: 0 }] : START.map((label, k) => ({ key: `m${k}`, label, amount: 0 })) })}>{o.lines.length ? "Add a line" : "Enter a price"}</button>
          <p className="mt-3 text-xl font-bold">{o.lines.length ? inr(o.lines.reduce((a, l) => a + l.amount, 0)) : "Price on request"}</p>
          {o.stays.map((s, j) => <label key={j} className="mt-3 block"><span className="lbl">{pointName(s.location)}, {s.nights} {s.nights === 1 ? "night" : "nights"}</span><input className="field !text-base" value={s.name} onChange={(e) => opt(i, { stays: o.stays.map((x, k) => (k === j ? { ...x, name: e.target.value } : x)) })} /></label>)}
          <label className="mt-3 block"><span className="lbl">Not in the price yet</span><textarea className="field !text-base" rows={2} value={o.unpriced.join("\n")} onChange={(e) => opt(i, { unpriced: e.target.value.split("\n") })} /></label>
        </section>))}</div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="lbl">Vehicle</span><input className="field" value={q.vehicles} onChange={(e) => set({ ...q, vehicles: e.target.value })} /></label><label className="block"><span className="lbl">Valid until</span><input type="date" className="field" value={q.validUntil} onChange={(e) => e.target.value && set({ ...q, validUntil: e.target.value })} /></label></div>
      {q.days.length > 0 && <details><summary className="text-xl font-semibold">Edit the day-by-day plan</summary><div className="mt-4 space-y-4">{q.days.map((d, i) => { const up = (p: object) => set({ ...q, days: q.days.map((x, j) => (j === i ? { ...x, ...p } : x)) }); return <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr]"><label><span className="lbl">Day {d.day}</span><input className="field" value={d.title} onChange={(e) => up({ title: e.target.value })} /></label><label><span className="lbl">Plan</span><textarea className="field" rows={2} value={d.detail} onChange={(e) => up({ detail: e.target.value })} /></label></div>; })}</div></details>}
      <details><summary className="text-xl font-semibold">Edit notes, inclusions and terms</summary><div className="mt-4 grid gap-4 md:grid-cols-2">{list("notes", "Good to know")}{list("inclusions", "Included")}{list("exclusions", "Not included")}{list("terms", "Terms")}</div></details>
      {state.error && <p className="err" role="alert">{state.error}</p>}{state.ok && <p className="font-semibold text-wa" role="status">{state.ok}</p>}
      <button className="btn-main" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save as new version"}</button>
    </div>
  );
}
