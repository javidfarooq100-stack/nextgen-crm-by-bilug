import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() { return <main className="wrap py-20"><h1 className="text-4xl">We could not find that page</h1><p className="mt-3 text-xl">The link may be old or mistyped.</p><p className="mt-6 flex flex-wrap gap-3"><Link className="btn-main" href="/">Go to the home page</Link><Link className="btn-line" href="/packages">See packages</Link></p></main>; }
