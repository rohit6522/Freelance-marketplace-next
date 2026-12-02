import ExploreCatalog from "@/components/gigs/ExploreCatalog";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp?.q === "string" ? sp.q.trim() : "";
  const category = typeof sp?.category === "string" ? sp.category.trim() : "";

  const title = q
    ? `Search "${q}" Services`
    : category
      ? `${category.replace(/-/g, " ")} Freelance Services`
      : "Explore Services";

  return {
    title,
    description:
      "Browse vetted freelance services on GigCraft by category, skills, budget, delivery speed, and seller tier.",
    openGraph: {
      title: `${title} | GigCraft`,
      description: "Find technical specialists with milestone-tracked escrow protection.",
      type: "website",
    },
  };
}

export default function ExplorePage({ searchParams }) {
  return <ExploreCatalog searchParams={searchParams} basePath="/explore" />;
}
