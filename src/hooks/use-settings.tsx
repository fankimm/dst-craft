"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type { Locale, LocaleSetting } from "@/lib/i18n";
import { detectLocale } from "@/lib/i18n";

export type ThemeSetting = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface SettingsContextValue {
  theme: ThemeSetting;
  resolvedTheme: ResolvedTheme;
  locale: LocaleSetting;
  resolvedLocale: Locale;
  devMenuEnabled: boolean;
  setTheme: (theme: ThemeSetting) => void;
  setLocale: (locale: LocaleSetting) => void;
  setDevMenuEnabled: (enabled: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

// SSR-safe defaults: must match on server and client initial render
const DEFAULT_THEME: ThemeSetting = "light";
const DEFAULT_LOCALE: LocaleSetting = "system";
const DEFAULT_DEV_MENU_ENABLED = true;
const SSR_RESOLVED_THEME: ResolvedTheme = "light";
/**
 * 앱 화면(`/`)의 서버 HTML은 한국어 라벨이다 — 실제 방문의 대부분이 한국이라, 영어로 바꾸면
 * 그 방문자들에게 하이드레이션 전까지 영어가 번쩍인다 (#232에서 재 보고 유지).
 */
const SSR_RESOLVED_LOCALE: Locale = "ko";
/** 주소가 하나뿐이고 메타데이터가 영어인 정보 페이지는 본문도 영어로 내보낸다 (#232) */
const ENGLISH_SSR_PATHS = new Set(["/about", "/privacy", "/terms"]);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveTheme(setting: ThemeSetting): ResolvedTheme {
  if (setting === "system") return getSystemTheme();
  return setting;
}

function resolveLocale(setting: LocaleSetting): Locale {
  if (setting === "system") return detectLocale();
  return setting;
}

function getInitialDevMenuEnabled(): boolean {
  if (typeof window === "undefined") return DEFAULT_DEV_MENU_ENABLED;
  const saved = localStorage.getItem("dst-dev-menu");
  return saved === null ? DEFAULT_DEV_MENU_ENABLED : saved === "1";
}

function applyTheme(resolved: ResolvedTheme) {
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", "#000000");
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  // Always initialize with fixed defaults to match SSR output
  const [mounted, setMounted] = useState(false);
  const [theme, setThemeState] = useState<ThemeSetting>(DEFAULT_THEME);
  const [locale, setLocaleState] = useState<LocaleSetting>(DEFAULT_LOCALE);
  const [devMenuEnabled, setDevMenuEnabledState] = useState<boolean>(getInitialDevMenuEnabled);

  const pathname = usePathname();
  const ssrLocale = ENGLISH_SSR_PATHS.has(pathname) ? "en" : SSR_RESOLVED_LOCALE;

  // Before mount, use SSR-safe resolved values to prevent hydration mismatch
  const resolvedTheme = useMemo(
    () => (mounted ? resolveTheme(theme) : SSR_RESOLVED_THEME),
    [theme, mounted]
  );
  const resolvedLocale = useMemo(
    () => (mounted ? resolveLocale(locale) : ssrLocale),
    [locale, mounted, ssrLocale]
  );

  const setTheme = useCallback((t: ThemeSetting) => {
    setThemeState(t);
    localStorage.setItem("dst-theme", t);
    applyTheme(resolveTheme(t));
  }, []);

  const setLocale = useCallback((l: LocaleSetting) => {
    setLocaleState(l);
    localStorage.setItem("dst-locale", l);
  }, []);

  const setDevMenuEnabled = useCallback((enabled: boolean) => {
    setDevMenuEnabledState(enabled);
    localStorage.setItem("dst-dev-menu", enabled ? "1" : "0");
  }, []);

  // Read saved preferences after mount (hydration-safe)
  useEffect(() => {
    const savedTheme =
      (localStorage.getItem("dst-theme") as ThemeSetting) || DEFAULT_THEME;
    const savedLocale =
      (localStorage.getItem("dst-locale") as LocaleSetting) || DEFAULT_LOCALE;
    setThemeState(savedTheme);
    setLocaleState(savedLocale);
    applyTheme(resolveTheme(savedTheme));
    setMounted(true);
  }, []);

  // Listen for system preference changes when theme is "system"
  useEffect(() => {
    if (!mounted || theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme(getSystemTheme());
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme, mounted]);

  // Update html lang attribute
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = resolvedLocale.replace("_", "-");
  }, [resolvedLocale, mounted]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      locale,
      resolvedLocale,
      devMenuEnabled,
      setTheme,
      setLocale,
      setDevMenuEnabled,
    }),
    [theme, resolvedTheme, locale, resolvedLocale, devMenuEnabled, setTheme, setLocale, setDevMenuEnabled]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
