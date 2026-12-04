import type { ReactNode, SVGProps } from "react";
import { COURT } from "@/lib/shots";
import { cn } from "@/lib/utils";

const { hoop, three, cornerX, cornerY, key, restricted, w, h } = COURT;

/** The painted lines of a FIBA half court, in decimetres. Baseline is at the bottom. */
const LINES: { d: string; dashed?: boolean }[] = [
  { d: `M0 0 H${w} V${h} H0 Z` },
  { d: `M57 0 A18 18 0 0 0 93 0` },
  { d: `M${key.x} ${h} V${key.y} H${key.x + key.w} V${h}` },
  { d: `M57 ${key.y} A18 18 0 0 1 93 ${key.y}` },
  { d: `M57 ${key.y} A18 18 0 0 0 93 ${key.y}`, dashed: true },
  {
    d: `M${cornerX} ${h} V${cornerY} A${three} ${three} 0 0 1 ${w - cornerX} ${cornerY} V${h}`,
  },
  {
    d: `M${hoop.x - restricted} 128 V${hoop.y} A${restricted} ${restricted} 0 0 1 ${hoop.x + restricted} ${hoop.y} V128`,
  },
  { d: `M66 128 H84` },
  { d: `M75 128 V126.5` },
  // lane-space marks
  { d: `M${key.x} 122.5 h-1.5 M${key.x + key.w} 122.5 h1.5` },
  { d: `M${key.x} 113 h-1.5 M${key.x + key.w} 113 h1.5` },
  { d: `M${key.x} 104.5 h-1.5 M${key.x + key.w} 104.5 h1.5` },
];

export function HalfCourt({
  draw = false,
  stroke = 0.55,
  className,
  children,
  underlay,
  title,
  ...rest
}: {
  draw?: boolean;
  stroke?: number;
  className?: string;
  children?: ReactNode;
  /** drawn below the lines (zone fills, wood) */
  underlay?: ReactNode;
  title?: string;
} & Omit<SVGProps<SVGSVGElement>, "children" | "stroke" | "title">) {
  return (
    <svg
      viewBox={`-2 -2 ${w + 4} ${h + 4}`}
      className={cn("block h-auto w-full text-line-strong", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...rest}
    >
      {underlay}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {LINES.map((l, i) => (
          <path
            key={i}
            d={l.d}
            pathLength={1}
            strokeDasharray={l.dashed ? "0.04 0.03" : undefined}
            className={draw ? (l.dashed ? "fade-in" : "draw-line") : undefined}
            style={draw ? { animationDelay: `${i * 70 + (l.dashed ? 500 : 0)}ms` } : undefined}
            opacity={l.dashed ? 0.7 : 1}
          />
        ))}
        <circle
          cx={hoop.x}
          cy={hoop.y}
          r={2.25}
          pathLength={1}
          className={cn("text-ball", draw && "draw-line")}
          stroke="currentColor"
          style={draw ? { animationDelay: `${LINES.length * 70}ms` } : undefined}
        />
      </g>
      {children}
    </svg>
  );
}

/** Make = O, miss = X — the way coaches chart shots on a clipboard. */
export function ShotMark({
  x,
  y,
  made,
  size = 1.9,
  delay,
  dim = false,
}: {
  x: number;
  y: number;
  made: boolean;
  size?: number;
  delay?: number | undefined;
  dim?: boolean;
}) {
  const style = delay === undefined ? undefined : { animationDelay: `${delay}ms` };
  const cls = delay !== undefined ? "mark-pop" : undefined;
  const s = size * 0.78;
  return (
    // dimming lives on the wrapper so it is not overridden by the entrance animation
    <g
      className="transition-opacity duration-300"
      opacity={dim ? (made ? 0.14 : 0.1) : made ? 1 : 0.72}
    >
      {made ? (
        <circle
          cx={x}
          cy={y}
          r={size}
          fill="none"
          stroke="var(--ball)"
          strokeWidth={0.75}
          className={cls}
          style={style}
        />
      ) : (
        <path
          d={`M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}`}
          stroke="var(--marker)"
          strokeWidth={0.7}
          strokeLinecap="round"
          className={cls}
          style={style}
        />
      )}
    </g>
  );
}
