import { HalfCourt } from "@/components/court-time/half-court";
import { useI18n } from "@/i18n";

/** spots on a half court, decimetres; team A in O, team B in X like a coach's board */
const SPOTS = {
  "5v5": {
    a: [
      [75, 58],
      [24, 80],
      [126, 80],
      [14, 126],
      [136, 126],
    ],
    b: [
      [75, 74],
      [38, 92],
      [112, 92],
      [32, 124],
      [118, 124],
    ],
  },
  "3v3": {
    a: [
      [75, 58],
      [30, 92],
      [120, 92],
    ],
    b: [
      [75, 76],
      [46, 104],
      [104, 104],
    ],
  },
} as const;

export type RunFormat = keyof typeof SPOTS;

/**
 * Who is in the run, drawn on the court. Filled spots show initials,
 * open spots are dashed. `you` marks the spot taken by the signed-in player.
 */
export function RunDiagram({
  format,
  taken,
  you,
}: {
  format: RunFormat;
  /** initials, in spot order (team A first, then team B) */
  taken: string[];
  you?: string | null;
}) {
  const { t } = useI18n();
  const spots = [
    ...SPOTS[format].a.map((p) => ({ p, team: "a" as const })),
    ...SPOTS[format].b.map((p) => ({ p, team: "b" as const })),
  ];
  const filled = you ? [...taken, you] : taken;
  const open = spots.length - filled.length;

  return (
    <HalfCourt
      stroke={0.7}
      title={t.runs.diagram(
        format === "5v5" ? t.runs.five : t.runs.three,
        filled.length,
        spots.length,
        open,
      )}
    >
      {spots.map(({ p: [x, y], team }, i) => {
        const who = filled[i];
        const isYou = !!you && i === filled.length - 1;
        if (!who) {
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={6.2}
                fill="var(--board)"
                stroke="var(--ball)"
                strokeWidth={0.8}
                strokeDasharray="2 1.6"
              />
              <text
                x={x}
                y={y + 1.7}
                textAnchor="middle"
                fontSize={4.6}
                fontWeight={600}
                fill="var(--ball-ink)"
              >
                {t.runs.openSpot}
              </text>
            </g>
          );
        }
        return (
          <g key={i} className={isYou ? "mark-pop" : undefined}>
            <circle
              cx={x}
              cy={y}
              r={6.2}
              fill={isYou ? "var(--ball)" : team === "a" ? "var(--marker)" : "var(--board)"}
              stroke={isYou ? "var(--ball)" : "var(--marker)"}
              strokeWidth={0.8}
            />
            <text
              x={x}
              y={y + 1.8}
              textAnchor="middle"
              fontSize={5}
              fontWeight={700}
              fill={isYou ? "var(--c-marker)" : team === "a" ? "var(--board)" : "var(--marker)"}
            >
              {who}
            </text>
          </g>
        );
      })}
    </HalfCourt>
  );
}
