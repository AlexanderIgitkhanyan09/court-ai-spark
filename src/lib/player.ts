import type { L } from "@/i18n";

/** The signed-in demo player: "p1" (ME_ID) in the Armenia leaderboard data. */
export const ME = {
  name: {
    en: "Alexander Igitkhanyan",
    hy: "Ալեքսանդր Իգիթխանյան",
    ru: "Александр Игитханян",
  } satisfies L,
  first: { en: "Alexander", hy: "Ալեքսանդր", ru: "Александр" } satisfies L,
  /** "Alexander’s numbers", "Ալեքսանդրի թվերը", "Цифры Александра" */
  possessive: { en: "Alexander’s", hy: "Ալեքսանդրի", ru: "Александра" } satisfies L,
  /** printed on the back of the shirt, Latin like a real kit */
  surname: "IGITKHANYAN",
  number: 1,
  position: { en: "Point guard", hy: "Խաղավար", ru: "Разыгрывающий" } satisfies L,
  heightCm: 191,
  home: { en: "Kentron, Yerevan", hy: "Կենտրոն, Երևան", ru: "Кентрон, Ереван" } satisfies L,
  region: "yerevan" as const,
  tier: { en: "Diamond", hy: "Ադամանդ", ru: "Алмаз" } satisfies L,
  sessions: 214,
  record: { w: 61, l: 9 },
  ppg: 31.6,
  topSpeedKmh: 29.4,
  verticalCm: 84,
  releaseAngle: 49,
};
