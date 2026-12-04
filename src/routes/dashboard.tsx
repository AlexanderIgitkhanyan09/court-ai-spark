import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ArmeniaLeaderboard } from "@/components/court-time/armenia-leaderboard";
import { ArmeniaMap } from "@/components/court-time/armenia-map";
import { ShotChart, type ShotFilter } from "@/components/court-time/shot-chart";
import { SiteHeader } from "@/components/court-time/site-header";
import { SwitchPill } from "@/components/court-time/switch-pill";
import { useI18n } from "@/i18n";
import { ME_ID, players, regions, type RegionId } from "@/lib/armenia";
import { courtById } from "@/lib/courts";
import { ME } from "@/lib/player";
import { height, speed, useUnits, type Units } from "@/lib/prefs";
import { SEASON_SHOTS, shotSummary, zoneStats, type ZoneId } from "@/lib/shots";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "My stats — CourtTime" },
      {
        name: "description",
        content:
          "Shot chart, zone percentages, top speed, vertical and game-by-game trends from every tracked CourtTime session.",
      },
      { property: "og:title", content: "My stats — CourtTime" },
      {
        property: "og:description",
        content: "Shot chart, zones and game-by-game trends from tracked sessions.",
      },
    ],
  }),
  component: Dashboard,
});

/* last seven tracked games */
const games = [
  { date: new Date(2026, 9, 28), fg: 56, kmh: 27.9, vert: 79 },
  { date: new Date(2026, 10, 4), fg: 59, kmh: 28.3, vert: 80 },
  { date: new Date(2026, 10, 7), fg: 57, kmh: 28.1, vert: 81 },
  { date: new Date(2026, 10, 14), fg: 64, kmh: 28.8, vert: 82 },
  { date: new Date(2026, 10, 18), fg: 68, kmh: 29.1, vert: 83 },
  { date: new Date(2026, 10, 25), fg: 62, kmh: 29.0, vert: 82 },
  { date: new Date(2026, 11, 1), fg: 66, kmh: 29.4, vert: 84 },
];

const LAST_COURT = courtById("c1");

function Spark({ values, className }: { values: number[]; className?: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const coords = values.map(
    (v, i) => [(i / (values.length - 1)) * 100, 28 - ((v - min) / (max - min || 1)) * 24] as const,
  );
  const last = coords[coords.length - 1]!;
  return (
    <svg viewBox="-4 0 108 32" className={cn("h-8 w-28", className)} aria-hidden="true">
      <polyline
        points={coords.map((c) => c.join(",")).join(" ")}
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="3.2" fill="var(--ball)" />
    </svg>
  );
}

function Dashboard() {
  const [units, setUnits] = useUnits();
  const { t, tr, num, shortDate } = useI18n();
  const u = t.common.unit;
  const [view, setView] = useState<"shots" | "zones">("zones");
  const [filter, setFilter] = useState<ShotFilter>("all");
  const [zone, setZone] = useState<ZoneId | null>(null);
  const [regionId, setRegionId] = useState<RegionId>("yerevan");

  const season = shotSummary(SEASON_SHOTS);
  const stats = useMemo(() => zoneStats(SEASON_SHOTS), []);
  const threePct = Math.round((season.threeMade / season.threeAtt) * 100);
  const nationalRank =
    [...players].sort((a, b) => b.points - a.points).findIndex((p) => p.id === ME_ID) + 1;

  const sp = speed(ME.topSpeedKmh, units, u);
  const vj = height(ME.verticalCm, units, u);
  const vjGain = height(ME.verticalCm - games[0]!.vert, units, u);

  const strip = [
    {
      label: t.common.fieldGoals,
      value: `${season.pct}%`,
      note: t.stats.seasonOf(season.made, season.att),
      spark: games.map((g) => g.fg),
    },
    {
      label: t.common.threes,
      value: `${threePct}%`,
      note: t.stats.seasonOf(season.threeMade, season.threeAtt),
      spark: [39, 42, 41, 46, 49, 44, threePct],
    },
    {
      label: t.common.topSpeed,
      value: num(Number(sp.value)),
      unit: sp.unit,
      note: t.stats.seasonBest(shortDate(games[games.length - 1]!.date)),
      spark: games.map((g) => g.kmh),
    },
    {
      label: t.common.vertical,
      value: num(Number(vj.value)),
      unit: vj.unit,
      note: t.stats.upSince(num(Number(vjGain.value)), vjGain.unit),
      spark: games.map((g) => g.vert),
    },
  ];

  const selected = zone ? stats.find((s) => s.id === zone) : null;
  const region = regions.find((r) => r.id === regionId)!;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-[1240px] px-5 pt-10 pb-20 sm:px-8 lg:pt-14">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[clamp(52px,6.5vw,88px)]">{t.stats.title(tr(ME.possessive))}</h1>
            <p className="mt-3 max-w-xl text-muted-foreground">
              {t.stats.lede(
                tr(ME.position),
                tr(ME.tier),
                nationalRank,
                ME.sessions,
                tr(LAST_COURT.name),
              )}
            </p>
          </div>
          <SwitchPill
            label={t.common.units}
            value={units}
            onChange={setUnits}
            options={[
              { value: "metric", label: t.common.metric },
              { value: "imperial", label: t.common.imperial },
            ]}
          />
        </header>

        {/* scoreboard strip */}
        <dl className="mt-10 grid grid-cols-2 border-y-2 border-line-strong lg:grid-cols-4">
          {strip.map((m, i) => (
            <div
              key={m.label}
              className={cn(
                "flex flex-col gap-1 py-5 pr-4",
                i % 2 === 1 && "border-l-2 border-line pl-5",
                i >= 2 && "border-t-2 border-line lg:border-t-0",
                i === 2 && "lg:border-l-2 lg:pl-5",
              )}
            >
              <dt className="text-sm text-muted-foreground">{m.label}</dt>
              <dd className="flex items-end justify-between gap-3">
                <span className="num text-[clamp(44px,5vw,64px)] leading-[0.9]">
                  {m.value}
                  {m.unit && (
                    <span className="ml-1.5 font-sans text-base font-medium text-muted-foreground">
                      {m.unit}
                    </span>
                  )}
                </span>
                <Spark values={m.spark} className="mb-1 hidden sm:block" />
              </dd>
              <dd className="text-[13px] text-muted-foreground">{m.note}</dd>
            </div>
          ))}
        </dl>

        {/* shot chart + zones */}
        <section className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="clipboard p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[34px]">{t.stats.whereFrom}</h2>
              <SwitchPill
                size="sm"
                label={t.stats.chartView}
                value={view}
                onChange={setView}
                options={[
                  { value: "zones", label: t.stats.zones },
                  { value: "shots", label: t.stats.everyShot },
                ]}
              />
            </div>
            <div className="mt-4">
              <ShotChart
                shots={SEASON_SHOTS}
                view={view}
                stats={stats}
                filter={filter}
                selected={zone}
                onSelectZone={(z) => setZone((cur) => (cur === z ? null : z))}
                title={t.stats.seasonChart(season.pct)}
              />
            </div>
            <div className="mt-4 flex min-h-9 flex-wrap items-center justify-between gap-3 text-[13px] text-muted-foreground">
              {view === "zones" ? (
                <span className="flex items-center gap-2">
                  {t.stats.cold}
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-32 rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, color-mix(in oklab, var(--ball) 10%, var(--wash)), var(--ball))",
                    }}
                  />
                  {t.stats.hot}
                </span>
              ) : (
                <SwitchPill
                  size="sm"
                  label={t.common.showShots}
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "all", label: t.common.all },
                    { value: "made", label: t.common.makes },
                    { value: "missed", label: t.common.misses },
                  ]}
                />
              )}
              <span>{t.stats.pickZone}</span>
            </div>
          </div>

          <div>
            <div aria-live="polite" className="border-b-2 border-line-strong pb-5">
              <p className="text-sm text-muted-foreground">
                {selected ? tr(selected.label) : t.stats.wholeSeason}
              </p>
              <p className={cn("num mt-1 text-[64px] leading-[0.9]", selected && "text-ball-ink")}>
                {selected ? selected.pct : season.pct}%
              </p>
              <p className="text-sm text-muted-foreground">
                {t.stats.madeFrom(
                  selected ? selected.made : season.made,
                  selected ? selected.att : season.att,
                )}
              </p>
            </div>
            <ul className="mt-2">
              {stats.map((z) => {
                const on = zone === z.id;
                return (
                  <li key={z.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setZone(on ? null : z.id)}
                      className={cn(
                        "grid w-full grid-cols-[minmax(0,1fr)_96px_44px] items-center gap-3 rounded-md border-b border-line px-2.5 py-2 text-left text-sm transition-colors",
                        on ? "bg-marker text-board" : "hover:bg-muted",
                      )}
                    >
                      <span className="truncate font-medium">{tr(z.label)}</span>
                      <span
                        className={cn("relative h-2 rounded-full", on ? "bg-board/25" : "bg-line")}
                        aria-hidden="true"
                      >
                        <span
                          className="absolute inset-y-0 left-0 rounded-full bg-ball"
                          style={{ width: `${z.pct}%` }}
                        />
                      </span>
                      <span className="tnum text-right font-semibold">{z.pct}%</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <Trend units={units} />

        {/* marz + table */}
        <section className="mt-16 grid gap-10 border-t-2 border-line-strong pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 className="text-[40px]">{t.stats.marzLadder}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.stats.marzHint}</p>
            <div className="mt-4 h-[340px]">
              <ArmeniaMap active={regionId} onSelect={setRegionId} />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 border-t-2 border-line-strong pt-3">
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">
                  {t.common.courtsLabel(region.courts)}, {tr(region.name)}
                </dt>
                <dd className="num text-[30px] leading-none">{region.courts}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">
                  {t.common.playersLabel(region.players)}
                </dt>
                <dd className="num text-[30px] leading-none">{num(region.players)}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-[13px] text-muted-foreground">{t.common.avgFieldGoals}</dt>
                <dd className="num text-[30px] leading-none">{region.avgAccuracy}%</dd>
              </div>
            </dl>
          </div>
          <ArmeniaLeaderboard region={regionId} highlight={ME_ID} />
        </section>
      </main>
    </div>
  );
}

function Trend({ units }: { units: Units }) {
  const [metric, setMetric] = useState<"fg" | "speed" | "vert">("fg");
  const { t, num, shortDate } = useI18n();
  const u = t.common.unit;

  const data = games.map((g) => ({
    game: shortDate(g.date),
    value:
      metric === "fg"
        ? g.fg
        : metric === "speed"
          ? Number(speed(g.kmh, units, u).value)
          : Number(height(g.vert, units, u).value),
  }));
  const unit =
    metric === "fg" ? "%" : metric === "speed" ? speed(1, units, u).unit : height(1, units, u).unit;
  const avg = data.reduce((s, d) => s + d.value, 0) / data.length;

  return (
    <section className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[40px]">{t.stats.lastSeven}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t.stats.dashed}</p>
        </div>
        <SwitchPill
          label={t.stats.trendMetric}
          value={metric}
          onChange={setMetric}
          options={[
            { value: "fg", label: t.common.fieldGoals },
            { value: "speed", label: t.common.topSpeed },
            { value: "vert", label: t.common.vertical },
          ]}
        />
      </div>
      <div className="mt-6 h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 16, left: -8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis
              dataKey="game"
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={{ stroke: "var(--line-strong)", strokeWidth: 2 }}
              fontSize={13}
              tickMargin={10}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              tickLine={false}
              axisLine={false}
              fontSize={13}
              domain={[(min: number) => Math.floor(min - 2), (max: number) => Math.ceil(max + 2)]}
              tickFormatter={(v: number) => `${Math.round(v)}`}
              width={44}
            />
            <ReferenceLine y={avg} stroke="var(--line-strong)" strokeDasharray="4 6" />
            <Tooltip
              cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }}
              formatter={(v: number) => [unit === "%" ? `${num(v)}%` : `${num(v)} ${unit}`, ""]}
              separator=""
              contentStyle={{
                background: "var(--board)",
                border: "2px solid var(--line-strong)",
                borderRadius: "12px",
                color: "var(--marker)",
                fontFamily: "var(--font-sans)",
              }}
              labelStyle={{ fontWeight: 600 }}
            />
            <Line
              type="linear"
              dataKey="value"
              stroke="var(--marker)"
              strokeWidth={2.5}
              dot={{ r: 4.5, fill: "var(--board)", stroke: "var(--marker)", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "var(--ball)", stroke: "var(--ball)" }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
