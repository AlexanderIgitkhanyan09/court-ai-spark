import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Award, Flame, Lock, Medal, Target, Trophy, Zap } from "lucide-react";
import { toast } from "sonner";

import { Jersey } from "@/components/court-time/jersey";
import { SiteHeader } from "@/components/court-time/site-header";
import { SkillRadar } from "@/components/court-time/skill-radar";
import { SwitchPill } from "@/components/court-time/switch-pill";
import { Button } from "@/components/ui/button";
import { useI18n, type L } from "@/i18n";
import { ME_ID, players, regionName } from "@/lib/armenia";
import { courtById } from "@/lib/courts";
import { ME } from "@/lib/player";
import { stature, useUnits } from "@/lib/prefs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Player profile — CourtTime" },
      {
        name: "description",
        content:
          "A CourtTime player profile: tier, skill ratings, recent games with scores, and badges earned on court.",
      },
      { property: "og:title", content: "Player profile — CourtTime" },
      {
        property: "og:description",
        content: "Tier, skill ratings, recent games and badges.",
      },
    ],
  }),
  component: Profile,
});

const ATTRS = ["shooting", "speed", "vertical", "defense", "playmaking", "stamina"] as const;
const RATINGS: Record<(typeof ATTRS)[number], number> = {
  shooting: 95,
  speed: 92,
  vertical: 88,
  defense: 86,
  playmaking: 94,
  stamina: 90,
};
/** average of the rest of the all-Armenia top ten */
const TOP_TEN_AVERAGE = [82, 80, 78, 79, 80, 81];

const matches: {
  opp: L;
  date: Date;
  court: string;
  us: number;
  them: number;
  pts: number;
  ast: number;
  reb: number;
}[] = [
  {
    opp: { en: "Kentron Kings", hy: "Կենտրոնի արքաներ", ru: "Короли Кентрона" },
    date: new Date(2026, 11, 1),
    court: "c1",
    us: 96,
    them: 81,
    pts: 38,
    ast: 11,
    reb: 6,
  },
  {
    opp: { en: "Nor Nork Runners", hy: "Նոր Նորքի վազորդներ", ru: "Бегуны Нор Норка" },
    date: new Date(2026, 10, 25),
    court: "c2",
    us: 89,
    them: 84,
    pts: 31,
    ast: 9,
    reb: 7,
  },
  {
    opp: { en: "Komitas Fives", hy: "Կոմիտասի հնգյակ", ru: "Пятёрка Комитаса" },
    date: new Date(2026, 10, 18),
    court: "c3",
    us: 102,
    them: 77,
    pts: 42,
    ast: 12,
    reb: 5,
  },
  {
    opp: { en: "Malatia Bigs", hy: "Մալաթիայի հսկաներ", ru: "Гиганты Малатии" },
    date: new Date(2026, 10, 14),
    court: "c5",
    us: 78,
    them: 80,
    pts: 27,
    ast: 8,
    reb: 9,
  },
  {
    opp: { en: "Arabkir Night Crew", hy: "Արաբկիրի գիշերային թիմ", ru: "Ночная команда Арабкира" },
    date: new Date(2026, 10, 7),
    court: "c1",
    us: 104,
    them: 96,
    pts: 35,
    ast: 10,
    reb: 4,
  },
];

const badges: { icon: typeof Trophy; title: L; note: L; earned: boolean }[] = [
  {
    icon: Trophy,
    title: { en: "Season MVP", hy: "Մրցաշրջանի MVP", ru: "MVP сезона" },
    note: { en: "Autumn league 2026", hy: "Աշնանային լիգա 2026", ru: "Осенняя лига 2026" },
    earned: true,
  },
  {
    icon: Target,
    title: { en: "Sniper", hy: "Դիպուկահար", ru: "Снайпер" },
    note: {
      en: "50 threes in 10 games",
      hy: "50 եռակետանոց 10 խաղում",
      ru: "50 трёхочковых за 10 игр",
    },
    earned: true,
  },
  {
    icon: Zap,
    title: { en: "Quick feet", hy: "Արագ ոտքեր", ru: "Быстрые ноги" },
    note: {
      en: "Hit 29 km/h on camera",
      hy: "29 կմ/ժ տեսախցիկի առջև",
      ru: "29 км/ч под камерой",
    },
    earned: true,
  },
  {
    icon: Medal,
    title: { en: "Regular", hy: "Մշտական խաղացող", ru: "Завсегдатай" },
    note: { en: "200 tracked hours", hy: "200 գրանցված ժամ", ru: "200 записанных часов" },
    earned: true,
  },
  {
    icon: Flame,
    title: { en: "Hot streak", hy: "Թեժ շարք", ru: "Серия побед" },
    note: { en: "14 wins in a row", hy: "14 հաղթանակ անընդմեջ", ru: "14 побед подряд" },
    earned: true,
  },
  {
    icon: Award,
    title: { en: "Number one", hy: "Համար մեկ", ru: "Номер один" },
    note: {
      en: "Top of the all-Armenia table",
      hy: "Համահայկական աղյուսակի առաջատար",
      ru: "Первый в таблице всей Армении",
    },
    earned: true,
  },
  {
    icon: Trophy,
    title: { en: "Marz champion", hy: "Մարզի չեմպիոն", ru: "Чемпион марза" },
    note: {
      en: "Finished first in Yerevan",
      hy: "Առաջին տեղ Երևանում",
      ru: "Первое место в Ереване",
    },
    earned: true,
  },
  {
    icon: Target,
    title: { en: "Sixty", hy: "Վաթսուն", ru: "Шестьдесят" },
    note: { en: "Score 60 in one game", hy: "60 միավոր մեկ խաղում", ru: "60 очков за игру" },
    earned: false,
  },
];

function Profile() {
  const [units, setUnits] = useUnits();
  const [compare, setCompare] = useState<"me" | "top">("me");
  const { t, tr, lang, num, shortDate } = useI18n();
  const attributes = ATTRS.map((k) => ({ name: t.profile.attrs[k], value: RATINGS[k] }));
  const overall = Math.round(attributes.reduce((s, a) => s + a.value, 0) / attributes.length);
  const rank =
    [...players].sort((a, b) => b.points - a.points).findIndex((p) => p.id === ME_ID) + 1;
  const earned = badges.filter((b) => b.earned).length;
  const radarLabel = t.profile.skillsAria(
    attributes.map((a) => `${a.name} ${a.value}`).join(", "),
    compare === "top" ? t.profile.topAvgAria : null,
  );

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t.profile.copied);
    } catch {
      toast.error(t.profile.copyFailed);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-[1240px] px-5 pt-10 pb-20 sm:px-8 lg:pt-14">
        {/* identity */}
        <section className="grid items-center gap-8 border-b-2 border-line-strong pb-10 sm:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)_auto] lg:gap-12">
          <Jersey surname={ME.surname} name={tr(ME.name)} number={ME.number} chest="Yerevan" />
          <div className="min-w-0">
            <h1 className="text-[clamp(52px,6.5vw,92px)]">{tr(ME.name)}</h1>
            <p className="mt-3 text-muted-foreground">
              {t.profile.lede(
                tr(ME.position),
                stature(ME.heightCm, units, t.common.unit),
                tr(ME.home),
                regionName(ME.region, lang),
                ME.sessions,
              )}
            </p>
            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">{t.profile.record}</dt>
                <dd className="num text-[30px] leading-none">
                  {ME.record.w}–{ME.record.l}
                </dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">{t.profile.ppg}</dt>
                <dd className="num text-[30px] leading-none">{num(ME.ppg)}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">{t.profile.inArmenia}</dt>
                <dd className="num text-[30px] leading-none text-ball-ink">#{rank}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">{t.profile.tier}</dt>
                <dd className="num text-[30px] leading-none">{tr(ME.tier)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="glass" size="sm" onClick={share}>
                {t.profile.copy}
              </Button>
              <SwitchPill
                size="sm"
                label={t.profile.heightUnits}
                value={units}
                onChange={setUnits}
                options={[
                  { value: "metric", label: t.profile.cm },
                  { value: "imperial", label: t.profile.ftIn },
                ]}
              />
            </div>
          </div>
          <div className="hidden text-center lg:block">
            <div className="grid size-40 place-items-center rounded-full border-[6px] border-ball">
              <div>
                <p className="num text-[72px] leading-[0.85]">{overall}</p>
                <p className="text-[13px] text-muted-foreground">{t.profile.overall}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* skills */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-[40px]">{t.profile.skills}</h2>
              <SwitchPill
                size="sm"
                label={t.profile.compare}
                value={compare}
                onChange={setCompare}
                options={[
                  { value: "me", label: t.profile.justMe },
                  { value: "top", label: t.profile.vsTop },
                ]}
              />
            </div>
            <div className="mt-4">
              <SkillRadar
                attrs={attributes}
                compare={compare === "top" ? TOP_TEN_AVERAGE : undefined}
                label={radarLabel}
              />
            </div>
            <p className="mt-2 flex flex-wrap gap-5 text-[13px] text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="inline-block h-[3px] w-6 rounded bg-ball" /> {tr(ME.first)}
              </span>
              {compare === "top" && (
                <span className="flex items-center gap-2">
                  <span className="inline-block w-6 border-t-2 border-dashed border-marker" />{" "}
                  {t.profile.topAvg}
                </span>
              )}
            </p>
          </section>

          {/* games */}
          <section>
            <h2 className="text-[40px]">{t.profile.recent}</h2>
            <ol className="mt-4 border-t-2 border-line-strong">
              {matches.map((m) => {
                const won = m.us > m.them;
                return (
                  <li
                    key={m.opp.en}
                    className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-3.5"
                  >
                    <span
                      className={cn(
                        "num grid size-10 place-items-center rounded-full text-[20px]",
                        won ? "bg-ball text-ember-foreground" : "border-2 border-line-strong",
                      )}
                    >
                      <span className="sr-only">{won ? t.profile.win : t.profile.loss}</span>
                      <span aria-hidden="true">{won ? t.profile.w : t.profile.l}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{tr(m.opp)}</p>
                      <p className="truncate text-[13px] text-muted-foreground">
                        {t.profile.gameLine(
                          shortDate(m.date),
                          tr(courtById(m.court).name),
                          m.pts,
                          m.ast,
                          m.reb,
                        )}
                      </p>
                    </div>
                    <p className="num text-[30px] leading-none">
                      <span className={won ? "" : "text-muted-foreground"}>{m.us}</span>
                      <span className="mx-1 text-muted-foreground">–</span>
                      <span className={won ? "text-muted-foreground" : ""}>{m.them}</span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* badges */}
        <section className="mt-16">
          <h2 className="text-[40px]">{t.profile.badges}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t.profile.badgesCount(earned, badges.length - earned)}
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-8">
            {badges.map((b) => (
              <li key={b.title.en} className="text-center">
                <span
                  className={cn(
                    "mx-auto grid size-20 place-items-center rounded-full",
                    b.earned
                      ? "border-[3px] border-ball text-ball-ink outline-2 outline-offset-4 outline-line-strong outline-dashed"
                      : "border-2 border-dashed border-line-strong text-muted-foreground",
                  )}
                >
                  {b.earned ? (
                    <b.icon className="size-8" aria-hidden="true" />
                  ) : (
                    <Lock className="size-6" aria-hidden="true" />
                  )}
                </span>
                <p
                  className={cn("mt-4 text-sm font-semibold", !b.earned && "text-muted-foreground")}
                >
                  {tr(b.title)}
                </p>
                <p className="text-[13px] text-muted-foreground">{tr(b.note)}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
