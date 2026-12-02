import ExploreCatalog from "@/components/gigs/ExploreCatalog";

export const metadata = { title: "Explore gigs" };

export default function GigsPage({ searchParams }) {
  return <ExploreCatalog searchParams={searchParams} basePath="/gigs" />;
}
