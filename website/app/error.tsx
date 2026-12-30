"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="wrap py-20"><h1 className="text-4xl">This page did not load</h1><p className="mt-3 text-xl">Try again. If it keeps happening, message us on WhatsApp: 6006070550.</p><button className="btn-main mt-6" onClick={reset}>Try again</button></main>; }
