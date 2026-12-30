/** Text the admin can edit under Settings. These are the starting values. */
export const DEFAULT_CONTENT = {
  heroTitle: "Discover Kashmir – Your Dream Holiday Starts Here",
  heroText: "Customized Kashmir Tour Packages, Hotels, Houseboats and Private Cabs at the Best Local Prices.",
  heroImage: "",
  photoDal: "",
  photoGulmarg: "",
  photoPahalgam: "",
  photoSonmarg: "",
  about: "BILU G TRAVELS KASHMIR is a destination management company based in Srinagar. We plan the trip, book the rooms and houseboats, and send our own drivers. You deal with one local team from the first message to the drop at the airport.",
  phone1: "6006070550",
  phone2: "7889408220",
  email: "bilugtourtravels1121@gmail.com",
  instagram: "",
  address: "Near Dal Lake, Boulevard Road, Dalgate, Srinagar, Jammu & Kashmir 190001",
  gstin: "01CMSPM8548P1Z4",
  inclusions: "Stay in the hotels and houseboat listed, or similar\nMeals as per the meal plan chosen\nTransport as listed in the quotation\nActivities priced in the quotation\nHelp on the phone from our Srinagar team during the trip",
  exclusions: "Airfare and train fare\nEntry tickets, pony rides and guides unless listed\nLocal union cabs in Pahalgam, Sonmarg and Gulmarg unless listed\nLunch, snacks and drinks outside the meal plan\nCosts caused by weather, road closures or strikes\nTips and personal expenses",
  terms: "This quotation is an estimate. Rooms, vehicles and prices are confirmed only after our team checks availability.\nIf a listed hotel is full, we offer one of the same class.\nThe order of sightseeing can change with weather, traffic and local orders.\nEvery adult must carry original photo ID.\nPayment and cancellation terms are shared in writing before you confirm.",
  gaId: "",
  metaPixelId: "",
};
export type Content = typeof DEFAULT_CONTENT;
export const PHOTOS = { dal: "photoDal", gulmarg: "photoGulmarg", pahalgam: "photoPahalgam", sonmarg: "photoSonmarg" } as const;
export const placePhoto = (c: Content, art: string) => (art in PHOTOS ? c[PHOTOS[art as keyof typeof PHOTOS]] : "");
export const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
export const waNumber = (c: Content) => { const d = c.phone1.replace(/\D/g, ""); return d.length === 10 ? "91" + d : d; };
export const waLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
