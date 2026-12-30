import "server-only";
import path from "node:path";
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { fmtDate, inr, plural } from "./constants";
import type { Content } from "./content";
import type { Catalog, Quote } from "./engine";
import { requirements, type Enquiry } from "./enquiries";
import { pointName } from "./places";

const file = (w: string) => path.join(process.cwd(), "assets/fonts", `Mukta-${w}.ttf`);
Font.register({ family: "Mukta", fonts: [{ src: file("Regular") }, { src: file("SemiBold"), fontWeight: 600 }, { src: file("Bold"), fontWeight: 700 }] });
Font.registerHyphenationCallback((w) => [w]);

const s = StyleSheet.create({
  page: { fontFamily: "Mukta", fontSize: 10, lineHeight: 1.35, color: "#10302f", paddingTop: 34, paddingBottom: 50, paddingHorizontal: 38 },
  head: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 3, borderBottomColor: "#d00000", paddingBottom: 8, marginBottom: 12 },
  h: { fontSize: 13, fontWeight: 700, marginTop: 14, marginBottom: 5 },
  row: { flexDirection: "row", borderTopWidth: 0.7, borderTopColor: "#dce8e5", paddingVertical: 2.5, width: "48.5%" }, key: { width: 72, color: "#47716c" }, val: { flex: 1, fontWeight: 600 },
  opts: { flexDirection: "row", gap: 8 }, opt: { flex: 1, borderWidth: 1, borderColor: "#47716c", borderRadius: 4, padding: 8 },
  line: { flexDirection: "row", justifyContent: "space-between", gap: 6, paddingVertical: 1 }, foot: { position: "absolute", top: 806, left: 38, right: 38, height: 14, fontSize: 8.5, color: "#47716c", flexDirection: "row", justifyContent: "space-between" },
});
const List = ({ title, items }: { title: string; items: string[] }) => <View><Text style={s.h} minPresenceAhead={30}>{title}</Text>{items.map((x) => <Text key={x} style={{ marginBottom: 1.5 }}>•  {x}</Text>)}</View>;

export function quotePdf(e: Enquiry, q: Quote, cat: Catalog & { content: Content }) {
  const c = cat.content;
  return renderToBuffer(
    <Document title={`Quotation ${e.ref}`} author="Bilu G Travels Kashmir">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View><Image src={path.join(process.cwd(), "assets/logo-full.png")} style={{ width: 190, marginBottom: 5 }} /><Text style={{ fontWeight: 700 }}>BILU G TRAVELS KASHMIR</Text><Text>Your Trusted Local Travel Partner</Text></View>
          <View style={{ textAlign: "right", alignItems: "flex-end" }}><Text style={{ fontWeight: 700, fontSize: 12 }}>Quotation {e.ref}</Text><Text>Valid until {fmtDate(q.validUntil)}</Text><Text style={{ fontSize: 8.5, width: 190, marginTop: 4 }}>{c.address}</Text>{c.gstin ? <Text style={{ fontSize: 8.5 }}>GSTIN {c.gstin}</Text> : null}</View>
        </View>
        <Text style={{ fontSize: 12 }}>Prepared for <Text style={{ fontWeight: 700 }}>{e.name}</Text>. Estimate, subject to confirmation of availability and price.</Text>
        <Text style={s.h}>Your trip</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{[...requirements(e, cat), ["Vehicle", q.vehicles]].map(([k, v]) => <View key={k} style={s.row} wrap={false}><Text style={s.key}>{k}</Text><Text style={s.val}>{v}</Text></View>)}</View>
        <View wrap={false}><Text style={s.h}>Price</Text>
        <View style={s.opts}>{q.options.map((o) => (
          <View key={o.tier} style={s.opt}>
            <Text style={{ fontWeight: 700, fontSize: 12 }}>{o.tier}</Text><Text>{o.category}</Text>
            <Text style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.5, marginTop: 3 }}>{o.total == null ? "On request" : inr(o.total)}</Text>
            {o.perPerson != null && <Text>{inr(o.perPerson)} per person</Text>}
            <View style={{ marginTop: 5 }}>{o.lines.map((l) => <View key={l.key} style={s.line}><Text style={{ flex: 1, fontSize: 9 }}>{l.label}</Text><Text style={{ fontSize: 9, fontWeight: 600 }}>{inr(l.amount)}</Text></View>)}</View>
            {o.stays.map((x, i) => <Text key={i} style={{ fontSize: 9, marginTop: 4 }}>{pointName(x.location)}, {plural(x.nights, "night")}: {x.name}{x.name === "To be confirmed" ? "" : ` or similar (${[x.category, x.room].filter(Boolean).join(", ")})`}</Text>)}
            {o.unpriced.length > 0 && <Text style={{ fontSize: 9, marginTop: 4, fontWeight: 600 }}>Not in this price: {o.unpriced.join("; ")}</Text>}
          </View>))}</View></View>
        {q.days.length > 0 && <Text style={s.h} minPresenceAhead={60}>Day by day</Text>}
        {q.days.map((d) => <View key={d.day} wrap={false} style={{ marginBottom: 6 }}><Text style={{ fontWeight: 700 }}>Day {d.day}, {fmtDate(d.date)}: {d.title}</Text><Text>{d.detail}{d.overnight ? ` Night in ${pointName(d.overnight)}.` : ""}</Text></View>)}
        {q.notes.length > 0 && <List title="Good to know" items={q.notes} />}
        <List title="Included" items={q.inclusions} /><List title="Not included" items={q.exclusions} /><List title="Terms" items={q.terms} />
        <View style={s.foot} fixed><Text>WhatsApp {c.phone1}   Phone {c.phone2}   {c.email}</Text></View>
      </Page>
    </Document>,
  );
}
