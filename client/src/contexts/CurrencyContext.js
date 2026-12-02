"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BASE_CURRENCY, CURRENCIES, CURRENCY_MAP, convertFromInr, convertToInr, formatCurrency } from "@/lib/currency";

const STORAGE_KEY = "gigcraft_currency";

const CurrencyContext = createContext({
  currency: BASE_CURRENCY,
  currencyInfo: CURRENCY_MAP[BASE_CURRENCY],
  currencies: CURRENCIES,
  setCurrency: () => {},
  format: (amount, opts) => formatCurrency(amount, BASE_CURRENCY, opts),
  convert: (amount) => amount,
  toBaseInr: (amount) => amount,
});

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(BASE_CURRENCY);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && CURRENCY_MAP[saved]) setCurrencyState(saved);
    } catch {
      // Ignore storage errors
    }
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue && CURRENCY_MAP[e.newValue]) {
        setCurrencyState(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setCurrency = useCallback((code) => {
    const valid = CURRENCY_MAP[code] ? code : BASE_CURRENCY;
    setCurrencyState(valid);
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const format = useCallback(
    (amountInInr, opts) => formatCurrency(amountInInr, currency, opts),
    [currency]
  );

  const convert = useCallback(
    (amountInInr) => convertFromInr(amountInInr, currency),
    [currency]
  );

  const toBaseInr = useCallback(
    (displayAmount) => convertToInr(displayAmount, currency),
    [currency]
  );

  const value = useMemo(
    () => ({
      currency,
      currencyInfo: CURRENCY_MAP[currency] || CURRENCY_MAP[BASE_CURRENCY],
      currencies: CURRENCIES,
      setCurrency,
      format,
      convert,
      toBaseInr,
    }),
    [currency, setCurrency, format, convert, toBaseInr]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);
