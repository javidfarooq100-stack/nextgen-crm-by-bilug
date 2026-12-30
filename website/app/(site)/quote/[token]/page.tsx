import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WaIcon } from "@/components/site/bits";
import { DayList, OptionCard } from "@/components/site/QuoteView";
import { fmtDate, inr } from "@/lib/constants";
import { waLink, waNumber } from "@/lib/content";
import { getCatalog } from "@/lib/data";
import { publicQuote } from "@/lib/engine";
import { enquiryByToken, priceText, requirements, whatsappText } from "@/lib/enquiries";

export const metadata: Metadata = { title: "Your Quotation", robots: { index: false, follow: false } };
export default async function QuotePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [found, cat] = await Promise.all([enquiryByToken(token), getCatalog()]);
  if (!found) notFound();
  const { enquiry: e } = found;
  const q = publicQuote(found.quote);
  const wa = waNumber(cat.content);
  const message = whatsappText(e, q, cat, "customer");
  const n = q.options.length;
  return (
    <div className="bg-snow"><div className="wrap py-8 md:py-12">
      <p className="text-lg font-semibold text-lake">Enquiry {e.ref} is saved</p>
      <h1 className="mt-1 text-4xl md:text-5xl">{e.name}, here is your {e.kind === "tour" ? "Kashmir trip" : "cab estimate"}</h1>
      <p className="mt-3 max-w-3xl text-xl">This is an estimate from our current rates, valid until {fmtDate(q.validUntil)}. We check availability and confirm the final price before you pay anything.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a className="btn-wa" href={waLink(wa, message)}><WaIcon /> Send to us on WhatsApp</a>
        <a className="btn-line" href={`/quote/${token}/pdf`}>Download PDF</a>
        <Link className="btn-line" href={e.kind === "tour" ? `/plan?edit=${token}` : "/cabs"}>Change my trip</Link>
      </div>
      {n > 1 && <nav aria-label="Compare prices" className="mt-6 overflow-hidden rounded-xl bg-white text-lg md:hidden">{q.options.map((o) => <a key={o.tier} href={`#${o.tier}`} className="flex items-center justify-between gap-3 border-b border-mist px-4 py-3 last:border-0"><span><strong>{o.tier}</strong><span className="hint block">{o.category}</span></span><strong className="text-xl whitespace-nowrap underline decoration-canopy-deep decoration-2 underline-offset-4">{o.total == null ? "On request" : inr(o.total)}</strong></a>)}</nav>}
      <section className={`mt-8 grid items-stretch gap-5 ${n === 3 ? "lg:grid-cols-3" : n === 2 ? "md:grid-cols-2" : "max-w-xl"}`} aria-label="Prices">
        {q.options.map((o) => <OptionCard key={o.tier} o={o} lead={n > 1 && o.tier === "Recommended"} action={<a className={o.tier === "Recommended" || n === 1 ? "btn-main w-full" : "btn-line w-full"} href={waLink(wa, `I would like to book the ${o.tier} option, ${priceText(o)}.\n\n${message}`)}>{e.kind === "cab" ? "Book this cab" : `Book the ${o.tier} package`}</a>} />)}
      </section>
      {q.notes.length > 0 && <section className="mt-8 rounded-xl bg-canopy/25 p-5 text-lg"><h2 className="text-2xl md:text-2xl">Good to know</h2><ul className="mt-2 list-disc space-y-1 pl-5">{q.notes.map((x) => <li key={x}>{x}</li>)}</ul></section>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.500fr_1fr]">
        {q.days.length > 0 && <section className="rounded-xl bg-white p-5 md:p-7"><h2 className="mb-5 text-3xl">Day by day</h2><DayList days={q.days} /></section>}
        <section className="h-fit rounded-xl bg-white p-5 md:p-7"><h2 className="text-3xl">What you asked for</h2><dl className="mt-4 text-lg">{[...requirements(e, cat), ["Vehicle", q.vehicles]].map(([k, v]) => <div key={k} className="border-t border-mist py-2"><dt className="hint">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}</dl></section>
      </div>
      <section className="mt-6 grid gap-8 rounded-xl bg-white p-5 text-lg md:grid-cols-3 md:p-7">{([["Included", q.inclusions], ["Not included", q.exclusions], ["Terms", q.terms]] as const).map(([h, list]) => <div key={h}><h2 className="text-2xl md:text-2xl">{h}</h2><ul className="mt-3 list-disc space-y-1.5 pl-5">{list.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</section>
    </div></div>
  );
}
