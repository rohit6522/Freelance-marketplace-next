"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { FieldError } from "@/components/auth/FormParts";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useBrowse } from "./BrowseContext";
import { SELLER_TIER_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  DELIVERY_OPTIONS,
  EXPERIENCE_OPTIONS,
  PRICE_PRESETS,
  RATING_OPTIONS,
  TIER_VALUES,
  buildGigsHref,
  clearedParams,
  getActivePills,
} from "@/lib/gigParams";

const checkboxClass = "w-[18px] h-[18px] border border-on-surface accent-primary rounded-none";
const radioClass = "w-[18px] h-[18px] border border-on-surface accent-on-surface rounded-none";

const presetClass = (active) =>
  cn(
    "py-1.5 px-2 text-center font-code-sm text-code-sm border text-on-surface uppercase transition-colors",
    active
      ? "bg-surface-container-high border-on-surface font-semibold"
      : "bg-surface-container-low border-outline-variant hover:border-on-surface hover:bg-surface-container-high"
  );

const ALL_SECTION_KEYS = ["category", "tags", "delivery", "budget", "tier", "rating", "experience"];

function FilterAccordion({ title, index, summaryBadge, isOpen, onToggle, last = false, children }) {
  return (
    <details
      open={isOpen}
      onToggle={(e) => onToggle(e.currentTarget.open)}
      className={cn("gc-accordion pb-space-sm", !last && "border-b border-outline-variant")}
    >
      <summary className="list-none flex items-center justify-between gap-space-xs cursor-pointer py-1.5 select-none">
        <span className="flex items-center gap-1.5 min-w-0">
          <Icon
            name={isOpen ? "expand_more" : "chevron_right"}
            className="text-body-sm text-on-surface-variant shrink-0"
          />
          <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-bold truncate">
            {title}
          </span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          {!isOpen && summaryBadge && (
            <span className="bg-primary text-on-primary font-code-sm text-[10px] px-1.5 py-0.5 uppercase font-bold">
              {summaryBadge}
            </span>
          )}
          <span className="text-outline font-code-sm text-code-sm">[{index}]</span>
        </span>
      </summary>
      <div className="pt-space-sm">{children}</div>
    </details>
  );
}

function RadioGroup({ name, options, value, onChange, renderLabel }) {
  return (
    <div className="space-y-space-xs font-body-sm text-body-sm text-on-surface">
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <label key={option.value || "any"} className="flex items-center gap-space-xs cursor-pointer group py-0.5">
            <input
              type="radio"
              name={name}
              className={radioClass}
              checked={selected}
              onChange={() => onChange(option.value)}
            />
            {renderLabel ? (
              renderLabel(option, selected)
            ) : (
              <span className={cn("group-hover:text-primary", selected && "font-medium")}>{option.label}</span>
            )}
          </label>
        );
      })}
    </div>
  );
}

export default function FilterSidebar({ params, categories, popularTags = [] }) {
  const { go, basePath } = useBrowse();
  const { currency, currencyInfo, convert, toBaseInr, format } = useCurrency();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [openMap, setOpenMap] = useState(() =>
    Object.fromEntries(ALL_SECTION_KEYS.map((k) => [k, true]))
  );

  // Store budget inputs in the active display currency for intuitive editing
  const [draft, setDraft] = useState(() => ({
    categories: params.categories ?? [],
    tags: params.tags ?? [],
    tiers: params.tiers ?? [],
    delivery: params.delivery ?? "",
    experience: params.experience ?? "",
    rating: params.rating ?? "",
    minDisplay: params.minPrice !== "" ? String(Math.round(convert(Number(params.minPrice)))) : "",
    maxDisplay: params.maxPrice !== "" ? String(Math.round(convert(Number(params.maxPrice)))) : "",
  }));

  const activeCount = getActivePills(params).length;
  const allOpen = ALL_SECTION_KEYS.every((k) => openMap[k]);

  const toggleAllSections = () => {
    const next = !allOpen;
    setOpenMap(Object.fromEntries(ALL_SECTION_KEYS.map((k) => [k, next])));
  };

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const toggle = (key, value) =>
    set({ [key]: draft[key].includes(value) ? draft[key].filter((v) => v !== value) : [...draft[key], value] });

  const addCustomTag = () => {
    const clean = tagInput.trim().slice(0, 30);
    if (!clean) return;
    if (!draft.tags.some((t) => t.toLowerCase() === clean.toLowerCase()) && draft.tags.length < 10) {
      set({ tags: [...draft.tags, clean] });
    }
    setTagInput("");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const minD = draft.minDisplay === "" ? null : Number(draft.minDisplay);
    const maxD = draft.maxDisplay === "" ? null : Number(draft.maxDisplay);

    if ((minD !== null && !(minD >= 0)) || (maxD !== null && !(maxD >= 0))) {
      setError("Budget must be a positive number");
      return;
    }
    if (minD !== null && maxD !== null && minD > maxD) {
      setError("Min budget cannot be higher than Max");
      return;
    }

    const minPrice = minD !== null ? String(Math.round(toBaseInr(minD))) : "";
    const maxPrice = maxD !== null ? String(Math.round(toBaseInr(maxD))) : "";

    setError("");
    go(
      buildGigsHref(
        params,
        {
          categories: draft.categories,
          tags: draft.tags,
          tiers: draft.tiers,
          delivery: draft.delivery,
          experience: draft.experience,
          rating: draft.rating,
          minPrice,
          maxPrice,
          page: 1,
        },
        basePath
      )
    );
    setDrawerOpen(false);
  };

  const budgetSummary =
    draft.minDisplay || draft.maxDisplay
      ? `${draft.minDisplay || "0"}-${draft.maxDisplay || "∞"} ${currency}`
      : null;

  return (
    <aside className="lg:col-span-3 bg-surface-container-lowest border border-outline-variant p-space-md">
      <div className="flex items-center justify-between pb-space-sm border-b border-outline-variant mb-space-sm">
        <div className="flex items-center gap-space-xs">
          <Icon name="tune" className="text-primary text-body-md" />
          <h2 className="font-headline-sm text-headline-sm uppercase text-on-surface">Filters</h2>
        </div>
        <div className="flex items-center gap-space-xs">
          <span className="font-code-sm text-code-sm bg-surface-container-high px-1.5 py-0.5 text-on-surface font-semibold">
            {activeCount}
          </span>
          <button
            type="button"
            aria-expanded={allOpen}
            onClick={toggleAllSections}
            className="font-code-sm text-[11px] uppercase underline text-primary hover:text-primary-container"
          >
            {allOpen ? "Hide All" : "Unhide All"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Trigger */}
      <button
        type="button"
        onClick={() => setDrawerOpen((o) => !o)}
        aria-expanded={drawerOpen}
        className="lg:hidden w-full mb-space-md flex items-center justify-between px-space-sm py-2 bg-surface-container-low border border-outline-variant font-label-sm text-label-sm uppercase font-bold text-on-surface"
      >
        <span>{drawerOpen ? "Hide Filters" : `Show Filters (${activeCount} active)`}</span>
        <Icon name={drawerOpen ? "close" : "filter_list"} className="text-body-md" />
      </button>

      <form onSubmit={onSubmit} className={cn("space-y-space-sm", drawerOpen ? "block" : "hidden", "lg:block")}>
        {/* 01 Service type */}
        <FilterAccordion
          title="Service Type"
          index="01"
          isOpen={openMap.category}
          onToggle={(val) => setOpenMap((m) => ({ ...m, category: val }))}
          summaryBadge={draft.categories.length > 0 ? `${draft.categories.length} sel` : null}
        >
          <div className="space-y-space-xs font-body-sm text-body-sm text-on-surface">
            {categories.map((category) => {
              const checked = draft.categories.includes(category.slug);
              return (
                <label key={category._id} className="flex items-center justify-between cursor-pointer group py-0.5">
                  <span className="flex items-center gap-space-xs">
                    <input
                      type="checkbox"
                      className={checkboxClass}
                      checked={checked}
                      onChange={() => toggle("categories", category.slug)}
                    />
                    <span className={cn("group-hover:text-primary", checked && "font-medium")}>{category.name}</span>
                  </span>
                  <span className="font-code-sm text-code-sm text-secondary">{category.gigCount}</span>
                </label>
              );
            })}
            {categories.length === 0 && <p className="text-on-surface-variant">Categories unavailable.</p>}
          </div>
        </FilterAccordion>

        {/* 02 Skills & Tags */}
        <FilterAccordion
          title="Skills & Tags"
          index="02"
          isOpen={openMap.tags}
          onToggle={(val) => setOpenMap((m) => ({ ...m, tags: val }))}
          summaryBadge={draft.tags.length > 0 ? `${draft.tags.length} tag${draft.tags.length > 1 ? "s" : ""}` : null}
        >
          <div className="space-y-space-xs">
            <div className="flex gap-1">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder="Add skill (e.g. React)..."
                aria-label="Custom skill or tag filter"
                className="flex-1 min-w-0 bg-surface-container-low border border-outline-variant px-2 py-1 font-code-sm text-code-sm text-on-surface focus:outline-none focus:border-on-surface"
              />
              <button
                type="button"
                onClick={addCustomTag}
                className="px-2 py-1 bg-on-surface text-surface-container-lowest font-code-sm text-code-sm uppercase font-bold"
              >
                Add
              </button>
            </div>

            {draft.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {draft.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 bg-primary text-on-primary font-code-sm text-[11px] px-1.5 py-0.5"
                  >
                    {tag}
                    <button
                      type="button"
                      aria-label={`Remove tag ${tag}`}
                      onClick={() => set({ tags: draft.tags.filter((t) => t !== tag) })}
                      className="hover:opacity-80"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {popularTags.length > 0 && (
              <div className="pt-1">
                <span className="font-code-sm text-[11px] uppercase text-on-surface-variant block mb-1">
                  Popular Tags:
                </span>
                <div className="flex flex-wrap gap-1">
                  {popularTags.slice(0, 10).map((item) => {
                    const label = item.tag || item;
                    const active = draft.tags.some((t) => t.toLowerCase() === label.toLowerCase());
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          set({
                            tags: active
                              ? draft.tags.filter((t) => t.toLowerCase() !== label.toLowerCase())
                              : [...draft.tags, label].slice(0, 10),
                          })
                        }
                        className={cn(
                          "font-code-sm text-[11px] px-1.5 py-0.5 border transition-colors",
                          active
                            ? "bg-surface-container-high border-on-surface font-bold text-on-surface"
                            : "bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-on-surface"
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </FilterAccordion>

        {/* 03 Delivery */}
        <FilterAccordion
          title="Delivery Time"
          index="03"
          isOpen={openMap.delivery}
          onToggle={(val) => setOpenMap((m) => ({ ...m, delivery: val }))}
          summaryBadge={draft.delivery ? `${draft.delivery}d` : null}
        >
          <RadioGroup
            name="delivery"
            options={DELIVERY_OPTIONS}
            value={draft.delivery}
            onChange={(value) => set({ delivery: value })}
          />
        </FilterAccordion>

        {/* 04 Budget synced to currency */}
        <FilterAccordion
          title={`Budget (${currency})`}
          index="04"
          isOpen={openMap.budget}
          onToggle={(val) => setOpenMap((m) => ({ ...m, budget: val }))}
          summaryBadge={budgetSummary}
        >
          <div className="grid grid-cols-2 gap-space-xs mb-space-sm">
            {[
              ["Min", "minDisplay", "budgetMin"],
              ["Max", "maxDisplay", "budgetMax"],
            ].map(([label, key, id]) => (
              <div key={key}>
                <label htmlFor={id} className="block font-label-sm text-label-sm text-secondary uppercase mb-1">
                  {label}
                </label>
                <div className="flex items-center border border-outline bg-surface-container-lowest">
                  <span className="px-2 font-code-sm text-code-sm bg-surface-container-high text-on-surface border-r border-outline font-bold">
                    {currencyInfo.symbol}
                  </span>
                  <input
                    id={id}
                    type="number"
                    min="0"
                    inputMode="decimal"
                    placeholder={key === "minDisplay" ? "0" : "Any"}
                    value={draft[key]}
                    onChange={(e) => set({ [key]: e.target.value })}
                    className="w-full font-code-sm text-code-sm py-1.5 px-2 bg-transparent text-on-surface focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
          <FieldError message={error} />
          <div className="grid grid-cols-2 gap-space-xs mt-space-xs">
            {PRICE_PRESETS.map((preset) => {
              const minD = preset.min ? String(Math.round(convert(Number(preset.min)))) : "";
              const maxD = preset.max ? String(Math.round(convert(Number(preset.max)))) : "";
              const presetText =
                preset.min && preset.max
                  ? `${format(Number(preset.min), { decimals: 0 })} - ${format(Number(preset.max), { decimals: 0 })}`
                  : preset.min
                    ? `${format(Number(preset.min), { decimals: 0 })}+`
                    : `Under ${format(Number(preset.max), { decimals: 0 })}`;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => set({ minDisplay: minD, maxDisplay: maxD })}
                  className={presetClass(draft.minDisplay === minD && draft.maxDisplay === maxD)}
                >
                  {presetText}
                </button>
              );
            })}
          </div>
        </FilterAccordion>

        {/* 05 Seller tier */}
        <FilterAccordion
          title="Seller Tier"
          index="05"
          isOpen={openMap.tier}
          onToggle={(val) => setOpenMap((m) => ({ ...m, tier: val }))}
          summaryBadge={draft.tiers.length > 0 ? `${draft.tiers.length} sel` : null}
        >
          <div className="space-y-space-xs font-body-sm text-body-sm text-on-surface">
            {TIER_VALUES.map((tier) => {
              const checked = draft.tiers.includes(tier);
              return (
                <label key={tier} className="flex items-center justify-between cursor-pointer group py-0.5">
                  <span className="flex items-center gap-space-xs">
                    <input
                      type="checkbox"
                      className={checkboxClass}
                      checked={checked}
                      onChange={() => toggle("tiers", tier)}
                    />
                    <span className={cn("group-hover:text-primary", checked && "font-medium")}>
                      {SELLER_TIER_LABELS[tier]}
                    </span>
                  </span>
                  {tier === "pro_verified" && (
                    <span className="bg-primary text-on-primary font-code-sm text-label-sm px-1 font-bold">PRO</span>
                  )}
                </label>
              );
            })}
          </div>
        </FilterAccordion>

        {/* 06 Rating */}
        <FilterAccordion
          title="Review Score"
          index="06"
          isOpen={openMap.rating}
          onToggle={(val) => setOpenMap((m) => ({ ...m, rating: val }))}
          summaryBadge={draft.rating ? `${draft.rating}★+` : null}
        >
          <RadioGroup
            name="rating"
            options={RATING_OPTIONS}
            value={draft.rating}
            onChange={(value) => set({ rating: value })}
            renderLabel={(option, selected) =>
              option.value ? (
                <div className="flex items-center text-on-surface">
                  <Icon name="star" filled className="text-[16px] text-tertiary mr-1" />
                  <span className={cn(selected && "font-semibold")}>{option.label}</span>
                </div>
              ) : (
                <span className={cn("group-hover:text-primary", selected && "font-medium")}>{option.label}</span>
              )
            }
          />
        </FilterAccordion>

        {/* 07 Experience */}
        <FilterAccordion
          title="Seller Experience"
          index="07"
          last
          isOpen={openMap.experience}
          onToggle={(val) => setOpenMap((m) => ({ ...m, experience: val }))}
          summaryBadge={draft.experience ? `${draft.experience}y+` : null}
        >
          <RadioGroup
            name="experience"
            options={EXPERIENCE_OPTIONS}
            value={draft.experience}
            onChange={(value) => set({ experience: value })}
          />
        </FilterAccordion>

        {/* Sticky Buttons */}
        <div className="sticky bottom-2 bg-surface-container-lowest pt-space-sm border-t border-outline-variant space-y-space-xs">
          <button
            type="submit"
            className="w-full bg-primary text-on-primary font-label-md text-label-md py-2.5 uppercase tracking-wider font-bold border border-primary hover:bg-primary-container shadow-[2px_2px_0px_#0b1c30] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
          >
            Apply Filters
          </button>
          <button
            type="button"
            onClick={() => {
              set({
                categories: [],
                tags: [],
                tiers: [],
                delivery: "",
                experience: "",
                rating: "",
                minDisplay: "",
                maxDisplay: "",
              });
              go(buildGigsHref(clearedParams(params), {}, basePath));
              setDrawerOpen(false);
            }}
            className="w-full bg-surface-container-lowest text-on-surface font-label-md text-label-md py-2 uppercase tracking-wider font-bold border border-on-surface hover:bg-surface-container-high transition-colors"
          >
            Reset All
          </button>
        </div>
      </form>
    </aside>
  );
}
