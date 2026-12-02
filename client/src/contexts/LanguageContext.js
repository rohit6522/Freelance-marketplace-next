"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "hinglish", label: "Hinglish", native: "Hinglish" },
];

const TRANSLATIONS = {
  en: {
    explore: "Explore Gigs",
    orders: "My Orders",
    messages: "Messages",
    dashboard: "Dashboard",
    saved: "Saved Gigs",
    signIn: "Sign In",
    join: "Join",
    heroTitle: "Ship technical work with vetted specialists.",
    baseCurrencyNote: "Base transactions settle in INR (₹).",
  },
  hi: {
    explore: "सेवाएँ देखें",
    orders: "मेरे ऑर्डर",
    messages: "संदेश",
    dashboard: "डैशबोर्ड",
    saved: "सहेजे गए गिग",
    signIn: "साइन इन",
    join: "जुड़ें",
    heroTitle: "सत्यापित विशेषज्ञों के साथ तकनीकी कार्य पूरा करें।",
    baseCurrencyNote: "सभी आधार लेनदेन INR (₹) में संसाधित होते हैं।",
  },
  hinglish: {
    explore: "Gigs Explore Karein",
    orders: "Mere Orders",
    messages: "Messages",
    dashboard: "Dashboard",
    saved: "Saved Gigs",
    signIn: "Sign In",
    join: "Join Karein",
    heroTitle: "Vetted specialists ke saath apna tech project ship karein.",
    baseCurrencyNote: "Saare base transactions INR (₹) mein process hote hain.",
  },
};

const STORAGE_KEY = "gigcraft_language";

const LanguageContext = createContext({
  language: "en",
  languageInfo: LANGUAGES[0],
  languages: LANGUAGES,
  setLanguage: () => {},
  t: (key) => TRANSLATIONS.en[key] ?? key,
});

export function LanguageProvider({ children }) {
  const [language, setLangState] = useState("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && TRANSLATIONS[saved]) setLangState(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLanguage = useCallback((code) => {
    const valid = TRANSLATIONS[code] ? code : "en";
    setLangState(valid);
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key) => TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? key,
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      languageInfo: LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
      languages: LANGUAGES,
      setLanguage,
      t,
    }),
    [language, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
