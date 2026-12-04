import { useSyncExternalStore } from "react";

import type { Day } from "@/lib/courts";

/**
 * Hours the player booked during this visit. Kept in memory only: a booking
 * made "tonight" must not still read as tonight tomorrow.
 */
let mine: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
const EMPTY: ReadonlySet<string> = new Set();

export const bookingKey = (courtId: string, day: Day, slot: string) => `${courtId}|${day}|${slot}`;

export function addBooking(courtId: string, day: Day, slot: string) {
  mine = new Set(mine).add(bookingKey(courtId, day, slot));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useMyBookings() {
  return useSyncExternalStore(
    subscribe,
    () => mine,
    () => EMPTY,
  );
}
