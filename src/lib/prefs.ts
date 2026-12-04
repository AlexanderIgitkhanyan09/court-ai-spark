import { useEffect, useSyncExternalStore } from "react";

/**
 * Three app-wide switches, remembered in localStorage:
 *  - board: "day" (light whiteboard) or "night" (navy board) — sets the `night` class on <html>
 *  - units: "metric" (km/h, cm) or "imperial" (mph, in)
 *  - lang: "en", "hy" (Armenian) or "ru" (Russian) — sets the lang attribute on <html>
 */

export type Board = "day" | "night";
export type Units = "metric" | "imperial";
export type Lang = "en" | "hy" | "ru";

export const LANGS: Lang[] = ["hy", "ru", "en"];

type Prefs = { board: Board; units: Units; lang: Lang };

const KEY = "courttime-prefs";
const DEFAULTS: Prefs = { board: "day", units: "metric", lang: "en" };

let state: Prefs = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    /* storage blocked: keep defaults */
  }
  if (!LANGS.includes(state.lang)) state = { ...state, lang: "en" };
}

function set(patch: Partial<Prefs>) {
  state = { ...state, ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage blocked: the switch still works for this visit */
  }
  const root = document.documentElement;
  root.classList.toggle("night", state.board === "night");
  root.lang = state.lang;
  root.classList.remove("i18n-wait");
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function usePref<K extends keyof Prefs>(key: K): Prefs[K] {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state[key];
    },
    () => DEFAULTS[key],
  );
}

export function useBoard() {
  return [usePref("board"), (board: Board) => set({ board })] as const;
}

export function useUnits() {
  return [usePref("units"), (units: Units) => set({ units })] as const;
}

export function useLang() {
  return [usePref("lang"), (lang: Lang) => set({ lang })] as const;
}

/**
 * The server renders English. When another language is saved, the boot script hides the
 * page until that language has rendered, so English never flashes first. This shows it again.
 */
export function useRevealWhenLangReady(lang: Lang) {
  useEffect(() => {
    load();
    if (lang === state.lang) document.documentElement.classList.remove("i18n-wait");
  }, [lang]);
}

/** Runs before first paint (inlined in <head>): night board and saved language, no flash. */
export const bootScript = `try{var d=document.documentElement,p=JSON.parse(localStorage.getItem("${KEY}")||"{}");if(p.board==="night")d.classList.add("night");if(p.lang==="hy"||p.lang==="ru"){d.lang=p.lang;d.classList.add("i18n-wait")}}catch(e){}`;

/* ---------- unit formatting ---------- */

export type UnitLabels = { kmh: string; mph: string; cm: string; in: string };
const UNITS_EN: UnitLabels = { kmh: "km/h", mph: "mph", cm: "cm", in: "in" };

export function speed(kmh: number, units: Units, u: UnitLabels = UNITS_EN) {
  return units === "metric"
    ? { value: kmh.toFixed(1), unit: u.kmh }
    : { value: (kmh * 0.621371).toFixed(1), unit: u.mph };
}

export function height(cm: number, units: Units, u: UnitLabels = UNITS_EN) {
  return units === "metric"
    ? { value: cm.toFixed(0), unit: u.cm }
    : { value: (cm / 2.54).toFixed(1), unit: u.in };
}

export function stature(cm: number, units: Units, u: UnitLabels = UNITS_EN) {
  if (units === "metric") return `${cm} ${u.cm}`;
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)}′${inches % 12}″`;
}
