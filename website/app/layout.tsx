import type { Metadata, Viewport } from "next";
import { Eczar, Mukta } from "next/font/google";
import "./globals.css";

const eczar = Eczar({ subsets: ["latin"], weight: ["600"], variable: "--font-eczar", display: "swap" });
// latin-ext carries the rupee sign
const mukta = Mukta({ subsets: ["latin", "latin-ext"], weight: ["400", "600", "700"], variable: "--font-mukta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "Kashmir Tour Packages, Hotels, Houseboats and Cabs | Bilu G Travels Kashmir", template: "%s | Bilu G Travels Kashmir" },
  description: "Customized Kashmir tour packages from a Srinagar travel company. Enter your dates and guests and get a day-by-day quotation in minutes.",
  openGraph: { siteName: "Bilu G Travels Kashmir", type: "website", locale: "en_IN", images: ["/logo-full.png"] },
};
export const viewport: Viewport = { themeColor: "#10302f" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${eczar.variable} ${mukta.variable}`}><body>{children}</body></html>;
}
