"use client";

import { useLayoutEffect } from "react";
import { MoonIcon, SunIcon } from "./icons";

type Theme = "dark" | "light";

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem("theme");
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

// The theme lives in the data-theme attribute on <html>. An inline script in
// the layout applies the saved choice before first paint; this button flips
// it and saves it. Both icons are always rendered and CSS shows the right
// one, so the server and client markup match.
export function ThemeToggle() {
  // In development, React Strict Mode resets <html> attributes on remount.
  // Re-apply the saved theme. This does nothing in production.
  useLayoutEffect(() => {
    const theme = storedTheme();
    if (theme) document.documentElement.setAttribute("data-theme", theme);
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next: Theme =
      root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be unavailable (private mode). The theme still switches.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between dark and light theme"
      title="Switch theme"
      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:text-fg"
    >
      <SunIcon className="light:hidden" width={18} height={18} />
      <MoonIcon className="hidden light:block" width={18} height={18} />
    </button>
  );
}
