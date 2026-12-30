"use client";
import { useActionState, useState } from "react";
import type { Field } from "@/lib/admin/resources";
import { deleteEnquiry, deleteRow, loginAction, recalculate, saveRow, saveSettings, updateEnquiry, type State } from "@/lib/admin/actions";
import { STATUSES } from "@/lib/constants";
import type { Content } from "@/lib/content";

export type Lists = { seasons: [string, string][]; vehicles: [string, string][]; vehicleSlugs: [string, string][] };
const Result = ({ s }: { s: State }) => <>{s.error && <p className="err mt-4" role="alert">{s.error}</p>}{s.ok && <p className="mt-4 font-semibold text-wa" role="status">{s.ok}</p>}</>;

export function ImageField({ name, label, value }: { name: string; label: string; value: string }) {
  const [url, setUrl] = useState(value); const [msg, setMsg] = useState("");
  const upload = async (file?: File) => {
    if (!file) return;
    setMsg("Uploading…");
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.85));
      const r = await fetch(`/api/admin/media?name=${encodeURIComponent(file.name)}`, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setUrl(j.url); setMsg("Uploaded. Press Save to use it.");
    } catch (e) { setMsg((e as Error)?.message || "This file is not a photograph we can read. Use JPG or PNG."); }
  };
  return (
    <div><span className="lbl">{label}</span><input type="hidden" name={name} value={url} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="" className="mb-2 h-32 rounded-lg object-cover" />}
      <input type="file" accept="image/*" aria-label={label} onChange={(e) => upload(e.target.files?.[0])} className="block w-full text-base" />{url && <button type="button" className="link mt-1" onClick={() => setUrl("")}>Remove photo</button>}{msg && <p className="hint" role="status">{msg}</p>}</div>
  );
}
function Input({ f, value, lists }: { f: Field; value: unknown; lists: Lists }) {
  const v = value ?? "";
  if (f.type === "bool") return <label className="choice self-end"><input type="checkbox" name={f.name} defaultChecked={Boolean(value)} />{f.label}</label>;
  if (f.type === "image") return <ImageField name={f.name} label={f.label} value={String(v)} />;
  if (f.type === "tags") return <fieldset className="col-span-full"><legend className="lbl">{f.label}</legend><div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">{f.options!.map((o) => <label key={o[0]} className="choice"><input type="checkbox" name={f.name} value={o[0]} defaultChecked={Array.isArray(value) && value.includes(o[0])} />{o[1]}</label>)}</div></fieldset>;
  const opts = f.type === "select" ? f.options! : f.type === "season" ? ([["", "All year"], ...lists.seasons] as [string, string][]) : f.type === "vehicle" ? lists.vehicles : f.type === "vehicle-slug" ? lists.vehicleSlugs : null;
  return (
    <label className={f.type === "long" ? "col-span-full block" : "block"}><span className="lbl">{f.label}{f.type === "money" && " (₹)"}</span>
      {opts ? <select name={f.name} className="field" defaultValue={String(v)}>{opts.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
        : f.type === "long" ? <textarea name={f.name} rows={3} className="field" defaultValue={String(v)} />
          : <input name={f.name} className="field" defaultValue={String(v)} type={f.type === "date" ? "date" : ["int", "money"].includes(f.type) ? "number" : "text"} min={f.type === "money" ? (f.min ?? 0) : f.min} max={f.max} />}
      {f.hint && <span className="hint">{f.hint}</span>}</label>
  );
}
export function RowForm({ resource, id, parentId = null, fields, row, lists, one }: { resource: string; id: number | null; parentId?: number | null; fields: Field[]; row: Record<string, unknown> | null; lists: Lists; one: string }) {
  const [state, act, busy] = useActionState(saveRow.bind(null, resource, id, parentId), {});
  // React clears a form after its action. Changing the key on success only keeps typed values when a save fails.
  return (
    <form action={act} onReset={(e) => e.preventDefault()}>
      <div className={`grid items-start gap-4 ${parentId ? "grid-cols-2 lg:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3"}`}>{fields.map((f) => <Input key={f.name} f={f} value={row ? row[f.name] : f.initial} lists={lists} />)}</div>
      <Result s={state} />
      <div className="mt-4 flex flex-wrap gap-3"><button className="btn-dark" disabled={busy}>{busy ? "Saving…" : id ? "Save" : `Add ${one}`}</button>{id && <Confirm label="Delete" question={`Delete this ${one}?`} run={() => deleteRow(resource, id)} />}</div>
    </form>
  );
}
export function Confirm({ label, question, run }: { label: string; question: string; run: () => Promise<void> }) {
  const [ask, setAsk] = useState(false); const [busy, setBusy] = useState(false);
  if (!ask) return <button type="button" className="btn-line" onClick={() => setAsk(true)}>{label}</button>;
  return <span className="flex flex-wrap items-center gap-2 text-lg" role="alert">{question}<button type="button" className="btn bg-chinar text-white" disabled={busy} onClick={async () => { setBusy(true); await run(); setBusy(false); setAsk(false); }}>Yes, {label.toLowerCase()}</button><button type="button" className="btn-line" onClick={() => setAsk(false)}>No</button></span>;
}
export const DeleteEnquiry = ({ id }: { id: number }) => <Confirm label="Delete" question="Delete this enquiry and its quotations for good?" run={() => deleteEnquiry(id)} />;
export const Recalculate = ({ id }: { id: number }) => <Confirm label="Recalculate" question="Replace the quotation with one from today's rates?" run={() => recalculate(id)} />;

export function LoginForm() {
  const [s, act, busy] = useActionState(loginAction, {});
  return <form action={act} className="space-y-4"><label className="block"><span className="lbl">Email</span><input name="email" type="email" autoComplete="username" required className="field" /></label><label className="block"><span className="lbl">Password</span><input name="password" type="password" autoComplete="current-password" required className="field" /></label><button className="btn-main w-full" disabled={busy}>Log in</button><Result s={s} /></form>;
}
export function StatusForm({ id, status, notes }: { id: number; status: string; notes: string }) {
  const [s, act, busy] = useActionState(updateEnquiry.bind(null, id), {});
  return <form action={act} onReset={(e) => e.preventDefault()} className="space-y-4"><label className="block"><span className="lbl">Status</span><select key={status} name="status" className="field" defaultValue={status}>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select></label><label className="block"><span className="lbl">Notes</span><textarea name="admin_notes" rows={4} className="field" defaultValue={notes} /><span className="hint">Staff only.</span></label><button className="btn-dark" disabled={busy}>Save</button><Result s={s} /></form>;
}
export function SettingsForm({ pricing, content }: { pricing: { marginPercent: number | null; cabMarginPercent: number | null; taxPercent: number | null; validDays: number }; content: Content }) {
  const [s, act, busy] = useActionState(saveSettings, {});
  const T = (k: keyof Content, label: string, hint = "", rows = 0) => <label className="block"><span className="lbl">{label}</span>{rows ? <textarea name={k} rows={rows} className="field" defaultValue={content[k]} /> : <input name={k} className="field" defaultValue={content[k]} />}{hint && <span className="hint">{hint}</span>}</label>;
  const N = (k: keyof typeof pricing, label: string, hint: string) => <label className="block"><span className="lbl">{label}</span><input name={k} type="number" step="any" min={0} className="field" defaultValue={pricing[k] ?? ""} />{hint && <span className="hint">{hint}</span>}</label>;
  const box = "rounded-xl bg-white p-5 space-y-5";
  return (
    <form action={act} onReset={(e) => e.preventDefault()} className="space-y-6">
      <section className={box}><h2 className="text-2xl md:text-2xl">Pricing</h2><p className="text-lg">Until margin and tax are filled in, customers see &quot;price on request&quot;. Enter 0 if you want none. Customers never see the margin.</p><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{N("marginPercent", "Tour margin %", "Added to your net rates")}{N("cabMarginPercent", "Cab margin %", "For cab-only bookings")}{N("taxPercent", "Tax %", "On the price after margin. Ask your accountant.")}{N("validDays", "Quotation valid for (days)", "")}</div></section>
      <section className={box}><h2 className="text-2xl md:text-2xl">Contact</h2><div className="grid gap-4 sm:grid-cols-2">{T("phone1", "WhatsApp and main phone", "10 digits")}{T("phone2", "Second phone")}{T("email", "Email")}{T("instagram", "Instagram name", "Without @")}{T("address", "Office address")}{T("gstin", "GSTIN")}</div></section>
      <section className={box}><h2 className="text-2xl md:text-2xl">Home page</h2>{T("heroTitle", "Main heading")}{T("heroText", "Text under it", "", 2)}<ImageField name="heroImage" label="Main photograph" value={content.heroImage} />{T("about", "About us", "", 4)}</section>
      <section className={box}><h2 className="text-2xl md:text-2xl">Place photographs</h2><p className="text-lg">Used for the place itself and for any package there without its own photograph. Offbeat packages need their own, so a guest never sees the wrong valley. Use only photographs you took or have a licence for.</p><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><ImageField name="photoDal" label="Dal Lake" value={content.photoDal} /><ImageField name="photoGulmarg" label="Gulmarg" value={content.photoGulmarg} /><ImageField name="photoPahalgam" label="Pahalgam" value={content.photoPahalgam} /><ImageField name="photoSonmarg" label="Sonmarg" value={content.photoSonmarg} /></div></section>
      <section className={box}><h2 className="text-2xl md:text-2xl">Quotation text</h2>{T("inclusions", "Included", "One per line", 6)}{T("exclusions", "Not included", "One per line", 6)}{T("terms", "Terms", "One per line", 6)}</section>
      <section className={box}><h2 className="text-2xl md:text-2xl">Tracking</h2><div className="grid gap-4 sm:grid-cols-2">{T("gaId", "Google Analytics ID", "Starts with G-")}{T("metaPixelId", "Meta Pixel ID", "Numbers only")}</div></section>
      <Result s={s} /><button className="btn-main" disabled={busy}>Save settings</button>
    </form>
  );
}
