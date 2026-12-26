import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { SiteSettings } from "@/lib/types";

export function useSite() {
  return useQuery({ queryKey: ["site"], queryFn: () => apiGet<SiteSettings>("/site"), staleTime: 60_000, retry: false });
}

// Admin theme → whole site: the app's Tailwind classes use the sky (primary) and emerald (accent)
// palettes, so re-pointing those CSS variables re-themes every page without touching components.
const SHADES: [string, number][] = [["50", 8], ["100", 16], ["200", 30], ["300", 50], ["400", 75], ["500", 90]];
function palette(root: HTMLElement, name: string, hex: string) {
  for (const [shade, pct] of SHADES) root.style.setProperty(`--color-${name}-${shade}`, `color-mix(in oklab, ${hex} ${pct}%, white)`);
  root.style.setProperty(`--color-${name}-600`, hex);
  root.style.setProperty(`--color-${name}-700`, `color-mix(in oklab, ${hex} 82%, black)`);
  root.style.setProperty(`--color-${name}-800`, `color-mix(in oklab, ${hex} 65%, black)`);
  root.style.setProperty(`--color-${name}-900`, `color-mix(in oklab, ${hex} 50%, black)`);
}

export function ThemeApplier() {
  const { data } = useSite();
  useEffect(() => {
    if (!data) return;
    const root = document.documentElement;
    if (/^#[0-9a-f]{6}$/i.test(data.primary_color)) palette(root, "sky", data.primary_color);
    if (/^#[0-9a-f]{6}$/i.test(data.accent_color)) palette(root, "emerald", data.accent_color);
    if (data.heading_font) root.style.setProperty("--font-heading", `'${data.heading_font}', serif`);
    document.title = `${data.brand_name} — Your AI Mentor for Government Exams`;
  }, [data]);
  return null;
}
