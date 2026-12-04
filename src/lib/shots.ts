import type { L } from "@/i18n";

/**
 * Half-court geometry (FIBA) in decimetres, baseline at the bottom (y = 140),
 * half-court line at the top (y = 0), sidelines at x = 0 and x = 150.
 * Shot data is generated from a fixed seed so server and browser render the same chart.
 */

export const COURT = {
  w: 150,
  h: 140,
  hoop: { x: 75, y: 124.25 },
  three: 67.5,
  cornerX: 9,
  cornerY: 110.1,
  key: { x: 50.5, y: 82, w: 49 },
  restricted: 12.5,
} as const;

export type ZoneId =
  | "restricted"
  | "paint"
  | "mid-left"
  | "mid-right"
  | "ft-line"
  | "corner-left"
  | "corner-right"
  | "wing-left"
  | "wing-right"
  | "top";

export const ZONES: { id: ZoneId; label: L; three: boolean }[] = [
  {
    id: "restricted",
    label: { en: "At the rim", hy: "Օղակի տակ", ru: "Под кольцом" },
    three: false,
  },
  {
    id: "paint",
    label: { en: "Paint", hy: "Երեքվայրկյանոց գոտի", ru: "Трёхсекундная зона" },
    three: false,
  },
  {
    id: "mid-left",
    label: { en: "Left midrange", hy: "Ձախ, միջին հեռավորություն", ru: "Средняя дистанция слева" },
    three: false,
  },
  {
    id: "ft-line",
    label: { en: "Free-throw line", hy: "Տուգանային գիծ", ru: "Линия штрафного" },
    three: false,
  },
  {
    id: "mid-right",
    label: { en: "Right midrange", hy: "Աջ, միջին հեռավորություն", ru: "Средняя дистанция справа" },
    three: false,
  },
  {
    id: "corner-left",
    label: { en: "Left corner three", hy: "Եռակետ, ձախ անկյուն", ru: "Трёхочковый из левого угла" },
    three: true,
  },
  {
    id: "wing-left",
    label: { en: "Left wing three", hy: "Եռակետ, ձախ թև", ru: "Трёхочковый с левого фланга" },
    three: true,
  },
  {
    id: "top",
    label: { en: "Top of the key three", hy: "Եռակետ, կենտրոն", ru: "Трёхочковый по центру" },
    three: true,
  },
  {
    id: "wing-right",
    label: { en: "Right wing three", hy: "Եռակետ, աջ թև", ru: "Трёхочковый с правого фланга" },
    three: true,
  },
  {
    id: "corner-right",
    label: {
      en: "Right corner three",
      hy: "Եռակետ, աջ անկյուն",
      ru: "Трёхочковый из правого угла",
    },
    three: true,
  },
];

export function zoneAt(x: number, y: number): ZoneId {
  const d = Math.hypot(x - COURT.hoop.x, y - COURT.hoop.y);
  const isThree =
    y > COURT.cornerY ? x < COURT.cornerX || x > COURT.w - COURT.cornerX : d > COURT.three;
  if (isThree) {
    if (y > COURT.cornerY) return x < 75 ? "corner-left" : "corner-right";
    if (x < 52) return "wing-left";
    if (x > 98) return "wing-right";
    return "top";
  }
  if (d <= COURT.restricted) return "restricted";
  const { key } = COURT;
  if (x >= key.x && x <= key.x + key.w && y >= key.y) return "paint";
  if (x < key.x) return "mid-left";
  if (x > key.x + key.w) return "mid-right";
  return "ft-line";
}

export type Shot = { x: number; y: number; made: boolean; zone: ZoneId };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How often this player shoots from a zone, and how well. */
const PROFILE: Record<ZoneId, { weight: number; pct: number }> = {
  restricted: { weight: 22, pct: 0.79 },
  paint: { weight: 12, pct: 0.62 },
  "mid-left": { weight: 7, pct: 0.52 },
  "ft-line": { weight: 8, pct: 0.57 },
  "mid-right": { weight: 9, pct: 0.54 },
  "corner-left": { weight: 6, pct: 0.49 },
  "corner-right": { weight: 5, pct: 0.46 },
  "wing-left": { weight: 9, pct: 0.43 },
  top: { weight: 12, pct: 0.45 },
  "wing-right": { weight: 10, pct: 0.47 },
};

function pickZone(r: () => number): ZoneId {
  const total = Object.values(PROFILE).reduce((s, z) => s + z.weight, 0);
  let n = r() * total;
  for (const [id, z] of Object.entries(PROFILE) as [ZoneId, { weight: number }][]) {
    n -= z.weight;
    if (n <= 0) return id;
  }
  return "top";
}

function pointIn(zone: ZoneId, r: () => number) {
  for (let i = 0; i < 400; i++) {
    // threes rarely come from deeper than ~8.5 m
    const x = 2 + r() * 146;
    const y = 36 + r() * 102;
    if (zoneAt(x, y) !== zone) continue;
    if (Math.hypot(x - COURT.hoop.x, y - COURT.hoop.y) > 84) continue;
    if (Math.abs(y - COURT.hoop.y) < 3 && Math.abs(x - COURT.hoop.x) < 4) continue;
    return { x, y };
  }
  return { x: 75, y: 112 };
}

export function makeShots(count: number, seed: number): Shot[] {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const zone = pickZone(r);
    const { x, y } = pointIn(zone, r);
    return { x, y, zone, made: r() < PROFILE[zone].pct };
  });
}

export function zoneStats(shots: Shot[]) {
  return ZONES.map((z) => {
    const inZone = shots.filter((s) => s.zone === z.id);
    const made = inZone.filter((s) => s.made).length;
    return {
      ...z,
      att: inZone.length,
      made,
      pct: inZone.length ? Math.round((made / inZone.length) * 100) : 0,
    };
  });
}

export type ZoneStat = ReturnType<typeof zoneStats>[number];

/** Tonight's sample session (hero) and the season (dashboard). */
export const SESSION_SHOTS = makeShots(58, 7);
export const SEASON_SHOTS = makeShots(640, 2026);

/** Attempts, makes and three-pointers for a set of shots. */
export function shotSummary(shots: Shot[]) {
  const made = shots.filter((s) => s.made).length;
  const threes = shots.filter(
    (s) => s.zone.startsWith("corner") || s.zone.startsWith("wing") || s.zone === "top",
  );
  const threesMade = threes.filter((s) => s.made).length;
  return {
    att: shots.length,
    made,
    pct: shots.length ? Math.round((made / shots.length) * 100) : 0,
    threeAtt: threes.length,
    threeMade: threesMade,
  };
}
