import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Scene } from "@/components/Scene";
import { PackageCard, WaIcon } from "@/components/site/bits";
import { QuickStart } from "@/components/site/QuickStart";
import { CAMPAIGNS } from "@/lib/campaigns";
import { placePhoto, waLink, waNumber } from "@/lib/content";
import { getCatalog, packagePrice } from "@/lib/data";

type P = { params: Promise<{ campaign: string }> };
const find = async (p: P["params"]) => { const { campaign } = await p; return CAMPAIGNS.find((c) => c.slug === campaign); };
export async function generateMetadata({ params }: P): Promise<Metadata> { const x = await find(params); return x ? { title: x.seo, description: x.text, alternates: { canonical: `/offers/${x.slug}` } } : {}; }
export default async function Offer({ params }: P) {
  const x = await find(params);
  if (!x) notFound();
  const cat = await getCatalog();
  const list = cat.packages.filter((p) => !x.category || p.categories.includes(x.category)).slice(0, 3).map((p) => ({ ...p, price: packagePrice(p, cat) }));
  const cab = x.slug === "cab";
  return (
    <>
      <section className="bg-lake text-white">
        <Scene art={x.art} image={placePhoto(cat.content, x.art) || cat.content.heroImage} className="h-52 w-full md:h-80" />
        <div className="wrap py-8">
          <h1 className="max-w-3xl text-4xl md:text-5xl">{x.title}</h1><p className="mt-3 mb-6 max-w-2xl text-xl">{x.text}</p>
          {cab ? <Link href="/cabs" className="btn-main">Check cab fares</Link> : <QuickStart type={x.trip} />}
          <a href={waLink(waNumber(cat.content), `Hello Bilu G Travels Kashmir, I saw your page "${x.title}" and have a question.`)} className="btn-wa mt-4"><WaIcon /> Chat with our Kashmir travel expert</a>
        </div>
      </section>
      <section className="wrap py-10"><h2>{cab ? "Need hotels too?" : "Start from a ready plan"}</h2><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PackageCard key={p.slug} p={p} />)}</div></section>
    </>
  );
}
