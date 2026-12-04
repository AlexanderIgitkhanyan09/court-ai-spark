import { bookingKey, useMyBookings } from "@/lib/bookings";
import { useI18n } from "@/i18n";
import { addHour, hasStarted, slotsFor, toMinutes, type Court, type Day } from "@/lib/courts";
import { cn } from "@/lib/utils";

const START = 8 * 60;
const END = 23 * 60;
const SPAN = END - START;
const pos = (min: number) => `${((min - START) / SPAN) * 100}%`;
const hours = Array.from({ length: 16 }, (_, i) => 8 + i);

/**
 * One day at a glance: one lane per court, hatched where it's taken,
 * orange outlines where a one-hour slot is still open. Click an open slot to book it.
 * Tonight, a line marks the time now and the hours behind it turn dashed.
 */
export function Timetable({
  courts,
  day,
  now,
  onPick,
  compact = false,
}: {
  courts: Court[];
  day: Day;
  now: number | null;
  onPick: (court: Court, slot: string) => void;
  compact?: boolean;
}) {
  const mine = useMyBookings();
  const { t, tr } = useI18n();
  const anyMine = courts.some((c) =>
    slotsFor(c, day).some((s) => mine.has(bookingKey(c.id, day, s))),
  );
  const nowLine = day === "tonight" && now !== null && now >= START && now <= END ? now : null;
  const labelW = compact ? "w-40" : "w-56";

  return (
    <div className="overflow-x-auto pb-2">
      <div className="min-w-[760px]">
        {/* hour ruler */}
        <div className="flex">
          <div className={cn("shrink-0", labelW)} />
          <div className="relative h-6 flex-1">
            {hours.map((h) => (
              <span
                key={h}
                className={cn(
                  "clock absolute text-[13px] text-muted-foreground",
                  // the last hour sits flush with the end of the lane
                  h * 60 === END ? "-translate-x-full" : "-translate-x-1/2",
                  h % 2 && "hidden sm:inline",
                  // keep the hour clear of the "now" tag
                  nowLine !== null && Math.abs(h * 60 - nowLine) < 40 && "invisible",
                )}
                style={{ left: pos(h * 60) }}
              >
                {h}:00
              </span>
            ))}
          </div>
        </div>

        <ul className="relative">
          {courts.map((c) => (
            <li key={c.id} className="flex items-center border-t border-line py-2.5">
              <div className={cn("shrink-0 pr-4", labelW)}>
                <p className="truncate text-[15px] leading-tight font-semibold">{tr(c.name)}</p>
                <p className="truncate text-[13px] text-muted-foreground">
                  {tr(c.district) || tr(c.city)}, {t.kind[c.kind].toLocaleLowerCase()}
                </p>
              </div>
              <div className="relative h-10 flex-1">
                {/* hour gridlines */}
                {hours.map((h) => (
                  <span
                    key={h}
                    aria-hidden="true"
                    className="absolute inset-y-0 w-px bg-line"
                    style={{ left: pos(h * 60) }}
                  />
                ))}
                {/* taken time */}
                <span
                  aria-hidden="true"
                  className="hatch absolute inset-y-1 rounded-md"
                  style={{
                    left: pos(c.opens * 60),
                    width: `${((c.closes - c.opens) * 60 * 100) / SPAN}%`,
                  }}
                />
                {slotsFor(c, day).map((s) => {
                  const box = { left: pos(toMinutes(s)), width: `${(60 / SPAN) * 100}%` };
                  if (mine.has(bookingKey(c.id, day, s))) {
                    return (
                      <span
                        key={s}
                        title={t.slot.yours(s)}
                        className="clock absolute inset-y-0 flex items-center justify-center rounded-md border-2 border-marker bg-marker text-[15px] text-board"
                        style={box}
                      >
                        <span className="sr-only">{t.slot.yoursSr}</span>
                        {s}
                      </span>
                    );
                  }
                  if (hasStarted(s, day, now)) {
                    return (
                      <span
                        key={s}
                        aria-hidden="true"
                        title={t.slot.started(s)}
                        className="clock absolute inset-y-0 flex items-center justify-center rounded-md border-2 border-dashed border-line-strong bg-background text-[15px] text-muted-foreground"
                        style={box}
                      >
                        {s}
                      </span>
                    );
                  }
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onPick(c, s)}
                      aria-label={t.slot.bookAria(tr(c.name), t.common.dayWord[day], s, addHour(s))}
                      className="clock absolute inset-y-0 flex items-center justify-center rounded-md border-2 border-ball bg-background text-[15px] text-ball-ink transition-colors hover:bg-ball hover:text-ember-foreground"
                      style={box}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
          {nowLine !== null && (
            <li aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
              <div className={cn("shrink-0", labelW)} />
              <div className="relative flex-1">
                <span
                  className="absolute -top-1 bottom-0 w-[2px] bg-marker"
                  style={{ left: pos(nowLine) }}
                >
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full bg-marker px-1.5 text-[11px] font-semibold text-board">
                    {t.timetable.now}
                  </span>
                </span>
              </div>
            </li>
          )}
        </ul>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-[13px] text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="inline-block h-3.5 w-6 rounded-[4px] border-2 border-ball" />{" "}
            {t.timetable.open}
          </span>
          <span className="flex items-center gap-2">
            <span className="hatch inline-block h-3.5 w-6 rounded-[4px]" /> {t.timetable.booked}
          </span>
          {anyMine && (
            <span className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-6 rounded-[4px] bg-marker" />{" "}
              {t.timetable.yours}
            </span>
          )}
          {nowLine !== null && (
            <span className="flex items-center gap-2">
              <span className="inline-block h-3.5 w-6 rounded-[4px] border-2 border-dashed border-line-strong" />{" "}
              {t.timetable.started}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
