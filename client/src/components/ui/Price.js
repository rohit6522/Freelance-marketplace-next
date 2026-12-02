"use client";

import { useCurrency } from "@/contexts/CurrencyContext";

export default function Price({ amount, compact = false, decimals, className }) {
  const { format } = useCurrency();
  return <span className={className}>{format(amount, { compact, decimals })}</span>;
}
