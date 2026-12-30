import Link from "next/link";
import { Scene } from "../Scene";
import { categoryName, inr, plural } from "@/lib/constants";
import { place } from "@/lib/places";
import type { Package } from "@/lib/data";

export const WaIcon = () => (
  <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15L2 22l5.200-1.400A10 10 0 1 0 12 2zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3.100.8.8-3-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.200-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300a.4.4 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.900 2.900 0 0 0-.9 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.700 2.300.700 3.100.600a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.1-.3-.2-.5-.3z" /></svg>
);

export type Priced = Package & { price: { perPerson: number | null; adults: number; date: string } };
export function PackageCard({ p }: { p: Priced }) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-mist bg-white transition-shadow hover:shadow-lg">
      <Scene art={p.art} image={p.image} alt={p.title} className="h-44 w-full" />
      <div className="flex grow flex-col p-4">
        <h3><Link href={`/packages/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3>
        <p className="mt-1 text-lg font-semibold text-lake">{plural(p.nights, "night")}, {p.nights + 1} days</p>
        <p className="mt-2 text-lg leading-snug">{p.summary}</p>
        <p className="hint mt-2">{p.destinations.map((d) => place(d)?.name).join(", ")}. {categoryName(p.hotel_category)} stays.</p>
        <p className="mt-auto pt-4 text-lg">{p.from_price ? <>From <span className="text-2xl font-bold">{inr(p.from_price)}</span> per person{p.from_note && <span className="hint block">{p.from_note}</span>}</> : p.price.perPerson != null ? <><span className="text-2xl font-bold">{inr(p.price.perPerson)}</span> per person</> : <span className="font-semibold underline decoration-canopy-deep decoration-2 underline-offset-4">Get the price for your dates</span>}</p>
      </div>
    </article>
  );
}
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
