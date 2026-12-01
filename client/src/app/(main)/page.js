import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Avatar from "@/components/ui/Avatar";
import GigCard from "@/components/gigs/GigCard";
import { serverGet } from "@/lib/serverApi";
import { SELLER_TIER_LABELS } from "@/lib/constants";
import { formatCompactMoney, formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "GigCraft | Technical Freelance Marketplace",
  description:
    "Hire vetted technical specialists with pre-scoped service tiers, milestone tracking, and simulated escrow protection.",
};

const ESCROW_STEPS = [
  {
    code: "01 // SCOPE & LOCK",
    title: "Select a Fixed Tier",
    icon: "lock",
    description:
      "Compare Basic, Standard, and Premium deliverables side-by-side. Submit your requirements and lock simulated escrow funds at checkout.",
  },
  {
    code: "02 // TRACK & ITERATE",
    title: "Collaborate in Order Workspace",
    icon: "fact_check",
    description:
      "Monitor milestone progress, upload project briefs, communicate in threaded order chat, and request revisions within package terms.",
  },
  {
    code: "03 // APPROVE & RELEASE",
    title: "Release Funds on Sign-off",
    icon: "verified_user",
    description:
      "Inspect final deliverables and explicitly release escrow funds milestone-by-milestone or on full contract completion.",
  },
];

const QUICK_SEARCHES = ["Next.js", "UI/UX", "Node.js", "Brand Identity", "Mobile"];

export default async function HomePage() {
  const [gigsData, catsData, stats] = await Promise.all([
    serverGet("/gigs?sort=rating&limit=6", { revalidate: 60 }),
    serverGet("/categories", { revalidate: 60 }),
    serverGet("/stats/public", { revalidate: 60 }),
  ]);

  const featuredGigs = gigsData?.gigs ?? [];
  const categories = catsData?.categories ?? [];
  const market = stats?.marketplace;
  const escrow = stats?.escrow;
  const spotlight = stats?.spotlight;
  const testimonial = stats?.testimonial;

  return (
    <div className="flex flex-col w-full">
      {/* Hero & Live Platform Ledger */}
      <section className="w-full bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
            <div className="lg:col-span-7 space-y-space-md">
              <div className="inline-flex items-center gap-space-xs bg-surface-container-high border border-outline-variant px-space-sm py-1">
                <span className="w-2 h-2 bg-primary" aria-hidden="true" />
                <span className="font-code-sm text-code-sm uppercase tracking-wider text-on-surface font-semibold">
                  MARKETPLACE // MILESTONE-BACKED DEMO ESCROW
                </span>
              </div>

              <h1 className="font-headline-xl-mobile md:font-headline-xl text-on-surface tracking-tight">
                Ship technical work with vetted specialists.
              </h1>

              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
                Discover pre-scoped engineering, design, and technical writing gigs. Track milestones in one workspace
                and release simulated escrow only when you approve deliverables.
              </p>

              <search>
                <form action="/gigs" method="GET" className="flex flex-col sm:flex-row gap-space-xs pt-space-xs">
                  <label htmlFor="home-search-q" className="sr-only">
                    Search technical services
                  </label>
                  <div className="relative flex-1 flex">
                    <span className="inline-flex items-center px-3.5 bg-surface-container-low border border-r-0 border-on-surface text-on-surface-variant">
                      <Icon name="search" className="text-lg" />
                    </span>
                    <input
                      id="home-search-q"
                      type="search"
                      name="q"
                      placeholder="Try &quot;Next.js dashboard&quot;, &quot;Figma system&quot;, &quot;REST API&quot;..."
                      className="w-full bg-surface-container-lowest border border-on-surface px-3.5 py-3 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-primary text-on-primary font-label-md text-label-md uppercase font-bold px-space-lg py-3 border border-on-surface shadow-[2px_2px_0px_#0b1c30] hover:bg-primary-container transition-colors shrink-0"
                  >
                    Search Services
                  </button>
                </form>
              </search>

              <div className="flex flex-wrap items-center gap-space-xs pt-space-xs">
                <span className="font-code-sm text-code-sm uppercase text-on-surface-variant mr-1">Popular:</span>
                {QUICK_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    href={`/gigs?q=${encodeURIComponent(term)}`}
                    className="font-code-sm text-code-sm bg-surface-container-low hover:bg-surface-container border border-outline-variant px-2 py-0.5 text-on-surface transition-colors"
                  >
                    {term}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-space-sm pt-space-sm">
                <Link
                  href="/gigs"
                  className="bg-on-surface text-surface-container-lowest font-label-md text-label-md uppercase font-bold px-space-lg py-3 border border-on-surface hover:bg-primary hover:border-primary transition-colors inline-flex items-center gap-space-xs"
                >
                  Explore Catalog
                  <Icon name="arrow_forward" className="text-base" />
                </Link>
                <Link
                  href="/register?role=freelancer"
                  className="bg-surface-container-lowest text-on-surface font-label-md text-label-md uppercase font-bold px-space-lg py-3 border border-on-surface hover:bg-surface-container-low transition-colors"
                >
                  Offer a Service
                </Link>
              </div>
            </div>

            {/* Live Ledger Card */}
            <aside className="lg:col-span-5 bg-surface-container-low border border-on-surface shadow-[4px_4px_0px_#0b1c30] p-space-md sm:p-space-lg space-y-space-md">
              <div className="flex items-center justify-between border-b border-outline-variant pb-space-sm">
                <h2 className="font-code-sm text-code-sm uppercase tracking-wider text-on-surface font-bold">
                  LIVE MARKETPLACE LEDGER
                </h2>
                <span className="px-2 py-0.5 bg-primary text-on-primary font-code-sm text-code-sm uppercase">
                  SIMULATED
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-space-sm">
                <div className="bg-surface-container-lowest border border-outline-variant p-space-sm">
                  <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Escrow Volume</dt>
                  <dd className="font-headline-md text-headline-md text-on-surface font-bold mt-1">
                    {escrow ? formatCompactMoney(escrow.volume) : "$0"}
                  </dd>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-space-sm">
                  <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Published Gigs</dt>
                  <dd className="font-headline-md text-headline-md text-on-surface font-bold mt-1">
                    {market ? market.gigs : "—"}
                  </dd>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-space-sm">
                  <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Orders Completed</dt>
                  <dd className="font-headline-md text-headline-md text-on-surface font-bold mt-1">
                    {market ? market.completedOrders : "—"}
                  </dd>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-space-sm">
                  <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">Avg Rating</dt>
                  <dd className="font-headline-md text-headline-md text-on-surface font-bold mt-1 inline-flex items-center gap-1">
                    {market?.averageRating ? (
                      <>
                        <span>{market.averageRating.toFixed(1)}</span>
                        <Icon name="star" filled className="text-tertiary text-lg" />
                      </>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>

              {spotlight ? (
                <div className="bg-surface-container-lowest border border-outline-variant p-space-md space-y-space-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-code-sm text-code-sm uppercase text-primary font-bold">
                      TOP RATED SPECIALIST
                    </span>
                    {spotlight.sellerTier && (
                      <span className="font-code-sm text-code-sm uppercase bg-surface-container px-1.5 py-0.5 border border-outline-variant text-on-surface">
                        {SELLER_TIER_LABELS[spotlight.sellerTier] ?? spotlight.sellerTier}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-space-sm pt-1">
                    <div className="flex items-center gap-space-sm min-w-0">
                      <Avatar user={{ name: spotlight.name, avatar: spotlight.avatar }} size="w-10 h-10" shape="square" />
                      <div className="min-w-0">
                        <Link
                          href={`/freelancers/${spotlight.id}`}
                          className="font-headline-sm text-headline-sm text-on-surface font-bold hover:text-primary truncate block"
                        >
                          {spotlight.name}
                        </Link>
                        {spotlight.title && (
                          <p className="font-body-sm text-body-sm text-on-surface-variant truncate">{spotlight.title}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-code-sm text-code-sm font-bold text-on-surface block">
                        {spotlight.ratingAverage.toFixed(1)} ★
                      </span>
                      <span className="font-code-sm text-code-sm text-on-surface-variant">
                        {spotlight.completedOrders} orders
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-surface-container-lowest border border-outline-variant p-space-md">
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Sign in with a demo account or browse all published technical gigs with 3-tier fixed packages.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between font-code-sm text-code-sm text-on-surface-variant pt-1">
                <span>ACTIVE ESCROW: {escrow ? formatMoney(escrow.held) : "$0.00"}</span>
                <Link href="/info/escrow-agreement" className="underline hover:text-primary">
                  Escrow Specs
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl w-full">
          <div className="flex flex-wrap items-end justify-between gap-space-sm mb-space-md">
            <div>
              <span className="font-code-sm text-code-sm uppercase text-primary font-bold">DISCIPLINES</span>
              <h2 className="font-headline-md text-headline-md text-on-surface uppercase tracking-tight">
                Browse by Category
              </h2>
            </div>
            <Link
              href="/gigs"
              className="font-label-sm text-label-sm uppercase font-bold text-on-surface hover:text-primary inline-flex items-center gap-1"
            >
              All Categories
              <Icon name="arrow_forward" className="text-base" />
            </Link>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            {categories.map((cat) => (
              <li key={cat._id}>
                <Link
                  href={`/gigs?category=${cat.slug}`}
                  className="h-full bg-surface-container-lowest border border-outline-variant hover:border-on-surface hover:shadow-[3px_3px_0px_#0b1c30] transition-all p-space-md flex flex-col justify-between gap-space-sm group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-space-xs mb-space-xs">
                      <span className="font-code-sm text-code-sm uppercase text-on-surface-variant">
                        {cat.gigCount} {cat.gigCount === 1 ? "GIG" : "GIGS"}
                      </span>
                      <Icon
                        name="north_east"
                        className="text-base text-on-surface-variant group-hover:text-primary transition-colors"
                      />
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold group-hover:text-primary transition-colors">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-2">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Featured Gigs */}
      <section className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl w-full border-t border-outline-variant">
        <div className="flex flex-wrap items-end justify-between gap-space-sm mb-space-md">
          <div>
            <span className="font-code-sm text-code-sm uppercase text-primary font-bold">CATALOG // TOP RATED</span>
            <h2 className="font-headline-md text-headline-md text-on-surface uppercase tracking-tight">
              Featured Services
            </h2>
          </div>
          <Link
            href="/gigs?sort=rating"
            className="bg-surface-container-lowest border border-on-surface px-space-md py-2 font-label-sm text-label-sm uppercase font-bold text-on-surface hover:bg-primary hover:text-on-primary hover:border-primary transition-colors inline-flex items-center gap-1"
          >
            View All Services
            <Icon name="arrow_forward" className="text-base" />
          </Link>
        </div>

        {featuredGigs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
            {featuredGigs.map((gig) => (
              <GigCard key={gig._id} gig={gig} />
            ))}
          </div>
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant p-space-xl text-center">
            <Icon name="inventory_2" className="text-[40px] text-outline mb-space-sm" />
            <h3 className="font-headline-sm text-headline-sm text-on-surface uppercase">Services catalog loading</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 mb-space-md">
              Explore the full gig catalog or publish a new service from your freelancer dashboard.
            </p>
            <Link
              href="/gigs"
              className="inline-block bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold px-space-lg py-space-sm"
            >
              Open Marketplace
            </Link>
          </div>
        )}
      </section>

      {/* How Milestone Escrow Works */}
      <section className="w-full bg-surface-container-lowest border-y border-outline-variant">
        <div className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl">
          <div className="mb-space-lg max-w-2xl">
            <span className="font-code-sm text-code-sm uppercase text-primary font-bold">PROTOCOL // 3 STEPS</span>
            <h2 className="font-headline-md text-headline-md text-on-surface uppercase tracking-tight">
              How Milestone Escrow Works
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Every contract follows a transparent, auditable state machine from checkout to final payout.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {ESCROW_STEPS.map((step) => (
              <li key={step.code} className="bg-surface-container-low border border-outline-variant p-space-md space-y-space-sm">
                <div className="flex items-center justify-between">
                  <span className="font-code-sm text-code-sm uppercase text-primary font-bold">{step.code}</span>
                  <Icon name={step.icon} className="text-xl text-on-surface" />
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold uppercase">{step.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Verified Client Testimonial & Final CTA */}
      <section className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl w-full space-y-space-lg">
        {testimonial && (
          <div className="bg-surface-container-lowest border border-outline-variant p-space-lg">
            <div className="flex items-center justify-between mb-space-sm">
              <h2 className="font-code-sm text-code-sm uppercase text-primary font-bold">VERIFIED CLIENT FEEDBACK</h2>
              <span className="font-code-sm text-code-sm text-on-surface font-bold">
                {testimonial.rating}.0 / 5.0 ★
              </span>
            </div>
            <figure className="space-y-space-sm">
              <blockquote className="font-body-lg text-body-lg text-on-surface">
                &ldquo;{testimonial.comment}&rdquo;
              </blockquote>
              <figcaption className="font-code-sm text-code-sm text-on-surface-variant uppercase">
                — {testimonial.client.name}
                {testimonial.client.companyName ? ` // ${testimonial.client.companyName}` : ""}
                {testimonial.clientOrders > 0 ? ` (${testimonial.clientOrders} completed orders)` : ""}
              </figcaption>
            </figure>
          </div>
        )}

        <div className="bg-surface-container-high border border-on-surface shadow-[4px_4px_0px_#0b1c30] p-space-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface uppercase tracking-tight">
              Ready to launch your next technical contract?
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Sign in with our pre-seeded demo accounts or register as a Client or Freelancer in seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm shrink-0">
            <Link
              href="/gigs"
              className="bg-primary text-on-primary font-label-md text-label-md uppercase font-bold px-space-lg py-2.5 border border-primary hover:bg-primary-container transition-colors"
            >
              Browse Services
            </Link>
            <Link
              href="/register"
              className="bg-surface-container-lowest text-on-surface font-label-md text-label-md uppercase font-bold px-space-lg py-2.5 border border-on-surface hover:bg-surface-container-low transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
