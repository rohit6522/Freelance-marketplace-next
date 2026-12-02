"use client";

import CheckoutPanel from "./CheckoutPanel";

export default function CheckoutForm({ summary, initialAddOnKeys = [] }) {
  return <CheckoutPanel summary={summary} initialAddOnKeys={initialAddOnKeys} />;
}
