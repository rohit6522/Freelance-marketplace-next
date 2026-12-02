"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Icon from "@/components/ui/Icon";
import Price from "@/components/ui/Price";
import * as gigService from "@/services/gigService";
import { cn } from "@/lib/utils";

function SearchBarInner({ variant = "desktop", onNavigate }) {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);

  const isMobile = variant === "mobile";
  const isHero = variant === "hero";

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setSuggestions(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const res = await gigService.suggestions(q);
        if (!cancelled) {
          setSuggestions(res.data);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) setSuggestions(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [value]);

  useEffect(() => {
    const onMouseDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  const flatItems = useMemo(() => {
    if (!suggestions) return [];
    const list = [];
    if (suggestions.didYouMean) {
      list.push({
        type: "correction",
        label: suggestions.didYouMean,
        href: `/explore?q=${encodeURIComponent(suggestions.didYouMean)}`,
      });
    }
    for (const c of suggestions.categories ?? []) {
      list.push({ type: "category", label: c.name, href: `/explore?category=${c.slug}` });
    }
    for (const t of suggestions.tags ?? []) {
      list.push({ type: "tag", label: t, href: `/explore?tags=${encodeURIComponent(t)}` });
    }
    for (const g of suggestions.gigs ?? []) {
      list.push({
        type: "gig",
        label: g.title,
        price: g.startingPrice,
        image: g.image,
        href: `/gigs/${g.slug}`,
      });
    }
    return list;
  }, [suggestions]);

  const navigate = (href, replaceValue) => {
    if (replaceValue !== undefined) setValue(replaceValue);
    setOpen(false);
    router.push(href);
    onNavigate?.();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeIndex >= 0 && flatItems[activeIndex]) {
      const picked = flatItems[activeIndex];
      navigate(picked.href, picked.type === "correction" ? picked.label : undefined);
      return;
    }
    const q = value.trim();
    navigate(q ? `/explore?${new URLSearchParams({ q }).toString()}` : "/explore");
  };

  const onKeyDown = (e) => {
    if (!open || flatItems.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? flatItems.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const showDropdown = open && value.trim().length >= 2 && (loading || Boolean(suggestions));

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative",
        isHero ? "w-full" : isMobile ? "w-full md:hidden" : "hidden md:block"
      )}
    >
      <search>
        <form
          onSubmit={handleSubmit}
          className={cn(
            "flex items-center bg-surface-container-lowest",
            isHero
              ? "border border-on-surface shadow-[2px_2px_0px_#0b1c30]"
              : "border border-outline"
          )}
        >
          <Icon
            name="search"
            className={cn("text-outline shrink-0", isHero ? "px-3 text-lg" : "px-space-xs text-body-md")}
          />
          <input
            type="search"
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
            }}
            onKeyDown={onKeyDown}
            placeholder={
              isHero
                ? 'Try "Next.js dashboard", "Figma system", "REST API"...'
                : "Search services, talent, or gigs..."
            }
            aria-label="Search gigs"
            aria-expanded={showDropdown}
            aria-controls={`search-listbox-${variant}`}
            maxLength={100}
            className={cn(
              "bg-transparent text-on-surface placeholder:text-outline focus:outline-none min-w-0",
              isHero
                ? "font-body-md text-body-md px-2 py-3 flex-1"
                : isMobile
                  ? "font-body-sm text-body-sm px-space-xs py-1.5 flex-1"
                  : "font-body-sm text-body-sm px-space-xs py-1.5 w-64 lg:w-80"
            )}
          />
          <button
            type="submit"
            className={cn(
              "bg-primary text-on-primary uppercase font-bold border-l border-primary hover:bg-primary-container transition-colors shrink-0",
              isHero ? "font-label-md text-label-md px-space-lg py-3" : "font-label-sm text-label-sm px-space-md py-1.5"
            )}
          >
            {isHero ? "Search Services" : "Search"}
          </button>
        </form>
      </search>

      {showDropdown && (
        <div
          id={`search-listbox-${variant}`}
          role="listbox"
          aria-label="Search suggestions"
          className="gc-dropdown absolute left-0 right-0 top-full mt-1 bg-surface-container-lowest border border-on-surface shadow-[3px_3px_0px_#0b1c30] z-50 max-h-96 overflow-y-auto"
        >
          {loading && !suggestions && (
            <div className="p-space-sm font-code-sm text-code-sm text-on-surface-variant">Searching catalog...</div>
          )}

          {suggestions && flatItems.length === 0 && !loading && (
            <div className="p-space-sm font-body-sm text-body-sm text-on-surface-variant">
              No direct matches found. Press Enter to browse all results.
            </div>
          )}

          {suggestions?.didYouMean && (
            <button
              type="button"
              role="option"
              aria-selected={activeIndex === 0}
              onClick={() =>
                navigate(`/explore?q=${encodeURIComponent(suggestions.didYouMean)}`, suggestions.didYouMean)
              }
              className={cn(
                "w-full text-left px-space-sm py-2 border-b border-outline-variant flex items-center gap-2 font-body-sm text-body-sm",
                activeIndex === 0 ? "bg-surface-container-high" : "bg-surface-container-low hover:bg-surface-container"
              )}
            >
              <Icon name="spellcheck" className="text-primary text-base" />
              <span>
                Did you mean: <strong className="text-primary underline">{suggestions.didYouMean}</strong>?
              </span>
            </button>
          )}

          {(suggestions?.categories ?? []).length > 0 && (
            <div className="p-space-xs border-b border-outline-variant">
              <span className="px-2 py-0.5 font-code-sm text-[10px] uppercase text-on-surface-variant block">
                Categories
              </span>
              {suggestions.categories.map((c) => {
                const idx = flatItems.findIndex((x) => x.type === "category" && x.label === c.name);
                return (
                  <Link
                    key={c._id}
                    href={`/explore?category=${c.slug}`}
                    role="option"
                    aria-selected={activeIndex === idx}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className={cn(
                      "flex items-center justify-between px-2 py-1.5 font-body-sm text-body-sm text-on-surface",
                      activeIndex === idx ? "bg-surface-container-high" : "hover:bg-surface-container-low"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon name="category" className="text-primary text-base" />
                      {c.name}
                    </span>
                    <span className="font-code-sm text-[11px] uppercase text-on-surface-variant">Category</span>
                  </Link>
                );
              })}
            </div>
          )}

          {(suggestions?.tags ?? []).length > 0 && (
            <div className="p-space-xs border-b border-outline-variant">
              <span className="px-2 py-0.5 font-code-sm text-[10px] uppercase text-on-surface-variant block">
                Skills &amp; Tags
              </span>
              <div className="flex flex-wrap gap-1 px-2 py-1">
                {suggestions.tags.map((t) => {
                  const idx = flatItems.findIndex((x) => x.type === "tag" && x.label === t);
                  return (
                    <Link
                      key={t}
                      href={`/explore?tags=${encodeURIComponent(t)}`}
                      role="option"
                      aria-selected={activeIndex === idx}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className={cn(
                        "font-code-sm text-code-sm px-2 py-0.5 border border-outline-variant",
                        activeIndex === idx
                          ? "bg-primary text-on-primary border-primary"
                          : "bg-surface-container-low text-on-surface hover:border-on-surface"
                      )}
                    >
                      #{t}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {(suggestions?.gigs ?? []).length > 0 && (
            <div className="p-space-xs">
              <span className="px-2 py-0.5 font-code-sm text-[10px] uppercase text-on-surface-variant block">
                Matching Services
              </span>
              {suggestions.gigs.map((g) => {
                const idx = flatItems.findIndex((x) => x.type === "gig" && x.href === `/gigs/${g.slug}`);
                return (
                  <Link
                    key={g._id}
                    href={`/gigs/${g.slug}`}
                    role="option"
                    aria-selected={activeIndex === idx}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className={cn(
                      "flex items-center justify-between gap-space-sm px-2 py-1.5",
                      activeIndex === idx ? "bg-surface-container-high" : "hover:bg-surface-container-low"
                    )}
                  >
                    <span className="font-body-sm text-body-sm text-on-surface truncate">{g.title}</span>
                    <span className="font-code-sm text-code-sm font-bold text-primary shrink-0">
                      <Price amount={g.startingPrice} />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchBar({ variant = "desktop", onNavigate }) {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "h-9 bg-surface-container-low border border-outline-variant",
            variant === "hero" ? "w-full h-12" : variant === "mobile" ? "w-full md:hidden" : "hidden md:block w-80"
          )}
        />
      }
    >
      <SearchBarInner variant={variant} onNavigate={onNavigate} />
    </Suspense>
  );
}
