import { useEffect, useState } from "react";
import { toast } from "sonner";

import { HalfCourt } from "@/components/court-time/half-court";
import { Toggle } from "@/components/court-time/switch-pill";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/i18n";
import { addBooking, useMyBookings } from "@/lib/bookings";
import { addHour, CAMERA_FEE, openSlots, place, type Court, type Day } from "@/lib/courts";
import { cn } from "@/lib/utils";

export function BookingDialog({
  court,
  initialSlot,
  day = "tonight",
  now = null,
  onClose,
}: {
  court: Court | null;
  initialSlot?: string | null | undefined;
  day?: Day | undefined;
  now?: number | null | undefined;
  onClose: () => void;
}) {
  const [slot, setSlot] = useState<string | null>(null);
  const [camera, setCamera] = useState(true);
  const mine = useMyBookings();
  const { t, tr, lang, amd } = useI18n();

  useEffect(() => {
    if (court) {
      const open = openSlots(court, day, now, mine);
      setSlot(initialSlot && open.includes(initialSlot) ? initialSlot : (open[0] ?? null));
      setCamera(court.camera);
    }
    // only when a booking opens; the clock ticking shouldn't move the pick
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [court, initialSlot, day]);

  if (!court) return <Dialog open={false} />;

  const slots = openSlots(court, day, now, mine);
  const picked = slot && slots.includes(slot) ? slot : null;
  const total = court.price + (camera && court.camera ? CAMERA_FEE : 0);

  function confirm() {
    if (!court || !picked) return;
    addBooking(court.id, day, picked);
    toast.success(
      t.booking.booked(tr(court.name), t.common.dayWord[day], `${picked}–${addHour(picked)}`),
      {
        description: t.booking.bookedBody(amd(total), camera && court.camera),
      },
    );
    onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-[1.25rem] border-2 sm:rounded-[1.25rem] border-line-strong p-0">
        <div className="grid grid-cols-[1fr_96px] gap-4 border-b-2 border-dashed border-line px-6 pt-6 pb-5">
          <DialogHeader className="gap-1 text-left">
            <DialogTitle className="text-[34px] leading-[0.95]">{tr(court.name)}</DialogTitle>
            <DialogDescription>
              {t.booking.desc(place(court, lang), t.kind[court.kind], amd(court.price))}
            </DialogDescription>
          </DialogHeader>
          <HalfCourt stroke={1.1} className="mt-6 self-start text-line-strong" />
        </div>

        <div className="space-y-5 px-6 py-5">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t.booking.pick[day]}</legend>
            {slots.length === 0 && (
              <p className="text-[13px] text-muted-foreground">{t.booking.noneLeft}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={picked === s}
                  onClick={() => setSlot(s)}
                  className={cn(
                    "clock rounded-full border-2 px-4 py-1.5 text-[17px] transition-colors",
                    picked === s
                      ? "border-ball bg-ball text-ember-foreground"
                      : "border-line-strong hover:border-ball",
                  )}
                >
                  {s}–{addHour(s)}
                </button>
              ))}
            </div>
          </fieldset>

          {court.camera ? (
            <Toggle id="camera" checked={camera} onChange={setCamera}>
              <span className="block text-sm font-medium">{t.booking.camera}</span>
              <span className="block text-[13px] text-muted-foreground">
                {t.booking.cameraBody(`+${amd(CAMERA_FEE)}`)}
              </span>
            </Toggle>
          ) : (
            <p className="text-[13px] text-muted-foreground">{t.booking.noCamera}</p>
          )}

          <div className="flex items-baseline justify-between border-t-2 border-line-strong pt-4">
            <span className="text-sm text-muted-foreground">{t.booking.total}</span>
            <span className="num text-[32px] leading-none">{amd(total)}</span>
          </div>
        </div>

        <DialogFooter className="gap-2 px-6 pb-6 sm:justify-between">
          <Button variant="glass" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button variant="ember" onClick={confirm} disabled={!picked}>
            {t.booking.book(picked ? `${picked}–${addHour(picked)}` : null)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
