import { describe, expect, it } from "vitest";
import { BASE_CURRENCY, CURRENCIES, convertFromInr, convertToInr, formatCurrency } from "./currency";
import { parseGigParams, buildGigsHref, getActivePills } from "./gigParams";

describe("currency utilities", () => {
  it("supports all 7 marketplace currencies with INR as base", () => {
    expect(BASE_CURRENCY).toBe("INR");
    expect(CURRENCIES.map((c) => c.code)).toEqual(["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD"]);
  });

  it("converts INR to USD and back consistently", () => {
    const usd = convertFromInr(1000, "USD");
    expect(usd).toBe(12);
    expect(convertToInr(usd, "USD")).toBe(1000);
  });

  it("formats currency values cleanly", () => {
    const formattedUsd = formatCurrency(1000, "USD");
    expect(formattedUsd).toContain("$");
    expect(formattedUsd).toContain("12");
  });
});

describe("gigParams URL parser and serializer", () => {
  it("normalizes categories, tags, price bounds, and delivery filters", () => {
    const parsed = parseGigParams({
      q: "  next.js app  ",
      category: "web-dev,ui-ux",
      tags: "Next.js,Tailwind,SEO",
      tier: "top_rated,invalid_tier",
      delivery: "3",
      minPrice: "100",
      maxPrice: "5000",
      rating: "4.5",
      experience: "5",
      sort: "rating",
      page: "2",
    });

    expect(parsed).toEqual({
      q: "next.js app",
      categories: ["web-dev", "ui-ux"],
      tags: ["Next.js", "Tailwind", "SEO"],
      tiers: ["top_rated"],
      delivery: "3",
      experience: "5",
      minPrice: "100",
      maxPrice: "5000",
      rating: "4.5",
      sort: "rating",
      page: 2,
    });

    const pills = getActivePills(parsed);
    expect(pills.length).toBeGreaterThan(5);
    const url = buildGigsHref(parsed, {}, "/explore");
    expect(url.startsWith("/explore?")).toBe(true);
    expect(url).toContain("tags=Next.js%2CTailwind%2CSEO");
  });
});
