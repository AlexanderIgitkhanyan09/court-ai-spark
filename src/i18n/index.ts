import { useMemo } from "react";

import { useLang, type Lang } from "@/lib/prefs";
import { en, type Dict } from "./en";
import { hy } from "./hy";
import { ru } from "./ru";

export type { Lang };

/** A piece of data written in all three languages. */
export type L = Record<Lang, string>;

const DICTS: Record<Lang, Dict> = { en, hy, ru };

export const LOCALES: Record<Lang, string> = { en: "en-US", hy: "hy-AM", ru: "ru-RU" };

/** Each language's own name, shown on the switch in that language. */
export const LANG_LABEL: Record<Lang, { short: string; name: string }> = {
  hy: { short: "Հայ", name: "Հայերեն" },
  ru: { short: "Рус", name: "Русский" },
  en: { short: "Eng", name: "English" },
};

const cap = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/*
 * Some browsers ship without Armenian locale data and quietly fall back to English.
 * Armenian dates are then written out by hand, and numbers borrow Russian formatting,
 * which uses the same separators (1 234,5).
 */
const HAS_HY =
  typeof Intl !== "undefined" && Intl.DateTimeFormat.supportedLocalesOf(["hy-AM"]).length > 0;
const HY_MONTHS = [
  "հնվ",
  "փտվ",
  "մրտ",
  "ապր",
  "մյս",
  "հնս",
  "հլս",
  "օգս",
  "սեպ",
  "հոկ",
  "նոյ",
  "դեկ",
];
const HY_WEEKDAYS = [
  "կիրակի",
  "երկուշաբթի",
  "երեքշաբթի",
  "չորեքշաբթի",
  "հինգշաբթի",
  "ուրբաթ",
  "շաբաթ",
];
const handWrittenHy = (lang: Lang) => lang === "hy" && !HAS_HY;

/**
 * The visitor's language with everything that depends on it.
 * The server always renders English; the saved language takes over right after hydration.
 */
export function useI18n() {
  const [lang, setLang] = useLang();
  return useMemo(() => {
    const locale = LOCALES[lang];
    const t = DICTS[lang];
    const byHand = handWrittenHy(lang);
    const num = (n: number) => n.toLocaleString(byHand ? LOCALES.ru : locale);
    return {
      lang,
      setLang,
      locale,
      t,
      /** pick this language out of a three-language value */
      tr: (l: L) => l[lang] ?? l.en,
      num,
      amd: (n: number) => `${num(n)} ֏`,
      /** "Dec 1", "1 дек.", "1 դեկ." */
      shortDate: (d: Date) =>
        byHand
          ? `${d.getDate()} ${HY_MONTHS[d.getMonth()]}.`
          : new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(d),
      /** "Tonight", "Tomorrow", or the weekday counted from today */
      dayLabel: (offset: number, today: Date | null) => {
        if (offset === 0) return t.common.tonight;
        if (offset === 1) return t.common.tomorrow;
        if (!today) return t.common.inDays(offset);
        const d = new Date(today);
        d.setDate(d.getDate() + offset);
        return cap(
          byHand
            ? HY_WEEKDAYS[d.getDay()]!
            : new Intl.DateTimeFormat(locale, { weekday: "long" }).format(d),
        );
      },
    };
    // setLang is stable in behaviour; lang is the only input
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
}

export type I18n = ReturnType<typeof useI18n>;
