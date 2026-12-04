import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Star, Video } from "lucide-react";

import { BookingDialog } from "@/components/court-time/booking-dialog";
import { HalfCourt } from "@/components/court-time/half-court";
import { SiteHeader } from "@/components/court-time/site-header";
import { SwitchPill, Toggle } from "@/components/court-time/switch-pill";
import { Timetable } from "@/components/court-time/timetable";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useI18n } from "@/i18n";
import { bookingKey, useMyBookings } from "@/lib/bookings";
import { useDay, useNowMinutes } from "@/lib/clock";
import {
  addHour,
  courts,
  hasStarted,
  openSlots,
  place,
  slotsFor,
  type Court,
  type CourtKind,
  type Day,
} from "@/lib/courts";

export const Route = createFileRoute("/courts")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Book a basketball court — CourtTime" },
      {
        name: "description",
        content:
          "Search real basketball arenas and training halls in Yerevan by type and price, see tonight's free hours and book one.",
      },
      { property: "og:title", content: "Book a basketball court — CourtTime" },
      {
        property: "og:description",
        content: "Free hours tonight at basketball courts across Armenia.",
      },
    ],
  }),
  component: Courts,
});

const PRICE_MAX = 25000;
type Sort = "rating" | "price" | "free";

function Courts() {
  const { t, amd } = useI18n();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("rating");
  const [type, setType] = useState<"all" | CourtKind>("all");
  const [cameraOnly, setCameraOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState([PRICE_MAX]);
  const [view, setView] = useState<"list" | "timetable">("list");
  const [booking, setBooking] = useState<{ court: Court; slot?: string } | null>(null);
  const now = useNowMinutes();
  const [day, setDay] = useDay(now);
  const mine = useMyBookings();

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    const list = courts.filter(
      (c) =>
        (type === "all" || c.kind === type) &&
        (!cameraOnly || c.camera) &&
        c.price <= (maxPrice[0] ?? PRICE_MAX) &&
        // a search in any of the three languages finds the court
        [c.name, c.district, c.city]
          .flatMap((l) => Object.values(l))
          .join(" ")
          .toLocaleLowerCase()
          .includes(q),
    );
    const free = (c: Court) => openSlots(c, day, now, mine).length;
    return list.sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : sort === "free"
          ? free(b) - free(a) || b.rating - a.rating
          : b.rating - a.rating,
    );
  }, [query, type, cameraOnly, maxPrice, sort, day, now, mine]);

  const freeHours = results.reduce((n, c) => n + openSlots(c, day, now, mine).length, 0);

  function reset() {
    setQuery("");
    setType("all");
    setCameraOnly(false);
    setMaxPrice([PRICE_MAX]);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-[1240px] px-5 pt-10 pb-20 sm:px-8 lg:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[clamp(56px,7vw,96px)]">{t.courts.title}</h1>
            <p className="mt-3 text-muted-foreground" aria-live="polite">
              {day === "tonight" && freeHours === 0 && results.length > 0 ? (
                <>
                  {t.courts.allStarted}{" "}
                  <button
                    type="button"
                    onClick={() => setDay("tomorrow")}
                    className="font-semibold text-foreground underline decoration-ball decoration-2 underline-offset-4 hover:text-ball-ink"
                  >
                    {t.courts.seeTomorrow}
                  </button>
                </>
              ) : (
                t.courts.summary(results.length, freeHours, day)
              )}
            </p>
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
              label={t.courts.view}
              value={view}
              onChange={setView}
              options={[
                { value: "list", label: t.courts.list },
                { value: "timetable", label: t.courts.timetable },
              ]}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 grid gap-x-8 gap-y-5 border-y-2 border-line-strong py-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_auto_1.2fr]">
          <div className="space-y-2">
            <Label htmlFor="q">{t.courts.search}</Label>
            <div className="relative">
              <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.courts.searchPlaceholder}
                className="h-10 rounded-full border-2 pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sort">{t.courts.sort}</Label>
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger id="sort" className="h-10 rounded-full border-2 px-4">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">{t.courts.sortRating}</SelectItem>
                <SelectItem value="price">{t.courts.sortPrice}</SelectItem>
                <SelectItem value="free">{t.courts.sortFree}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <span className="block text-sm leading-none font-medium">{t.courts.venue}</span>
            <SwitchPill
              label={t.courts.venue}
              value={type}
              onChange={setType}
              options={[
                { value: "all", label: t.courts.both },
                { value: "arena", label: t.kind.arenas },
                { value: "hall", label: t.kind.hallsShort },
              ]}
            />
          </div>

          <div className="space-y-4">
            <span className="block text-sm leading-none font-medium">
              {t.courts.upTo(amd(maxPrice[0] ?? PRICE_MAX))}
            </span>
            <Slider
              value={maxPrice}
              onValueChange={setMaxPrice}
              min={5000}
              max={PRICE_MAX}
              step={1000}
              aria-label={t.courts.priceAria}
            />
          </div>

          <div className="md:col-span-2 lg:col-span-4">
            <div className="md:max-w-sm">
              <Toggle id="camera-only" checked={cameraOnly} onChange={setCameraOnly}>
                <span className="text-sm font-medium">{t.courts.cameraOnly}</span>
              </Toggle>
            </div>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="py-20 text-center">
            <p className="num text-[40px]">{t.courts.emptyTitle}</p>
            <p className="mt-2 text-muted-foreground">{t.courts.emptyBody}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-full border-2 border-line-strong px-5 py-2 font-semibold transition-colors hover:bg-marker hover:text-board"
            >
              {t.courts.clear}
            </button>
          </div>
        ) : view === "timetable" ? (
          <div className="mt-10">
            <Timetable
              courts={results}
              day={day}
              now={now}
              onPick={(court, slot) => setBooking({ court, slot })}
            />
          </div>
        ) : (
          <ul>
            {results.map((c) => (
              <CourtRow
                key={c.id}
                court={c}
                day={day}
                now={now}
                mine={mine}
                onBook={(slot) => setBooking({ court: c, slot })}
              />
            ))}
          </ul>
        )}
      </main>

      <BookingDialog
        court={booking?.court ?? null}
        initialSlot={booking?.slot}
        day={day}
        now={now}
        onClose={() => setBooking(null)}
      />
    </div>
  );
}

function CourtRow({
  court: c,
  day,
  now,
  mine,
  onBook,
}: {
  court: Court;
  day: Day;
  now: number | null;
  mine: ReadonlySet<string>;
  onBook: (slot: string) => void;
}) {
  const { t, tr, lang, amd, locale } = useI18n();
  const left = openSlots(c, day, now, mine).length;
  const name = tr(c.name);
  return (
    <li className="grid gap-5 border-b-2 border-line py-7 sm:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)_minmax(0,300px)] lg:items-center lg:gap-10">
      {c.photo ? (
        <figure>
          <img
            src={c.photo.src}
            alt={`${name}, ${place(c, lang)}`}
            width={1024}
            height={768}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-xl object-cover"
          />
          <figcaption className="mt-1.5 truncate text-[11px] text-muted-foreground">
            {t.courts.photo}{" "}
            <a
              href={c.photo.url}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line-strong underline-offset-2 hover:text-foreground"
            >
              {c.photo.author}, {c.photo.license}
            </a>
            , {t.courts.resized}
          </figcaption>
        </figure>
      ) : (
        <div className="clipboard grid aspect-[4/3] w-full place-items-center p-6">
          <HalfCourt stroke={0.9} title={t.courts.noPhoto(name)} className="max-w-[78%]" />
        </div>
      )}

      <div className="min-w-0">
        <h2 className="text-[36px] leading-[0.95]">{name}</h2>
        <p className="mt-1.5 text-muted-foreground">{place(c, lang)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="flex items-center gap-1.5 font-semibold">
            <Star className="size-4 fill-ball text-ball" aria-hidden="true" />
            {c.rating.toLocaleString(locale)}
            <span className="font-normal text-muted-foreground">{t.courts.reviews(c.reviews)}</span>
          </span>
          <span>{t.kind[c.kind]}</span>
          {c.camera && (
            <span className="flex items-center gap-1.5 font-medium text-ball-ink">
              <Video className="size-4" aria-hidden="true" /> {t.courts.camera}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{c.tags.map(tr).join(", ")}</p>
      </div>

      <div className="sm:col-span-2 lg:col-span-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm text-muted-foreground">
            {left === 0 ? t.courts.nothingLeft[day] : t.courts.free[day]}
          </span>
          <span className="num text-[26px] whitespace-nowrap">
            {amd(c.price)}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              {" "}
              {t.common.perHour}
            </span>
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {slotsFor(c, day).map((s) =>
            mine.has(bookingKey(c.id, day, s)) ? (
              <span
                key={s}
                title={t.slot.yours(s)}
                className="clock rounded-full border-2 border-marker bg-marker px-4 py-1 text-[17px] text-board"
              >
                <span className="sr-only">{t.slot.yoursSr}</span>
                {s}
              </span>
            ) : hasStarted(s, day, now) ? (
              <span
                key={s}
                title={t.slot.started(s)}
                className="clock rounded-full border-2 border-dashed border-line-strong px-4 py-1 text-[17px] text-muted-foreground"
              >
                <span className="sr-only">{t.slot.startedSr}</span>
                {s}
              </span>
            ) : (
              <button
                key={s}
                type="button"
                onClick={() => onBook(s)}
                aria-label={t.slot.bookAria(name, t.common.dayWord[day], s, addHour(s))}
                className="clock rounded-full border-2 border-ball px-4 py-1 text-[17px] text-ball-ink transition-colors hover:bg-ball hover:text-ember-foreground"
              >
                {s}
              </button>
            ),
          )}
        </div>
      </div>
    </li>
  );
}
