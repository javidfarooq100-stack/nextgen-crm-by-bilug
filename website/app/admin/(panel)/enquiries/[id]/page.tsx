import { notFound } from "next/navigation";
import { DeleteEnquiry, Recalculate, StatusForm } from "@/components/admin/Forms";
import { QuoteEditor } from "@/components/admin/QuoteEditor";
import { WaIcon } from "@/components/site/bits";
import { requireAdmin } from "@/lib/auth";
import { waLink } from "@/lib/content";
import { getCatalog } from "@/lib/data";
import { db } from "@/lib/db";
import { enquiryById, requirements, whatsappText } from "@/lib/enquiries";
export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id > 2e9) notFound();
  const [found, cat, sent] = await Promise.all([enquiryById(id), getCatalog(), db()`select channel, status, detail from notifications where enquiry_id = ${id} order by id`]);
  if (!found) notFound();
  const { enquiry: e, quote, version, author } = found;
  const gaps = [...new Set(quote.options.flatMap((o) => o.gaps))];
  const box = "rounded-xl bg-white p-5";
  return (
    <div className="space-y-6">
      <div><h1 className="text-4xl">{e.name}</h1><p className="mt-1 text-lg">{e.ref}, {e.kind === "tour" ? "tour" : "cab"} enquiry. Quotation version {version}{author !== "engine" && `, by ${author}`}.</p></div>
      <div className="flex flex-wrap gap-3"><a className="btn-wa" href={waLink(e.whatsapp, whatsappText(e, quote, cat, "team"))}><WaIcon /> Send quotation on WhatsApp</a><a className="btn-line" href={`tel:${e.whatsapp}`}>Call {e.whatsapp}</a><a className="btn-line" href={`/quote/${e.token}`} target="_blank">Customer&apos;s page</a><a className="btn-line" href={`/quote/${e.token}/pdf`}>Download PDF</a></div>
      {gaps.length > 0 && <section className="rounded-xl bg-canopy/30 p-5 text-lg"><h2 className="text-2xl md:text-2xl">Why some prices are missing</h2><ul className="mt-2 list-disc pl-5">{gaps.map((g) => <li key={g}>{g}</li>)}</ul><p className="mt-2">Add the rates and recalculate, or type the price below.</p></section>}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className={box}><h2 className="text-2xl md:text-2xl">What they asked for</h2><dl className="mt-3 grid gap-x-6 text-lg sm:grid-cols-2">{[["Email", e.email || "–"], ["City", e.city || "–"], ...requirements(e, cat), ["Came from", Object.values(e.source).join(", ") || "–"]].map(([k, v]) => <div key={k} className="border-t border-mist py-2"><dt className="hint">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}</dl></section>
        <div className="space-y-6"><section className={box}><StatusForm id={e.id} status={e.status} notes={e.admin_notes} /></section><section className={box}><h2 className="text-2xl md:text-2xl">Automatic alerts</h2><ul className="mt-2 text-lg">{sent.map((n, i) => <li key={i} className="border-t border-mist py-2">{n.channel.replace("whatsapp", "WhatsApp").replace("email", "Email")}: <strong>{n.status}</strong>{n.detail && <span className="hint block break-words">{n.detail}</span>}</li>)}{!sent.length && <li>None recorded yet.</li>}</ul></section></div>
      </div>
      <section className={box}><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl md:text-2xl">Edit the quotation</h2><Recalculate id={e.id} /></div><QuoteEditor key={version} id={e.id} quote={quote} /></section>
      <DeleteEnquiry id={e.id} />
    </div>
  );
}
