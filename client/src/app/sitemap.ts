import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const API_URL = process.env.API_URL || "http://localhost:5000";

async function safeFetchJson(path: string) {
  try {
    const res = await fetch(`${API_URL}/api${path}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const payload = await res.json();
    return payload?.data ?? null;
  } catch {
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/explore`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/info`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const [catsData, gigsData] = await Promise.all([
    safeFetchJson("/categories"),
    safeFetchJson("/gigs?limit=50"),
  ]);

  const categories = catsData?.categories ?? [];
  for (const cat of categories) {
    if (cat?.slug) {
      entries.push({
        url: `${SITE_URL}/explore?category=${encodeURIComponent(cat.slug)}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  }

  const gigs = gigsData?.gigs ?? [];
  const seenFreelancers = new Set<string>();
  for (const gig of gigs) {
    if (gig?.slug) {
      entries.push({
        url: `${SITE_URL}/gigs/${encodeURIComponent(gig.slug)}`,
        lastModified: gig.updatedAt ? new Date(gig.updatedAt) : now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    const freelancerId = gig?.freelancer?._id;
    if (freelancerId && !seenFreelancers.has(freelancerId)) {
      seenFreelancers.add(freelancerId);
      entries.push({
        url: `${SITE_URL}/freelancers/${encodeURIComponent(freelancerId)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
