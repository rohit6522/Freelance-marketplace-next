"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "color-scheme";
const ThemeContext = createContext({
  preference: "system",
  resolved: "light",
  setPreference: () => {},
  toggle: () => {},
});

const readSystemDark = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;

const applyMeta = (pref) => {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", pref === "light" || pref === "dark" ? pref : "light dark");
};

export function ThemeProvider({ children }) {
  const [preference, setPrefState] = useState("system");
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    setSystemDark(readSystemDark());
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        setPrefState(stored);
        applyMeta(stored);
      }
    } catch {
      // Ignore storage failures
    }

    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onMq = (e) => setSystemDark(e.matches);
    mq?.addEventListener?.("change", onMq);

    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return;
      const next = e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system";
      setPrefState(next);
      applyMeta(next);
    };
    window.addEventListener("storage", onStorage);

    return () => {
      mq?.removeEventListener?.("change", onMq);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const resolved = preference === "system" ? (systemDark ? "dark" : "light") : preference;

  const setPreference = useCallback((next) => {
    const valid = next === "light" || next === "dark" ? next : "system";
    setPrefState(valid);
    applyMeta(valid);
    try {
      if (valid === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggle = useCallback(() => {
    const target = resolved === "dark" ? "light" : "dark";
    const sys = systemDark ? "dark" : "light";
    setPreference(target === sys ? "system" : target);
  }, [resolved, systemDark, setPreference]);

  const value = useMemo(
    () => ({ preference, resolved, setPreference, toggle }),
    [preference, resolved, setPreference, toggle]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
