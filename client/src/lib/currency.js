export const BASE_CURRENCY = "INR";

export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", rate: 1, locale: "en-IN" },
  { code: "USD", symbol: "$", name: "US Dollar", rate: 0.012, locale: "en-US" },
  { code: "EUR", symbol: "€", name: "Euro", rate: 0.011, locale: "en-IE" },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 0.0094, locale: "en-GB" },
  { code: "AED", symbol: "AED", name: "UAE Dirham", rate: 0.044, locale: "en-AE" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rate: 0.0165, locale: "en-CA" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", rate: 0.0185, locale: "en-AU" },
];

export const CURRENCY_MAP = Object.fromEntries(CURRENCIES.map((c) => [c.code, c]));

export function convertFromInr(amountInInr, targetCode = BASE_CURRENCY) {
  const numeric = Number(amountInInr) || 0;
  const spec = CURRENCY_MAP[targetCode] || CURRENCY_MAP[BASE_CURRENCY];
  return Math.round((numeric * spec.rate + Number.EPSILON) * 100) / 100;
}

export function convertToInr(amountInDisplay, sourceCode = BASE_CURRENCY) {
  const numeric = Number(amountInDisplay) || 0;
  const spec = CURRENCY_MAP[sourceCode] || CURRENCY_MAP[BASE_CURRENCY];
  if (!spec.rate) return numeric;
  return Math.round((numeric / spec.rate + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amountInInr, targetCode = BASE_CURRENCY, { compact = false, decimals } = {}) {
  const spec = CURRENCY_MAP[targetCode] || CURRENCY_MAP[BASE_CURRENCY];
  const converted = convertFromInr(amountInInr, spec.code);

  if (compact) {
    return new Intl.NumberFormat(spec.locale, {
      style: "currency",
      currency: spec.code,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(converted);
  }

  const fractionDigits =
    decimals !== undefined ? decimals : Number.isInteger(converted) ? 0 : 2;

  return new Intl.NumberFormat(spec.locale, {
    style: "currency",
    currency: spec.code,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(converted);
}
