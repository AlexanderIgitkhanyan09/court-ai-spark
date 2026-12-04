import { useEffect, useState } from "react";

import { courts, openSlots, type Day } from "@/lib/courts";

/**
 * Minutes since the visitor's local midnight, refreshed every 30 seconds.
 * Null during the server render, so nothing time-dependent is baked into the HTML.
 */
export function useNowMinutes() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(d.getHours() * 60 + d.getMinutes());
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** The visitor's today, or null during the server render. */
export function useToday() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  return today;
}

/**
 * Tonight or tomorrow. Opens on tonight while any court still has an hour that
 * hasn't started; once tonight is over it opens on tomorrow. A tap on the switch wins.
 */
export function useDay(now: number | null) {
  const [chosen, setChosen] = useState<Day | null>(null);
  const tonightLeft = courts.some((c) => openSlots(c, "tonight", now).length > 0);
  const day: Day = chosen ?? (tonightLeft ? "tonight" : "tomorrow");
  return [day, setChosen as (d: Day) => void] as const;
}
