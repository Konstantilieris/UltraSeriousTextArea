"use client";

import * as React from "react";
import { LoadingButton } from "@/components/ui/loading-button";

export function ThemeToggle() {
  const [mounted, setMounted] = React.useState(false);
  const [isDark, setIsDark] = React.useState(false); // Default to light mode

  React.useEffect(() => {
    setMounted(true);
    const html = document.documentElement;
    const currentlyDark = html.classList.contains("dark");
    setIsDark(currentlyDark);
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    const nextIsDark = !isDark;
    html.classList.toggle("dark", nextIsDark);
    try {
      // 1 year cookie; adjust domain/path if needed
      document.cookie = `theme=${
        nextIsDark ? "dark" : "light"
      }; Path=/; Max-Age=31536000; SameSite=Lax`;
      // optional: keep localStorage for other bits of your app
      localStorage.setItem("theme", nextIsDark ? "dark" : "light");
    } catch {}
    setIsDark(nextIsDark);
  };

  if (!mounted) {
    // Avoid rendering the wrong icon before hydration completes
    return (
      <LoadingButton
        variant="outline"
        size="sm"
        className="h-8 w-8 p-0"
        aria-label="Toggle theme"
        disabled
      />
    );
  }

  return (
    <LoadingButton
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      loading={false}
      className="h-8 w-8 p-0"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      {isDark ? (
        // Sun icon (switch to light)
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      ) : (
        // Moon icon (switch to dark)
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </LoadingButton>
  );
}
