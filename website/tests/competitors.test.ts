import { expect, test } from "vitest";
import { summarise } from "../lib/competitors";
const r = (company: string, price: number, basis = "person", price_to: number | null = null) => ({ company, segment: "honeymoon", class: "3-star", price, price_to, basis });
test("couple prices are halved and ranges use their middle", () => {
  expect(summarise([r("A", 36000, "couple"), r("B", 12000), r("B", 20000, "person", 24000)])).toEqual([{ segment: "Honeymoon", class: "Budget or 3 star", low: 12000, middle: 18000, high: 22000, prices: 3, companies: 2 }]);
  expect(summarise([r("A", 10000), r("B", 13000)])[0].middle).toBe(11500);
  expect(summarise([])).toEqual([]);
});
