import { addDays, todayIST } from "@/lib/constants";
/** First three questions of the trip builder. Plain GET form, so it works before any script loads. */
export function QuickStart({ type = "" }: { type?: string }) {
  const min = todayIST();
  return (
    <form action="/plan" className="grid gap-3 rounded-xl bg-white p-4 text-ink shadow-xl sm:grid-cols-[1.3fr_1fr_1fr_auto] sm:items-end sm:p-5">
      <label className="col-span-full block sm:col-span-1"><span className="lbl">Arrival date</span><input type="date" name="start" min={min} defaultValue={addDays(min, 30)} required className="field" /></label>
      <div className="grid grid-cols-2 gap-3 sm:contents">
        <label><span className="lbl">Nights</span><select name="nights" defaultValue="5" className="field">{Array.from({ length: 14 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
        <label><span className="lbl">Adults</span><select name="adults" defaultValue="2" className="field">{Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
      </div>
      {type && <input type="hidden" name="type" value={type} />}
      <button className="btn-main w-full">Get my free quote</button>
    </form>
  );
}
