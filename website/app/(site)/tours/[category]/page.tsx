import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PackageBrowser } from "@/components/site/PackageBrowser";
import { QuickStart } from "@/components/site/QuickStart";
import { categoryInfo } from "@/lib/constants";
import { getCatalog, packagePrice } from "@/lib/data";

type P = { params: Promise<{ category: string }> };
const title = (k: string, n: string) => (k.startsWith("from-") ? `Kashmir Packages ${n}` : k === "stranger-trips" ? "Stranger Kashmir Trips" : `Kashmir ${n} Tour Packages`);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { category } = await params; const i = categoryInfo(category);
  return i ? { title: title(i[0], i[1]), description: i[2], alternates: { canonical: `/tours/${category}` } } : {};
}
export default async function Category({ params }: P) {
  const { category } = await params; const i = categoryInfo(category);
  if (!i) notFound();
  const cat = await getCatalog();
  const list = cat.packages.filter((p) => p.categories.includes(category)).map((p) => ({ ...p, price: packagePrice(p, cat) }));
  const type = ["family", "honeymoon", "couple", "group", "luxury", "corporate", "offbeat"].includes(category) ? category : category === "stranger-trips" ? "stranger" : "";
  return (
    <>
      <div className="bg-lake py-10 text-white"><div className="wrap"><h1 className="text-4xl md:text-5xl">{title(i[0], i[1])}</h1><p className="mt-3 mb-7 max-w-2xl text-xl">{i[2]}</p><QuickStart type={type} /></div></div>
      <div className="wrap py-10">{list.length > 0 && <PackageBrowser packages={list} />}<p className="mt-8 text-lg"><Link className="link" href="/packages">See all packages</Link></p></div>
    </>
  );
}
