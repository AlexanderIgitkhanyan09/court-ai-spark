import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { RunDiagram, type RunFormat } from "@/components/court-time/run-diagram";
import { SiteHeader } from "@/components/court-time/site-header";
import { SwitchPill } from "@/components/court-time/switch-pill";
import { Button } from "@/components/ui/button";
import { useI18n, type L } from "@/i18n";
import { initials, ME_ID, playerById } from "@/lib/armenia";
import { useToday } from "@/lib/clock";
import { courtById, place } from "@/lib/courts";
import { ME } from "@/lib/player";

export const Route = createFileRoute("/matchmaking")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Pickup runs — CourtTime" },
      {
        name: "description",
        content:
          "Join a pickup run near you with players at your CourtTime tier, 3 on 3 or full five on five.",
      },
      { property: "og:title", content: "Pickup runs — CourtTime" },
      {
        property: "og:description",
        content: "Pickup runs matched to your tier, 3 on 3 or five on five.",
      },
    ],
  }),
  component: Matchmaking,
});

type Run = {
  id: string;
  name: L;
  format: RunFormat;
  tier: L;
  /** days from today, and the start time */
  inDays: number;
  time: string;
  court: string;
  /** player ids already in */
  taken: string[];
};

const DIAMOND: L = { en: "Diamond", hy: "Ադամանդ", ru: "Алмаз" };
const PLATINUM: L = { en: "Platinum", hy: "Պլատին", ru: "Платина" };

const runs: Run[] = [
  {
    id: "r2",
    name: { en: "Sunrise threes", hy: "Արշալույսի եռյակներ", ru: "Тройки на рассвете" },
    format: "3v3",
    tier: DIAMOND,
    inDays: 1,
    time: "07:00",
    court: "c5",
    taken: ["p5", "p8", "p11", "p9", "p18"],
  },
  {
    id: "r1",
    name: {
      en: "Olympavan night run",
      hy: "Գիշերային խաղ Օլիմպավանում",
      ru: "Ночная игра в Олимпаване",
    },
    format: "5v5",
    tier: DIAMOND,
    inDays: 1,
    time: "20:00",
    court: "c1",
    taken: ["p2", "p3", "p7", "p17", "p12", "p14", "p13", "p10"],
  },
  {
    id: "r3",
    name: {
      en: "Dinamo competitive fives",
      hy: "Մրցակցային հնգյակներ «Դինամոյում»",
      ru: "Соревновательные пятёрки на «Динамо»",
    },
    format: "5v5",
    tier: PLATINUM,
    inDays: 2,
    time: "18:30",
    court: "c3",
    taken: ["p4", "p2", "p3", "p5", "p7", "p8", "p9", "p10", "p11"],
  },
  {
    id: "r4",
    name: {
      en: "Mika morning threes",
      hy: "Առավոտյան եռյակներ «Միկայում»",
      ru: "Утренние тройки на «Мике»",
    },
    format: "3v3",
    tier: DIAMOND,
    inDays: 3,
    time: "11:00",
    court: "c2",
    taken: ["p4", "p9", "p21"],
  },
];

const SIZE: Record<RunFormat, number> = { "3v3": 6, "5v5": 10 };

function Matchmaking() {
  const [format, setFormat] = useState<"all" | RunFormat>("all");
  const [joined, setJoined] = useState<Set<string>>(new Set());
  const today = useToday();
  const { t, tr, lang, dayLabel } = useI18n();
  const when = (r: Run) => `${dayLabel(r.inDays, today)}, ${r.time}`;
  const where = (r: Run) => {
    const c = courtById(r.court);
    return `${tr(c.name)}, ${place(c, lang)}`;
  };
  const initialsOf = (id: string) => initials(tr(playerById(id).name));
  const formatLabel = (f: RunFormat) => (f === "5v5" ? t.runs.five : t.runs.three);

  const list = runs.filter((r) => format === "all" || r.format === format);

  function toggle(run: Run) {
    const leaving = joined.has(run.id);
    setJoined((cur) => {
      const next = new Set(cur);
      if (leaving) next.delete(run.id);
      else next.add(run.id);
      return next;
    });
    const name = tr(run.name);
    if (leaving) toast(t.runs.left(name));
    else toast.success(t.runs.joined(name), { description: `${when(run)}, ${where(run)}` });
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-[1240px] px-5 pt-10 pb-20 sm:px-8 lg:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[clamp(56px,7vw,96px)]">{t.runs.title}</h1>
            <p className="mt-3 max-w-xl text-muted-foreground">{t.runs.lede(tr(ME.tier))}</p>
          </div>
          <SwitchPill
            label={t.runs.size}
            value={format}
            onChange={setFormat}
            options={[
              { value: "all", label: t.runs.all },
              { value: "3v3", label: t.runs.three },
              { value: "5v5", label: t.runs.five },
            ]}
          />
        </div>

        <ul className="mt-10 grid gap-x-12 border-t-2 border-line-strong md:grid-cols-2">
          {list.map((r) => {
            const isIn = joined.has(r.id);
            const filled = r.taken.length + (isIn ? 1 : 0);
            const open = SIZE[r.format] - filled;
            const full = open === 0 && !isIn;
            return (
              <li
                key={r.id}
                className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center gap-6 border-b-2 border-line py-8"
              >
                <RunDiagram
                  format={r.format}
                  taken={r.taken.map(initialsOf)}
                  you={isIn ? initialsOf(ME_ID) : null}
                />
                <div className="min-w-0">
                  <p className="text-[13px] text-muted-foreground">
                    {formatLabel(r.format)}, {tr(r.tier)}
                  </p>
                  <h2 className="mt-1 text-[32px] leading-[0.95]">{tr(r.name)}</h2>
                  <p className="mt-2 text-sm font-semibold">{when(r)}</p>
                  <p className="text-sm text-muted-foreground">{where(r)}</p>
                  <p className="mt-3 text-sm" aria-live="polite">
                    <span className="num text-[26px] text-ball-ink">{open}</span>{" "}
                    {t.runs.spots(open)}
                  </p>
                  <Button
                    variant={isIn ? "glass" : "ember"}
                    size="sm"
                    className="mt-3"
                    disabled={full}
                    onClick={() => toggle(r)}
                  >
                    {isIn ? t.runs.leave : full ? t.runs.full : t.runs.join}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 text-muted-foreground">
          {t.runs.nothing}{" "}
          <Link
            to="/courts"
            className="font-semibold text-foreground underline decoration-ball decoration-2 underline-offset-4"
          >
            {t.runs.startOwn}
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
