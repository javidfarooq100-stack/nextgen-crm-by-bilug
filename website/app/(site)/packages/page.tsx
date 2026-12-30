import type { Metadata } from "next";
import Link from "next/link";
import { PackageBrowser } from "@/components/site/PackageBrowser";
import { CATEGORIES } from "@/lib/constants";
import { getCatalog, packagePrice } from "@/lib/data";

export const metadata: Metadata = { title: "Kashmir Tour Packages and Prices", description: "Compare Kashmir tour packages by budget, days, hotel class and starting city. Family, honeymoon, group, luxury and offbeat trips.", alternates: { canonical: "/packages" } };
export default async function Packages() {
  const cat = await getCatalog();
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl md:text-5xl">Kashmir tour packages</h1>
      <p className="mt-3 max-w-2xl text-xl">Every package can be changed. Pick the closest one and adjust the days, hotels and vehicle.</p>
      <ul className="mt-5 mb-8 flex flex-wrap gap-2">{CATEGORIES.map(([k, n]) => <li key={k}><Link href={`/tours/${k}`} className="inline-flex min-h-11 items-center rounded-lg bg-mist px-4 text-lg font-semibold hover:bg-canopy">{n}</Link></li>)}</ul>
      <PackageBrowser packages={cat.packages.map((p) => ({ ...p, price: packagePrice(p, cat) }))} />
    </div>
  );
}
