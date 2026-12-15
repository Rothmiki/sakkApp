import type { LocalizedText } from "@/types/chess";
import type { Locale } from "@/lib/i18n/dictionary";

export function pickText(value: LocalizedText | undefined, locale: Locale): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return locale === "hu" ? value.hu : value.en;
}

export function pickBilingual(en: string | undefined, hu: string | undefined, locale: Locale): string {
  if (locale === "hu" && hu && hu.trim().length > 0) return hu;
  return en ?? hu ?? "";
}

export function pickList(enList: string[], huList: string[] | undefined, locale: Locale): string[] {
  if (locale === "hu" && huList && huList.length > 0) return huList;
  return enList;
}
