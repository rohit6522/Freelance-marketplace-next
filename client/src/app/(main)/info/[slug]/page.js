import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { ALL_INFO_PAGES, INFO_SECTIONS, getInfoPage } from "@/lib/infoPages";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return ALL_INFO_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = getInfoPage(slug);
  if (!page) return { title: "Information not found" };
  return { title: page.title, description: page.summary };
}

export default async function InfoDetailPage({ params }) {
  const { slug } = await params;
  const page = getInfoPage(slug);
  if (!page) notFound();

  return (
    <div className="w-full">
      <section className="w-full bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-lg">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-space-xs font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-space-sm"
          >
            <Link className="hover:text-primary transition-colors" href="/">
              Home
            </Link>
            <span className="text-outline-variant">/</span>
            <Link className="hover:text-primary transition-colors" href="/info">
              Info
            </Link>
            <span className="text-outline-variant">/</span>
            <span className="text-on-surface font-bold">{page.title}</span>
          </nav>

          <div className="inline-flex items-center gap-space-xs bg-surface-container-high px-space-xs py-0.5 mb-space-xs">
            <span className="w-1.5 h-1.5 bg-primary" aria-hidden="true" />
            <span className="font-code-sm text-code-sm text-on-surface font-semibold tracking-widest uppercase">
              {page.eyebrow}
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight uppercase">
            {page.title}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs max-w-3xl">{page.summary}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <aside className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant p-space-md">
            <nav aria-label="Information directory" className="space-y-space-md">
              {INFO_SECTIONS.map((group) => (
                <div key={group.group}>
                  <h2 className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold mb-space-xs">
                    {group.group}
                  </h2>
                  <ul className="space-y-1 border-l border-outline-variant pl-space-sm">
                    {group.items.map((item) => {
                      const active = item.slug === page.slug;
                      return (
                        <li key={item.slug}>
                          <Link
                            href={`/info/${item.slug}`}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "block py-1 font-body-sm text-body-sm transition-colors",
                              active
                                ? "text-primary font-bold"
                                : "text-on-surface-variant hover:text-on-surface"
                            )}
                          >
                            {item.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          <article className="lg:col-span-8 space-y-space-lg">
            <div className="bg-surface-container-lowest border border-outline-variant p-space-lg">
              <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-outline-variant pb-space-sm mb-space-md">
                <span className="font-code-sm text-code-sm uppercase text-on-surface-variant">
                  SECTION: {page.group}
                </span>
                <span className="font-code-sm text-code-sm uppercase text-on-surface-variant">
                  UPDATED: {page.updatedAt}
                </span>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-space-md mb-space-lg">
                {page.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="bg-surface-container-low border border-outline-variant p-space-sm"
                  >
                    <dt className="font-code-sm text-code-sm uppercase text-on-surface-variant">{item.label}</dt>
                    <dd className="font-label-md text-label-md text-on-surface font-bold mt-1">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="space-y-space-lg">
                {page.sections.map((section) => (
                  <section key={section.heading} className="space-y-space-xs">
                    <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase font-bold">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph, index) => (
                      <p key={index} className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-high border border-on-surface p-space-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase font-bold">
                  Ready to explore services?
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Browse active contracts or sign in to manage your orders.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm shrink-0">
                <Link
                  href="/gigs"
                  className="bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold px-space-md py-2 border border-primary hover:bg-primary-container transition-colors inline-flex items-center gap-1"
                >
                  Explore Gigs
                  <Icon name="arrow_forward" className="text-base" />
                </Link>
                <Link
                  href="/orders"
                  className="bg-surface-container-lowest text-on-surface font-label-sm text-label-sm uppercase font-bold px-space-md py-2 border border-on-surface hover:bg-surface-container transition-colors"
                >
                  View Orders
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
