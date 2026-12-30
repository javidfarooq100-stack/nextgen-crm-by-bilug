import Link from "next/link";
import type { Metadata } from "next";
import { Scene } from "@/components/Scene";
import { JsonLd, PackageCard, WaIcon } from "@/components/site/bits";
import { QuickStart } from "@/components/site/QuickStart";
import { CATEGORIES } from "@/lib/constants";
import { placePhoto, waLink, waNumber } from "@/lib/content";
import { getCatalog, packagePrice } from "@/lib/data";
import { siteUrl } from "@/lib/enquiries";
import { PLACES } from "@/lib/places";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const cat = await getCatalog();
  const c = cat.content;
  const featured = cat.packages.slice(0, 6).map((p) => ({ ...p, price: packagePrice(p, cat) }));
  const main = PLACES.filter((p) => !p.offbeat), off = PLACES.filter((p) => p.offbeat);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TravelAgency", name: "Bilu G Travels Kashmir", url: siteUrl(), telephone: `+91${c.phone1}`, email: c.email, slogan: "Your Trusted Local Travel Partner", address: { "@type": "PostalAddress", streetAddress: "Boulevard Road, Near Dal Lake", postalCode: "190001", addressLocality: "Srinagar", addressRegion: "Jammu and Kashmir", addressCountry: "IN" }, areaServed: "Kashmir" }} />

      <section className="relative bg-lake">
        <div className="relative h-[33rem] overflow-hidden md:h-[36rem]">
          <Scene art="dal" image={c.heroImage} alt="Kashmir" position="xMaxYMax" className="absolute inset-0 size-full" />
          {c.heroImage && <div className="absolute inset-0 bg-ink/45" />}
          <div className={`wrap relative pt-8 md:pt-14 ${c.heroImage ? "text-white" : "text-ink"}`}>
            <h1 className="max-w-3xl text-[2.1rem] md:text-6xl">{c.heroTitle}</h1>
            <p className="mt-3 max-w-xl text-xl leading-snug md:text-2xl">{c.heroText}</p>
          </div>
        </div>
        <div className="wrap relative -mt-20 pb-8 md:-mt-24">
          <QuickStart />
          <div className="mt-5 grid gap-3 text-lg font-semibold text-white sm:flex sm:gap-8">
            <Link href="/packages" className="underline decoration-canopy decoration-2 underline-offset-4">Explore tour packages</Link>
            <Link href="/plan" className="underline decoration-canopy decoration-2 underline-offset-4">Customize my Kashmir trip</Link>
            <Link href="/cabs" className="underline decoration-canopy decoration-2 underline-offset-4">Book a private cab</Link>
          </div>
        </div>
      </section>

      <section className="border-b border-mist bg-snow py-6">
        <ul className="wrap grid gap-x-8 gap-y-2 text-lg font-semibold sm:grid-cols-2 lg:grid-cols-4">
          <li>Based in Srinagar</li><li>Every cost shown line by line</li><li>Children priced by age</li><li>No payment on this site</li>
        </ul>
      </section>

      <section className="wrap py-14">
        <div className="flex flex-wrap items-end justify-between gap-3"><h2>Kashmir tour packages</h2><Link href="/packages" className="link text-lg">See all {cat.packages.length} packages</Link></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((p) => <PackageCard key={p.slug} p={p} />)}</div>
        <ul className="mt-8 flex flex-wrap gap-2">{CATEGORIES.map(([k, n]) => <li key={k}><Link href={`/tours/${k}`} className="inline-flex min-h-11 items-center rounded-lg bg-mist px-4 text-lg font-semibold hover:bg-canopy">{n}</Link></li>)}</ul>
      </section>

      <section id="places" className="scroll-mt-16 bg-snow py-14">
        <div className="wrap">
          <h2>Where you will go</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {main.map((p) => (
              <Link key={p.key} href={`/plan?places=${p.key}`} className="block overflow-hidden rounded-xl bg-ink">
                <Scene art={p.art} image={placePhoto(c, p.art)} alt={p.name} className="h-60 w-full md:h-72" />
                <div className="p-4 text-white"><h3 className="text-2xl">{p.name}</h3><p className="mt-1 text-lg leading-snug">{p.blurb}</p></div>
              </Link>
            ))}
          </div>
          <h3 className="mt-12 text-2xl">Offbeat valleys</h3>
          <p className="mt-1 max-w-2xl text-lg">Some of these need permission or close with snow. We check both before you book.</p>
          <ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {off.map((p) => <li key={p.key} className="border-t border-reed/30 py-3 text-lg leading-snug"><Link href={`/plan?places=${p.key}&type=offbeat`} className="link">{p.name}</Link><span className="block pt-1">{p.blurb}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="wrap grid gap-10 py-14 md:grid-cols-2">
        <div>
          <h2>Your price, without the back and forth</h2>
          <ol className="mt-6 space-y-5 text-lg">
            {[["Tell us about the trip", "Dates, guests, hotels, meals and vehicle. About two minutes."], ["See your quotation", "A day-by-day plan with budget, recommended and premium prices where we have rates."], ["Confirm on WhatsApp", "We check rooms and vehicles, then confirm. You pay nothing on this website."]].map(([t, d], i) => (
              <li key={t} className="flex gap-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-canopy font-bold">{i + 1}</span><span><strong className="block">{t}</strong>{d}</span></li>
            ))}
          </ol>
          <Link href="/plan" className="btn-main mt-7">Book your Kashmir trip</Link>
        </div>
        <div className="overflow-hidden rounded-xl bg-ink text-white">
          <Scene art="gulmarg" image={c.photoGulmarg} alt="Gulmarg" className="h-44 w-full" />
          <div className="p-6"><h2 className="text-2xl md:text-3xl">Only need a cab?</h2><p className="mt-2 text-lg">Airport pickups, Gulmarg and Pahalgam day trips, or a vehicle for your whole stay. From a sedan to a 17-seat Tempo Traveller.</p><Link href="/cabs" className="btn-main mt-5">Check cab fares</Link></div>
        </div>
      </section>

      {cat.testimonials.length > 0 && (
        <section className="bg-snow py-14"><div className="wrap"><h2>From our guests</h2><div className="mt-6 grid gap-5 md:grid-cols-3">{cat.testimonials.slice(0, 6).map((t) => <figure key={t.id} className="rounded-xl bg-white p-5"><blockquote className="text-lg leading-relaxed">{t.quote}</blockquote><figcaption className="mt-3 text-lg font-semibold">{t.name}{t.place && `, ${t.place}`}{t.trip && <span className="hint block font-normal">{t.trip}</span>}</figcaption></figure>)}</div></div></section>
      )}

      <section id="about" className="scroll-mt-20 bg-canopy py-14">
        <div className="wrap grid items-center gap-8 md:grid-cols-[1.6fr_1fr]">
          <div><h2>A local team in Srinagar</h2><p className="mt-4 max-w-2xl text-xl leading-relaxed">{c.about}</p><p className="mt-4 text-lg font-semibold">{c.address}</p></div>
          <div className="grid gap-3"><a className="btn-wa" href={waLink(waNumber(c), "Hello Bilu G Travels Kashmir, I would like to talk to a travel expert.")}><WaIcon /> Chat with our Kashmir travel expert</a><a className="btn-dark" href={`tel:+91${c.phone1}`}>Call {c.phone1}</a></div>
        </div>
      </section>
    </>
  );
}
