import type { Locale } from "@/i18n/config";

/** A country's name in the page's language ("JP" -> "Japan", "Japon", "日本"). */
export function countryName(code: string, locale: Locale): string {
  try {
    // The short name is "Palestine"; the long one is a description of the territory.
    return new Intl.DisplayNames([locale], { type: "region", style: code === "PS" ? "short" : "long" }).of(code) ?? code;
  } catch {
    return code;
  }
}
