type Attr = { name: string; value: number };

const CX = 160;
const CY = 140;
const R = 104;

function point(i: number, n: number, r: number) {
  const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
  return [CX + Math.cos(a) * r, CY + Math.sin(a) * r] as const;
}

function polygon(values: number[]) {
  return values.map((v, i) => point(i, values.length, (v / 100) * R).join(",")).join(" ");
}

/** Six skills on a hexagon, with an optional comparison outline. */
export function SkillRadar({
  attrs,
  compare,
  label,
}: {
  attrs: Attr[];
  compare?: number[] | undefined;
  /** spoken summary of the chart, written by the caller in the visitor's language */
  label: string;
}) {
  const n = attrs.length;
  return (
    <svg viewBox="-92 0 504 280" className="h-auto w-full" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon
          key={k}
          points={polygon(attrs.map(() => k * 100))}
          fill="none"
          stroke="var(--line)"
          strokeWidth={k === 1 ? 2 : 1}
        />
      ))}
      {attrs.map((_, i) => {
        const [x, y] = point(i, n, R);
        return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="var(--line)" />;
      })}

      {compare && (
        <polygon
          points={polygon(compare)}
          fill="none"
          stroke="var(--marker)"
          strokeWidth="1.8"
          strokeDasharray="5 5"
          strokeLinejoin="round"
          className="fade-in"
        />
      )}
      <polygon
        points={polygon(attrs.map((a) => a.value))}
        fill="color-mix(in oklab, var(--ball) 26%, transparent)"
        stroke="var(--ball)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {attrs.map((a, i) => {
        const [x, y] = point(i, n, (a.value / 100) * R);
        return <circle key={a.name} cx={x} cy={y} r="3.5" fill="var(--ball)" />;
      })}

      {attrs.map((a, i) => {
        const [x, y] = point(i, n, R + 18);
        const anchor = Math.abs(x - CX) < 4 ? "middle" : x > CX ? "start" : "end";
        return (
          <text
            key={a.name}
            x={x}
            y={y + 4}
            textAnchor={anchor}
            fontSize="13"
            fill="var(--muted-foreground)"
          >
            {a.name}{" "}
            <tspan fill="var(--marker)" fontWeight="700">
              {a.value}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}
