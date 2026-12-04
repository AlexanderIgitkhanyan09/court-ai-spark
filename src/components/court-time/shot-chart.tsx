import { useMemo } from "react";
import { HalfCourt, ShotMark } from "@/components/court-time/half-court";
import { COURT, zoneAt, type Shot, type ZoneId, type ZoneStat } from "@/lib/shots";

export type ShotFilter = "all" | "made" | "missed";

const CELL = 5;

/** Mosaic of floor tiles, each tinted by how well the player shoots from that tile's zone. */
function ZoneTiles({
  stats,
  selected,
  onSelect,
}: {
  stats: ZoneStat[];
  selected?: ZoneId | null | undefined;
  onSelect?: ((z: ZoneId) => void) | undefined;
}) {
  const tiles = useMemo(() => {
    const out: { x: number; y: number; zone: ZoneId }[] = [];
    for (let x = 0; x < COURT.w; x += CELL) {
      for (let y = 30; y < COURT.h; y += CELL) {
        const cx = x + CELL / 2;
        const cy = y + CELL / 2;
        if (Math.hypot(cx - COURT.hoop.x, cy - COURT.hoop.y) > 88) continue;
        out.push({ x, y, zone: zoneAt(cx, cy) });
      }
    }
    return out;
  }, []);

  const byId = new Map(stats.map((s) => [s.id, s]));

  return (
    <g>
      {tiles.map((t) => {
        const s = byId.get(t.zone);
        if (!s || !s.att) return null;
        const k = Math.min(1, Math.max(0, (s.pct - 28) / 46));
        const faded = selected && selected !== t.zone;
        return (
          <rect
            key={`${t.x}-${t.y}`}
            x={t.x + 0.35}
            y={t.y + 0.35}
            width={CELL - 0.7}
            height={CELL - 0.7}
            rx={0.6}
            fill="var(--ball)"
            fillOpacity={(0.08 + k * 0.82) * (faded ? 0.3 : 1)}
            className="cursor-pointer transition-[fill-opacity] duration-300"
            onClick={() => onSelect?.(t.zone)}
          />
        );
      })}
    </g>
  );
}

export function ShotChart({
  shots,
  filter = "all",
  view = "shots",
  stats,
  selected,
  onSelectZone,
  animate = false,
  title,
}: {
  shots: Shot[];
  filter?: ShotFilter;
  view?: "shots" | "zones";
  stats?: ZoneStat[];
  selected?: ZoneId | null;
  onSelectZone?: (z: ZoneId) => void;
  animate?: boolean;
  title: string;
}) {
  return (
    <HalfCourt
      draw={animate}
      title={title}
      underlay={
        view === "zones" && stats ? (
          <ZoneTiles stats={stats} selected={selected} onSelect={onSelectZone} />
        ) : null
      }
    >
      {view === "shots" &&
        shots.map((s, i) => (
          <ShotMark
            key={i}
            x={s.x}
            y={s.y}
            made={s.made}
            delay={animate ? 1150 + i * 38 : undefined}
            dim={
              (filter === "made" && !s.made) ||
              (filter === "missed" && s.made) ||
              (!!selected && s.zone !== selected)
            }
          />
        ))}
    </HalfCourt>
  );
}
