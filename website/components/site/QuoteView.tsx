import type { Day, Option } from "@/lib/engine";
import { fmtDate, inr, plural } from "@/lib/constants";
import { pointName } from "@/lib/places";

export function DayList({ days, showDates = true }: { days: Day[]; showDates?: boolean }) {
  return (
    <ol>{days.map((d, i) => (
      <li key={d.day} className="grid grid-cols-[4.250rem_1fr] gap-4">
        <div className="flex flex-col items-center"><span className="w-full rounded-lg bg-mist py-1 text-center font-bold">Day {d.day}</span>{i < days.length - 1 && <span className="w-0.5 grow bg-mist" />}</div>
        <div className="pb-7"><h3>{d.title}</h3>{showDates && <p className="hint">{fmtDate(d.date)}</p>}<p className="mt-1 text-lg leading-relaxed">{d.detail}</p>{d.overnight && <p className="mt-1 text-lg font-semibold">Night in {pointName(d.overnight)}</p>}</div>
      </li>))}</ol>
  );
}
export function OptionCard({ o, action, lead }: { o: Option; action: React.ReactNode; lead: boolean }) {
  return (
    <article id={o.tier} className={`flex scroll-mt-20 flex-col rounded-xl bg-white p-5 ${lead ? "border-[3px] border-canopy-deep" : "border border-reed/40"}`}>
      <h3 className="text-2xl">{o.tier}</h3><p className="text-lg">{o.category}</p>
      {o.total != null
        ? <div className="mt-3"><p className="text-4xl font-bold">{inr(o.total)}</p>{o.perPerson != null && <p className="text-lg">{inr(o.perPerson)} per person</p>}</div>
        : <div className="mt-3"><p className="font-display text-2xl font-semibold">Price on request</p><p className="mt-1 text-lg">We have your enquiry. Our team will work out this price and send it to you.</p></div>}
      {o.lines.length > 0 && <table className="mt-4 w-full text-lg"><tbody>{o.lines.map((l) => <tr key={l.key} className="border-t border-mist"><th scope="row" className="py-1.5 pr-3 text-left font-normal">{l.label}</th><td className="py-1.5 text-right font-semibold whitespace-nowrap">{inr(l.amount)}</td></tr>)}<tr className="border-t-2 border-ink font-bold"><th scope="row" className="py-2 text-left">Total package cost</th><td className="text-right">{inr(o.total ?? 0)}</td></tr></tbody></table>}
      {o.unpriced.length > 0 && <p className="mt-3 rounded-lg bg-canopy/25 px-3 py-2 text-lg">Not in this price yet: {o.unpriced.join("; ")}. We will confirm the cost.</p>}
      {o.stays.length > 0 && <div className="mt-4"><h4 className="text-lg font-semibold">Where you stay</h4><ul className="mt-1 space-y-2 text-lg leading-snug">{o.stays.map((s, i) => <li key={i}>{pointName(s.location)}, {plural(s.nights, "night")}: {s.name}{s.name !== "To be confirmed" && " or similar"}<span className="hint block">{[s.category, s.room].filter(Boolean).join(", ")}</span></li>)}</ul></div>}
      <div className="mt-auto pt-5">{action}</div>
    </article>
  );
}
