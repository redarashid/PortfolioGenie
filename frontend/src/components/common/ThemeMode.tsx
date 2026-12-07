import { useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { ThemeModeContext, useThemeMode } from "./ThemeModeContext";
import type { ThemeMode } from "./ThemeModeContext";

const STORAGE_KEY = "folio:color-mode";

function readStoredMode(): ThemeMode {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState(readStoredMode);
  const [storageError, setStorageError] = useState("");

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
  }, [mode]);

  const toggleMode = () => {
    const nextMode = mode === "dark" ? "light" : "dark";
    setMode(nextMode);
    try {
      localStorage.setItem(STORAGE_KEY, nextMode);
      setStorageError("");
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? `Theme changed for this session, but could not be saved: ${error.message}`
          : "Theme changed for this session, but could not be saved.",
      );
    }
  };

  return (
    <ThemeModeContext.Provider value={{ mode, toggleMode }}>
      {children}
      {storageError && (
        <p
          className="fixed bottom-4 left-4 z-[100] max-w-sm rounded-lg bg-rose-700 px-4 py-3 text-sm text-white shadow-xl"
          role="alert"
        >
          {storageError}
        </p>
      )}
    </ThemeModeContext.Provider>
  );
}

export default function ThemeToggle({
  className = "",
}: {
  className?: string;
}) {
  const { mode, toggleMode } = useThemeMode();
  const nextMode = mode === "dark" ? "light" : "dark";
  const Icon = mode === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleMode}
      aria-label={`Switch to ${nextMode} mode`}
      aria-pressed={mode === "dark"}
      title={`Switch to ${nextMode} mode`}
      className={`theme-toggle grid size-10 shrink-0 place-items-center rounded-lg border border-current/20 text-current transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-folio-purple ${className}`}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}
