"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

const PackageContext = createContext(null);
const TIER_ORDER = ["basic", "standard", "premium"];

export function PackageProvider({ packages, addOns = [], gigId, gigSlug = "", gigTitle = "", gigImage = null, sellerId, sellerName = "", children }) {
  const available = useMemo(() => TIER_ORDER.filter((t) => packages?.[t]), [packages]);
  const [tier, setTier] = useState(available.includes("standard") ? "standard" : available[0]);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState([]);

  const select = useCallback((next, { scroll = false } = {}) => {
    setTier(next);
    if (scroll) document.getElementById("buy-box")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const toggleAddOn = useCallback((id) => {
    setSelectedAddOnIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const selectedAddOns = useMemo(
    () => (addOns ?? []).filter((a, i) => selectedAddOnIds.includes(a._id || a.title || String(i))),
    [addOns, selectedAddOnIds]
  );

  const activePkg = packages?.[tier];
  const addOnsPrice = useMemo(() => selectedAddOns.reduce((sum, a) => sum + (Number(a.price) || 0), 0), [selectedAddOns]);
  const addOnsDays = useMemo(() => selectedAddOns.reduce((sum, a) => sum + (Number(a.deliveryDays) || 0), 0), [selectedAddOns]);
  const totalPrice = (Number(activePkg?.price) || 0) + addOnsPrice;
  const totalDeliveryDays = (Number(activePkg?.deliveryDays) || 0) + addOnsDays;

  const value = useMemo(
    () => ({
      packages,
      addOns,
      available,
      tier,
      select,
      selectedAddOnIds,
      selectedAddOns,
      toggleAddOn,
      totalPrice,
      totalDeliveryDays,
      gigId,
      gigSlug,
      gigTitle,
      gigImage,
      sellerId,
      sellerName,
    }),
    [packages, addOns, available, tier, select, selectedAddOnIds, selectedAddOns, toggleAddOn, totalPrice, totalDeliveryDays, gigId, gigSlug, gigTitle, gigImage, sellerId, sellerName]
  );

  return <PackageContext.Provider value={value}>{children}</PackageContext.Provider>;
}

export function usePackages() {
  const ctx = useContext(PackageContext);
  if (!ctx) throw new Error("usePackages must be used inside <PackageProvider>");
  return ctx;
}