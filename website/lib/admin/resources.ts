import { CATEGORIES, HOTEL_CATEGORIES, MEAL_PLANS, PICKUPS, STAY_MIXES, TRAVEL_SEASONS } from "../constants";
import { BASES, CLASSES, SEGMENTS } from "../competitors";
import { PLACES, ROUTE_POINTS } from "../places";

type Opts = readonly (readonly [string, string, ...string[]])[];
export type Field = {
  name: string; label: string; type: "text" | "long" | "int" | "money" | "select" | "tags" | "bool" | "image" | "date" | "season" | "vehicle" | "vehicle-slug";
  hint?: string; required?: boolean; options?: Opts; initial?: string | number | boolean; min?: number; max?: number; pattern?: string;
};
export type Resource = {
  table: string; title: string; one: string; help?: string; order: string; list: string[]; fields: Field[];
  child?: { key: string; parent: string; title: string; help: string }; childOf?: string;
};
const active: Field = { name: "active", label: "Shown to customers", type: "bool", initial: true };
const sort: Field = { name: "sort", label: "Order in lists", type: "int", initial: 0 };
const locations = PLACES.map((p) => [p.key, p.name] as const);
const ART = [["dal", "Dal Lake"], ["gulmarg", "Gulmarg"], ["pahalgam", "Pahalgam"], ["sonmarg", "Sonmarg"]] as const;

export const RESOURCES: Record<string, Resource> = {
  stays: {
    table: "stays", title: "Hotels and houseboats", one: "hotel or houseboat", order: "location, category, name", list: ["name", "kind", "category", "location", "rates_checked_on", "active"],
    help: "The quotation uses a stay only when it has a rate for every night of the trip.",
    child: { key: "stay-rates", parent: "stay_id", title: "Rates per night", help: "Enter your net supplier rates; margin and tax are added from Settings. The all-year rate applies whenever no season rate matches." },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "kind", label: "Type", type: "select", options: [["hotel", "Hotel"], ["resort", "Resort"], ["houseboat", "Houseboat"]], required: true },
      { name: "category", label: "Category", type: "select", options: HOTEL_CATEGORIES, required: true, hint: "For a houseboat, the hotel class it compares with." },
      { name: "location", label: "Place", type: "select", options: locations, required: true },
      { name: "room_type", label: "Room type", type: "text", initial: "Standard room", required: true },
      { name: "priority", label: "Preference", type: "int", initial: 0, hint: "Lower is offered first when several stays match. Equal ones go by price." },
      { name: "max_extra_beds", label: "Extra beds allowed per room", type: "int", initial: 1, min: 0, max: 5, required: true },
      { name: "child_free_upto", label: "Child stays free up to age", type: "int", initial: 5, min: 0, max: 17, required: true, hint: "Without a bed." },
      { name: "adult_from", label: "Counts as an adult from age", type: "int", initial: 12, min: 1, max: 18, required: true },
      { name: "supplier", label: "Supplier contact", type: "text", hint: "Staff only." }, { name: "rates_checked_on", label: "Rates last checked", type: "date", hint: "Staff only." },
      { name: "notes", label: "Notes", type: "long", hint: "Staff only." }, active,
    ],
  },
  "stay-rates": {
    table: "stay_rates", title: "Rates", one: "rate", order: "season_id nulls first", list: [], childOf: "stays",
    fields: [
      { name: "season_id", label: "Season", type: "season" },
      { name: "base_plan", label: "Meals in the room rate", type: "select", options: MEAL_PLANS, initial: "CP", required: true },
      { name: "room", label: "Room", type: "money", required: true }, { name: "extra_bed", label: "Extra bed", type: "money" },
      { name: "child_bed", label: "Child with bed", type: "money", hint: "Blank: same as extra bed" }, { name: "child_no_bed", label: "Child without bed", type: "money" },
      { name: "breakfast", label: "Add breakfast, each", type: "money" }, { name: "lunch", label: "Add lunch, each", type: "money" }, { name: "dinner", label: "Add dinner, each", type: "money" },
      { name: "child_meal_percent", label: "Child meal, % of adult", type: "int", initial: 100, min: 0, max: 100, required: true },
    ],
  },
  vehicles: {
    table: "vehicles", title: "Vehicles", one: "vehicle", order: "sort, id", list: ["name", "seats", "bags", "active"],
    child: { key: "vehicle-rates", parent: "vehicle_id", title: "Rates", help: "Day rate is used for sightseeing days. The per-km rate is used on routes that have a distance but no fixed fare." },
    fields: [
      { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "Short code", type: "text", required: true, pattern: "[a-z0-9-]+", hint: "Small letters and dashes. Do not change once used." },
      { name: "examples", label: "Models", type: "text" }, { name: "seats", label: "Passenger seats", type: "int", min: 1, max: 60, required: true, initial: 4 }, { name: "bags", label: "Bags", type: "int", min: 0, max: 60, initial: 2 },
      { name: "image", label: "Photograph", type: "image" }, sort, active,
    ],
  },
  "vehicle-rates": {
    table: "vehicle_rates", title: "Rates", one: "rate", order: "season_id nulls first", list: [], childOf: "vehicles",
    fields: [{ name: "season_id", label: "Season", type: "season" }, { name: "per_day", label: "Per day", type: "money" }, { name: "per_km", label: "Per km", type: "money" }, { name: "driver_night", label: "Driver night outside Srinagar", type: "money", initial: 0, required: true }],
  },
  routes: {
    table: "routes", title: "Routes and fares", one: "route", order: "from_place, to_place", list: ["from_place", "to_place", "distance_km"], help: "A route works in both directions; add it once.",
    child: { key: "route-fares", parent: "route_id", title: "Fixed fares", help: "Net fare for one vehicle. Blank round trip means twice the one-way fare." },
    fields: [{ name: "from_place", label: "From", type: "select", options: ROUTE_POINTS, required: true }, { name: "to_place", label: "To", type: "select", options: ROUTE_POINTS, required: true }, { name: "distance_km", label: "Distance in km", type: "int", min: 1, max: 3000 }],
  },
  "route-fares": {
    table: "route_fares", title: "Fares", one: "fare", order: "vehicle_id", list: [], childOf: "routes",
    fields: [{ name: "vehicle_id", label: "Vehicle", type: "vehicle", required: true }, { name: "one_way", label: "One way", type: "money", required: true }, { name: "round_trip", label: "Round trip", type: "money" }],
  },
  activities: {
    table: "activities", title: "Activities and extras", one: "activity", order: "sort, id", list: ["name", "unit", "price", "active"], help: "An activity with no price can still be chosen. The quotation then lists it as not in the price yet.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "Short code", type: "text", required: true, pattern: "[a-z0-9-]+", hint: "Small letters and dashes. Do not change once used." }, { name: "details", label: "Short note", type: "text" },
      { name: "bucket", label: "Shown under", type: "select", options: [["sightseeing", "Sightseeing and activities"], ["extra", "Additional services"]], required: true },
      { name: "unit", label: "Price is per", type: "select", options: [["person", "Person"], ["vehicle", "Vehicle"], ["booking", "Booking"], ["room", "Room"]], required: true },
      { name: "price", label: "Net price", type: "money" }, { name: "child_price", label: "Child price", type: "money", hint: "Per-person only. Blank: same as adult." }, { name: "child_free_below", label: "Free below age", type: "int", initial: 0, min: 0, max: 18, required: true }, sort, active,
    ],
  },
  seasons: {
    table: "seasons", title: "Seasons", one: "season", order: "start_md", list: ["name", "start_md", "end_md", "priority"], help: "Seasons repeat every year. Add one here, then give stays and vehicles a rate for it.",
    fields: [{ name: "name", label: "Name", type: "text", required: true }, { name: "start_md", label: "First day (MM-DD)", type: "text", required: true, pattern: "(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])", hint: "04-01 is 1 April." }, { name: "end_md", label: "Last day (MM-DD)", type: "text", required: true, pattern: "(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])", hint: "Can run past new year, such as 12-20 to 01-05." }, { name: "priority", label: "Priority", type: "int", initial: 0, required: true, hint: "Where two seasons overlap, the higher number wins." }],
  },
  packages: {
    table: "packages", title: "Tour packages", one: "package", order: "sort, id", list: ["title", "nights", "hotel_category", "from_price", "active"], help: "The day-by-day plan and price are worked out from these choices and your rates.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "Web address", type: "text", required: true, pattern: "[a-z0-9-]+", hint: "Small letters and dashes, like kashmir-honeymoon." }, { name: "summary", label: "Summary", type: "long", required: true },
      { name: "nights", label: "Nights", type: "int", min: 1, max: 21, initial: 5, required: true }, { name: "start_from", label: "Starts from", type: "select", options: PICKUPS.filter((p) => p[0] !== "other"), required: true },
      { name: "hotel_category", label: "Hotel category", type: "select", options: HOTEL_CATEGORIES, required: true }, { name: "stay_mix", label: "Stays", type: "select", options: STAY_MIXES, required: true }, { name: "meal_plan", label: "Meals", type: "select", options: MEAL_PLANS, required: true }, { name: "vehicle", label: "Vehicle", type: "vehicle-slug", required: true },
      { name: "from_price", label: "Starting from, per person", type: "money", min: 1, hint: "Your advertised lowest price. Not used in quotations. Blank: not shown." }, { name: "from_note", label: "Condition for that price", type: "text", hint: "Shown beside it, such as: triple or quad sharing" },
      { name: "min_guests", label: "Fewest guests", type: "int", min: 1, max: 60, initial: 2, required: true }, { name: "max_guests", label: "Most guests", type: "int", min: 1, max: 60, initial: 12, required: true },
      { name: "categories", label: "Categories", type: "tags", options: CATEGORIES }, { name: "destinations", label: "Places", type: "tags", options: locations }, { name: "seasons", label: "Best seasons", type: "tags", options: TRAVEL_SEASONS },
      { name: "image", label: "Photograph", type: "image" }, { name: "art", label: "Drawing used without a photo", type: "select", options: ART, required: true }, sort, active,
    ],
  },
  testimonials: {
    table: "testimonials", title: "Testimonials", one: "testimonial", order: "sort, id", list: ["name", "place", "published"], help: "Add only words a real guest gave you permission to use.",
    fields: [{ name: "name", label: "Guest name", type: "text", required: true }, { name: "place", label: "City", type: "text" }, { name: "trip", label: "Trip", type: "text" }, { name: "quote", label: "What they said", type: "long", required: true }, { name: "sort", label: "Order in lists", type: "int", initial: 0 }, { name: "published", label: "Shown to customers", type: "bool", initial: false }],
  },
  competitors: {
    table: "competitor_rates", title: "Competitor prices", one: "competitor price", order: "segment, class, price", list: ["company", "item", "segment", "class", "party", "price", "price_to", "basis", "gst", "checked_on"],
    help: "Staff only. These are prices other companies advertise, for comparison. They never go into your quotations and customers never see them.",
    fields: [
      { name: "company", label: "Company", type: "text", required: true }, { name: "item", label: "What they sell", type: "text", required: true },
      { name: "segment", label: "Compare under", type: "select", options: SEGMENTS, required: true }, { name: "class", label: "Class", type: "select", options: CLASSES, required: true },
      { name: "party", label: "Group size", type: "text", hint: "Such as: 2 adults, or 6 or more." },
      { name: "price", label: "Price", type: "money", required: true }, { name: "price_to", label: "Up to", type: "money", hint: "Only if they show a range." },
      { name: "basis", label: "Price is", type: "select", options: BASES, required: true }, { name: "gst", label: "GST", type: "select", options: [["unknown", "Not stated"], ["extra", "Extra"], ["included", "Included"]], required: true, initial: "unknown" },
      { name: "source_url", label: "Web page", type: "text", required: true, pattern: "https?://\\S+", hint: "Starts with https://" }, { name: "checked_on", label: "Checked on", type: "date", required: true }, { name: "notes", label: "Notes", type: "long" },
    ],
  },
};
export const MENU = ["packages", "stays", "vehicles", "routes", "activities", "seasons", "testimonials", "competitors"];
export const showValue = (f: Field, v: unknown) => v == null || v === "" ? "–" : f.type === "bool" ? (v ? "Yes" : "No") : f.type === "money" ? "₹" + Number(v).toLocaleString("en-IN") : f.options?.find((o) => o[0] === v)?.[1] ?? String(v);
