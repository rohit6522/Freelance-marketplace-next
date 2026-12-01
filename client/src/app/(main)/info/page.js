import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { INFO_SECTIONS } from "@/lib/infoPages";

export const metadata = {
  title: "Platform Information & Policies",
  description: "Documentation, escrow standards, trust guidelines, and legal terms for GigCraft.",
};

export default function InfoIndexPage() {
  return (
    <div className="w-full">
      <section className="w-full bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-space-xs font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-space-sm"
          >
            <Link className="hover:text-primary transition-colors" href="/">
              Home
            </Link>
            <span className="text-outline-variant">/</span>
            <span className="text-on-surface font-bold">Platform Info</span>
          </nav>

          <div className="inline-flex items-center gap-space-xs bg-surface-container-high px-space-xs py-0.5 mb-space-xs">
            <span className="w-1.5 h-1.5 bg-primary" aria-hidden="true" />
            <span className="font-code-sm text-code-sm text-on-surface font-semibold tracking-widest uppercase">
              DOCUMENTATION // STANDARDS
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight uppercase">
            Platform Guides &amp; Policies
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs max-w-2xl">
            Technical documentation covering GigCraft&apos;s simulated milestone escrow, seller verification tiers,
            support channels, and marketplace terms.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl space-y-space-xl">
        {INFO_SECTIONS.map((group) => (
          <div key={group.group} className="space-y-space-md">
            <h2 className="font-headline-md text-headline-md text-on-surface uppercase tracking-tight border-b border-outline-variant pb-space-xs">
              {group.group}
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              {group.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/info/${item.slug}`}
                    className="h-full bg-surface-container-lowest border border-outline-variant hover:border-on-surface hover:shadow-[3px_3px_0px_#0b1c30] transition-all p-space-md flex flex-col justify-between gap-space-sm group"
                  >
                    <div>
                      <span className="font-code-sm text-code-sm text-primary uppercase block mb-space-xs">
                        {item.eyebrow}
                      </span>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold uppercase group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">{item.summary}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-label-sm text-label-sm uppercase font-bold text-on-surface group-hover:text-primary">
                      Read Specification
                      <Icon name="arrow_forward" className="text-base" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
