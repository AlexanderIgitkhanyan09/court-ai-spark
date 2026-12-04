import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { BookingDialog } from "@/components/court-time/booking-dialog";
import { ArcDiagram, JumpDiagram, SprintDiagram } from "@/components/court-time/camera-diagrams";
import { ArmeniaMap } from "@/components/court-time/armenia-map";
import { Logo } from "@/components/court-time/logo";
import { ShotChart, type ShotFilter } from "@/components/court-time/shot-chart";
import { SiteHeader } from "@/components/court-time/site-header";
import { SwitchPill } from "@/components/court-time/switch-pill";
import { Timetable } from "@/components/court-time/timetable";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { ME_ID, players, regions, type RegionId } from "@/lib/armenia";
import { useMyBookings } from "@/lib/bookings";
import { useDay, useNowMinutes } from "@/lib/clock";
import { courtById, courts, openSlots, type Court, type CourtKind, type Day } from "@/lib/courts";
import { height, speed, useUnits } from "@/lib/prefs";
import { ME } from "@/lib/player";
import { SESSION_SHOTS, shotSummary } from "@/lib/shots";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "CourtTime — book a basketball court in Armenia" },
      {
        name: "description",
        content:
          "See which basketball courts in Armenia still have an open hour tonight, book it, and get every shot you took charted on courts with a camera.",
      },
      { property: "og:title", content: "CourtTime — book a basketball court in Armenia" },
      {
        property: "og:description",
        content:
          "Open courts tonight, booked in two taps. Every shot charted on courts with a camera.",
      },
    ],
  }),
  component: Landing,
});

/** the court the sample session was played on */
const SESSION_COURT = courtById("c1");

type Pick = { court: Court; slot: string; day: Day };

function Landing() {
  const [booking, setBooking] = useState<Pick | null>(null);
  const now = useNowMinutes();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <OpenTonight now={now} onPick={setBooking} />
        <CameraSection />
        <MarzSection />
        <LastCall now={now} onPick={setBooking} />
      </main>
      <Footer />
      <BookingDialog
        court={booking?.court ?? null}
        initialSlot={booking?.slot}
        day={booking?.day}
        now={now}
        onClose={() => setBooking(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Hero() {
  const { t, tr } = useI18n();
  const [filter, setFilter] = useState<ShotFilter>("all");
  const s = shotSummary(SESSION_SHOTS);
  const missed = s.att - s.made;

  return (
    <section className="mx-auto grid max-w-[1240px] gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16 lg:pt-16 lg:pb-24">
      <div className="max-w-[34rem]">
        <h1 className="hero-title text-[clamp(64px,9vw,128px)] leading-[0.86] tracking-[-0.015em]">
          {t.home.title}
        </h1>
        <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-muted-foreground">
          {t.home.lede}
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button asChild variant="ember" size="xl">
            <Link to="/courts">{t.home.findCourt}</Link>
          </Button>
          <Button asChild variant="glass" size="xl">
            <Link to="/dashboard">{t.home.sampleChart}</Link>
          </Button>
        </div>
      </div>

      <figure className="clipboard relative px-4 pt-5 pb-5 sm:px-7 sm:pt-7">
        {/* clipboard clip */}
        <span
          aria-hidden="true"
          className="absolute -top-[14px] left-1/2 h-6 w-28 -translate-x-1/2 rounded-t-md rounded-b-xl border-2 border-line-strong bg-background"
        />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <figcaption className="text-sm text-muted-foreground">
            <span className="block font-semibold text-foreground">
              {t.home.session(tr(ME.first))}
            </span>
            {t.home.sessionMeta(tr(SESSION_COURT.name), s.att)}
          </figcaption>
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
        </div>

        <div className="mt-3">
          <ShotChart
            shots={SESSION_SHOTS}
            filter={filter}
            animate
            title={t.home.chartTitle(s.made, s.att)}
          />
        </div>

        <dl className="mt-4 grid grid-cols-3 border-t-2 border-line-strong pt-3">
          <div>
            <dt className="text-[13px] text-muted-foreground">{t.common.made}</dt>
            <dd className="num text-[40px] leading-none text-ball-ink">{s.made}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{t.common.missed}</dt>
            <dd className="num text-[40px] leading-none">{missed}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{t.common.fieldGoals}</dt>
            <dd className="num text-[40px] leading-none">{s.pct}%</dd>
          </div>
        </dl>
        <p className="mt-3 text-[13px] text-muted-foreground">
          <span className="font-semibold text-ball-ink">O</span>
          {t.home.legendMake}, <span className="font-semibold text-foreground">X</span>
          {t.home.legendMiss}
        </p>
      </figure>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function OpenTonight({ now, onPick }: { now: number | null; onPick: (p: Pick) => void }) {
  const { t } = useI18n();
  const [kind, setKind] = useState<"all" | CourtKind>("all");
  const [day, setDay] = useDay(now);
  const mine = useMyBookings();
  const list = courts.filter((c) => kind === "all" || c.kind === kind);
  const open = list.reduce((n, c) => n + openSlots(c, day, now, mine).length, 0);

  return (
    <section className="border-y-2 border-line-strong bg-wash">
      <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-[clamp(44px,5vw,64px)]">{t.home.openHeading[day]}</h2>
            <p className="mt-3 text-muted-foreground">{t.home.openSummary(open, list.length)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <SwitchPill
              label={t.common.day}
              value={day}
              onChange={setDay}
              options={[
                { value: "tonight", label: t.common.tonight },
                { value: "tomorrow", label: t.common.tomorrow },
              ]}
            />
            <SwitchPill
              label={t.home.courtType}
              value={kind}
              onChange={setKind}
              options={[
                { value: "all", label: t.home.allCourts },
                { value: "arena", label: t.kind.arenas },
                { value: "hall", label: t.kind.hallsShort },
              ]}
            />
          </div>
        </div>
        <div className="mt-10">
          <Timetable
            courts={list}
            day={day}
            now={now}
            onPick={(court, slot) => onPick({ court, slot, day })}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function CameraSection() {
  const { t, tr, num } = useI18n();
  const [units, setUnits] = useUnits();
  const sp = speed(ME.topSpeedKmh, units, t.common.unit);
  const vj = height(ME.verticalCm, units, t.common.unit);

  const items = [
    {
      title: t.home.releaseAngle,
      body: t.home.releaseBody,
      art: <ArcDiagram angle={ME.releaseAngle} />,
    },
    {
      title: t.common.topSpeed,
      body: t.home.speedBody,
      art: <SprintDiagram value={num(Number(sp.value))} unit={sp.unit} />,
    },
    {
      title: t.common.vertical,
      body: t.home.verticalBody,
      art: <JumpDiagram cm={ME.verticalCm} label={`${num(Number(vj.value))} ${vj.unit}`} />,
    },
  ];

  return (
    <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(44px,5vw,64px)]">{t.home.cameraTitle}</h2>
          <p className="mt-3 text-muted-foreground">{t.home.cameraLede(tr(ME.possessive))}</p>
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
      </div>

      <div className="mt-12 grid gap-y-12 md:grid-cols-3 md:divide-x-2 md:divide-line-strong">
        {items.map((it) => (
          <article key={it.title} className="md:px-8 md:first:pl-0 md:last:pr-0">
            <div className="text-foreground">{it.art}</div>
            <h3 className="mt-6 text-[30px]">{it.title}</h3>
            <p className="mt-2 max-w-[22rem] text-[15px] text-muted-foreground">{it.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function MarzSection() {
  const { t, tr, num } = useI18n();
  const [regionId, setRegionId] = useState<RegionId>("yerevan");
  const region = regions.find((r) => r.id === regionId)!;
  const top = useMemo(
    () =>
      players
        .filter((p) => p.region === regionId)
        .sort((a, b) => b.points - a.points)
        .slice(0, 3),
    [regionId],
  );

  return (
    <section className="border-t-2 border-line-strong">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:py-24">
        <div className="order-2 h-[360px] sm:h-[460px] lg:order-1">
          <ArmeniaMap active={regionId} onSelect={setRegionId} />
        </div>
        <div className="order-1 lg:order-2">
          <h2 className="text-[clamp(44px,5vw,64px)]">{t.home.marzTitle}</h2>
          <p className="mt-3 max-w-md text-muted-foreground">{t.home.marzLede}</p>

          <div className="mt-8 border-t-2 border-line-strong pt-5" aria-live="polite">
            <p className="num text-[44px] leading-none">{tr(region.name)}</p>
            <dl className="mt-4 grid grid-cols-3 gap-4">
              <div className="flex flex-col-reverse">
                <dt className="mt-1 text-[13px] text-muted-foreground">
                  {t.common.courtsLabel(region.courts)}
                </dt>
                <dd className="num text-[32px] leading-none">{region.courts}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="mt-1 text-[13px] text-muted-foreground">
                  {t.common.playersLabel(region.players)}
                </dt>
                <dd className="num text-[32px] leading-none">{num(region.players)}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="mt-1 text-[13px] text-muted-foreground">{t.common.avgFieldGoals}</dt>
                <dd className="num text-[32px] leading-none">{region.avgAccuracy}%</dd>
              </div>
            </dl>
            <ol className="mt-6">
              {top.map((p, i) => (
                <li
                  key={p.id}
                  className={cn(
                    "flex items-baseline gap-3 border-t border-line py-2.5",
                    p.id === ME_ID && "font-semibold",
                  )}
                >
                  <span className="num w-6 text-[22px] text-ball-ink">{i + 1}</span>
                  <span className="flex-1 font-medium">{tr(p.name)}</span>
                  <span className="tnum text-sm text-muted-foreground">
                    {num(p.points)} {t.common.pts(p.points)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function LastCall({ now, onPick }: { now: number | null; onPick: (p: Pick) => void }) {
  const { t, tr } = useI18n();
  // the best-rated court with an evening hour still free: tonight if one is left, else tomorrow
  const mine = useMyBookings();
  const evening = (day: Day): Pick | undefined =>
    courts
      .flatMap((c) => openSlots(c, day, now, mine).map((slot) => ({ court: c, slot, day })))
      .filter((x) => x.slot >= "20:00")
      .sort((a, b) => b.court.rating - a.court.rating)[0];
  const pick = evening("tonight") ?? evening("tomorrow");

  if (!pick) return null;

  return (
    <section className="bg-[var(--c-marker)] text-[var(--c-board)] night:border-y-2 night:border-line">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 px-5 py-16 sm:px-8 lg:py-20">
        <h2 className="max-w-3xl text-[clamp(44px,6vw,80px)]">
          {t.home.lastCall[pick.day](tr(pick.court.name), pick.slot)}
        </h2>
        <Button variant="ember" size="xl" onClick={() => onPick(pick)}>
          {t.booking.book(pick.slot)}
        </Button>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 py-10 text-sm text-muted-foreground sm:px-8">
      <Logo />
      <p>{t.home.footer}</p>
    </footer>
  );
}
