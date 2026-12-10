"use client";

import { useEffect, useState } from "react";

const ORDER = ["system", "light", "dark"];
const LABELS = { system: "Auto", light: "Light", dark: "Dark" };

export default function ThemeToggle() {
  const [theme, setTheme] = useState("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maieutic.theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {}
  }, []);

  function cycle() {
    const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
    setTheme(next);
    try {
      if (next === "system") {
        localStorage.removeItem("maieutic.theme");
        delete document.documentElement.dataset.theme;
      } else {
        localStorage.setItem("maieutic.theme", next);
        document.documentElement.dataset.theme = next;
      }
    } catch {}
  }

  return (
    <button type="button" className="btn btn-ghost btn-small" onClick={cycle} aria-label="Change theme">
      Theme: {LABELS[theme]}
    </button>
  );
}