import type { Metadata } from "next";
import Link from "next/link";
import { Scene } from "@/components/Scene";
import { WaIcon } from "@/components/site/bits";
import { waLink, waNumber } from "@/lib/content";
import { getCatalog } from "@/lib/data";
export const metadata: Metadata = { title: "Kashmir DMC for Travel Agents", description: "Srinagar ground handling for travel agents: hotels, houseboats, vehicles and drivers for your Kashmir clients.", alternates: { canonical: "/b2b-dmc" } };
export default async function B2b() {
  const { content: c } = await getCatalog();
  return (
    <>
      <Scene art="sonmarg" image={c.photoSonmarg} alt="Sonmarg" className="h-48 w-full md:h-80" />
      <div className="wrap max-w-4xl py-10 text-lg">
        <h1 className="text-4xl md:text-5xl">Kashmir ground handling for travel agents</h1>
        <p className="mt-4 text-xl leading-relaxed">Send us your client&apos;s dates and we arrange the stay, vehicles and drivers in Kashmir. You deal with your client; we look after them on the ground.</p>
        <ul className="mt-6 list-disc space-y-2 pl-5"><li>Hotels, resorts and houseboats across the valley</li><li>Vehicles from sedan to Tempo Traveller, with local drivers</li><li>Offbeat routes, including Gurez, Bangus and Lolab</li>{c.gstin && <li>GST registered, GSTIN {c.gstin}</li>}</ul>
        <div className="mt-8 flex flex-wrap gap-3"><a className="btn-wa" href={waLink(waNumber(c), "Hello Bilu G Travels Kashmir, I am a travel agent and would like your B2B rates.")}><WaIcon /> Ask for B2B rates</a><Link className="btn-line" href="/plan">Price a trip</Link></div>
      </div>
    </>
  );
}
