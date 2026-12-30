export const HOTEL_CATEGORIES = [
  ["2-star", "2 Star"],
  ["3-budget", "3 Star Budget"],
  ["3-deluxe", "3 Star Deluxe"],
  ["3-premium", "3 Star Premium"],
  ["4-star", "4 Star"],
  ["5-star", "5 Star"],
  ["luxury", "Luxury Resort"],
] as const;
export const LADDER: string[] = HOTEL_CATEGORIES.map((c) => c[0]);
export const categoryName = (k: string) => HOTEL_CATEGORIES.find((c) => c[0] === k)?.[1] ?? k;

export const STAY_MIXES = [
  ["hotel", "Hotels only"],
  ["houseboat", "Houseboat only"],
  ["hotel_houseboat", "Hotels + houseboat"],
  ["hotel_resort_houseboat", "Hotels + resorts + houseboat"],
] as const;

export const MEAL_PLANS = [
  ["EP", "Room only"],
  ["CP", "Breakfast"],
  ["MAP", "Breakfast + dinner"],
  ["AP", "Breakfast + lunch + dinner"],
] as const;

export const TRANSPORT = [
  ["full", "Private vehicle for the whole trip, with sightseeing"],
  ["transfers", "Airport or station transfers only"],
  ["point", "Point-to-point transfers between stays"],
  ["none", "I will arrange my own transport"],
] as const;

export const TRIP_TYPES = [
  ["family", "Family trip"],
  ["honeymoon", "Honeymoon"],
  ["couple", "Couple trip"],
  ["friends", "Friends trip"],
  ["group", "Group tour"],
  ["corporate", "Corporate trip"],
  ["adventure", "Adventure trip"],
  ["offbeat", "Offbeat Kashmir"],
  ["luxury", "Luxury holiday"],
  ["stranger", "Join a stranger trip"],
] as const;

export const PICKUPS = [
  ["srinagar-airport", "Srinagar Airport"],
  ["srinagar-station", "Srinagar Railway Station"],
  ["srinagar", "Srinagar city"],
  ["jammu", "Jammu"],
  ["katra", "Katra"],
  ["delhi", "Delhi (fly to Srinagar)"],
  ["other", "Other"],
] as const;

export const CATEGORIES = [
  ["family", "Family", "Easy drives, child-friendly stays and time to play in the snow or the meadows."],
  ["honeymoon", "Honeymoon", "A houseboat night, quiet valleys and time with just the two of you."],
  ["couple", "Couple", "Short and long breaks for two, with a private cab throughout."],
  ["group", "Group", "Tempo Travellers, shared rooms and one team looking after everyone."],
  ["stranger-trips", "Stranger trips", "Travelling solo? Tell us your dates and we will try to match you with others."],
  ["budget", "Budget", "Clean, simple stays and the places you came to see."],
  ["luxury", "Luxury", "Five-star hotels, resorts and the better houseboats."],
  ["corporate", "Corporate", "Offsites and incentive trips with rooms, transport and meals on one bill."],
  ["offbeat", "Offbeat", "Gurez, Bangus, Lolab, Keran and other valleys most visitors never reach."],
  ["winter", "Winter", "Snow in Gulmarg and Sonmarg, and frost on Dal Lake."],
  ["summer", "Summer", "Green meadows, open passes and cool evenings."],
  ["from-delhi", "From Delhi", "Fly from Delhi to Srinagar; we meet you at the airport. Airfare is not included."],
  ["from-jammu", "From Jammu", "We pick you up in Jammu and drive you through the hills to Srinagar."],
  ["from-katra", "From Katra", "Add Kashmir to your Vaishno Devi yatra, with pickup from Katra."],
  ["from-srinagar", "From Srinagar", "Starts and ends at Srinagar airport, station or your hotel."],
] as const;
export const categoryInfo = (k: string) => CATEGORIES.find((c) => c[0] === k);

export const TRAVEL_SEASONS = [
  ["spring", "Spring (Mar–May)"],
  ["summer", "Summer (Jun–Aug)"],
  ["autumn", "Autumn (Sep–Nov)"],
  ["winter", "Winter (Dec–Feb)"],
] as const;

export const STATUSES = ["New", "Contacted", "Quoted", "Confirmed", "Cancelled"] as const;
export const nameOf = (list: readonly (readonly [string, string, ...string[]])[], k: string) => list.find((x) => x[0] === k)?.[1] ?? k;
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
export const fmtDate = (iso: string) =>
  new Date(iso.slice(0, 10) + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export const todayIST = () => new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10);
