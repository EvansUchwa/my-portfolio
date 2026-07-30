"use client";

import React, {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

function getDefaultTheme() {
  if (typeof window !== "undefined") {
    const storedTheme = localStorage.getItem("edsv-theme");
    if (storedTheme) {
      document.documentElement.classList.toggle("dark", storedTheme === "dark");
      return storedTheme;
    }
    return "light";
  }
  return "light";
}

type ThemeContextType = {
  theme: string;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

type ContextProviderProps = {
  children: React.ReactNode;
};

export function AppThemeContextProvider({
  children,
}: PropsWithChildren<ContextProviderProps>) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    setTheme(getDefaultTheme());
  }, []);

  const toggleTheme = useCallback(() => {
    if (typeof window === "undefined") return;

    const nextTheme = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";

    window.localStorage.setItem("edsv-theme", nextTheme);
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark");
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
    }),
    [theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error(
      "useAppTheme must be used within an AppThemeContextProvider"
    );
  }
  return context;
}
