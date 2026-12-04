/** Three small side-line drawings of what a court camera measures. Pure SVG, palette tokens only. */

import { useI18n } from "@/i18n";

export function ArcDiagram({ angle }: { angle: number }) {
  const { t } = useI18n();
  return (
    <svg
      viewBox="0 0 260 160"
      className="h-auto w-full"
      role="img"
      aria-label={t.diagrams.arcAria(angle)}
    >
      <g fill="none" stroke="var(--line-strong)" strokeWidth="2" strokeLinecap="round">
        <path d="M8 148 H252" />
        {/* backboard and rim */}
        <path d="M232 34 V82" strokeWidth="3" />
        <path d="M232 70 H212" />
        <path d="M222 70 V148" opacity="0.35" strokeDasharray="3 5" />
      </g>
      {/* flight */}
      <path
        d="M40 98 Q128 -18 214 66"
        fill="none"
        stroke="var(--ball)"
        strokeWidth="2.5"
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
      {/* release angle */}
      <path d="M40 98 H92" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="2 4" />
      <path d="M78 98 A38 38 0 0 0 63 67.7" fill="none" stroke="var(--marker)" strokeWidth="1.5" />
      <text x="84" y="86" className="num" fontSize="22" fill="var(--marker)">
        {angle}°
      </text>
      <circle cx="40" cy="98" r="9" fill="var(--ball)" />
      <path d="M31 98 H49 M40 89 V107" stroke="var(--c-marker)" strokeWidth="1.2" />
      <text x="40" y="140" fontSize="12" textAnchor="middle" fill="var(--muted-foreground)">
        {t.diagrams.release}
      </text>
    </svg>
  );
}

export function SprintDiagram({ value, unit }: { value: string; unit: string }) {
  const { t } = useI18n();
  return (
    <svg
      viewBox="0 0 260 160"
      className="h-auto w-full"
      role="img"
      aria-label={t.diagrams.speedAria(value, unit)}
    >
      <g fill="none" stroke="var(--line-strong)" strokeWidth="2" strokeLinejoin="round">
        <rect x="8" y="24" width="244" height="124" rx="2" />
        <path d="M130 24 V148" />
        <circle cx="130" cy="86" r="16" />
        <path d="M8 66 H40 V106 H8 M252 66 H220 V106 H252" />
      </g>
      <path
        d="M22 126 C70 132 84 60 130 74 S 196 118 236 86"
        fill="none"
        stroke="var(--ball)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="10 6"
      />
      <path
        d="M228 80 L238 85 L230 94"
        fill="none"
        stroke="var(--ball)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="126" r="5" fill="var(--marker)" />
      <g>
        <rect x="136" y="2" width="116" height="30" rx="15" fill="var(--marker)" />
        <text x="194" y="23" textAnchor="middle" className="num" fontSize="19" fill="var(--board)">
          {value} {unit}
        </text>
      </g>
    </svg>
  );
}

export function JumpDiagram({ cm, label }: { cm: number; label: string }) {
  const { t } = useI18n();
  const max = 100;
  const top = 148 - (cm / max) * 124;
  return (
    <svg
      viewBox="0 0 260 160"
      className="h-auto w-full"
      role="img"
      aria-label={t.diagrams.jumpAria(label)}
    >
      <path d="M8 148 H252" stroke="var(--line-strong)" strokeWidth="2" />
      {/* ruler */}
      {Array.from({ length: 11 }, (_, i) => {
        const y = 148 - i * 12.4;
        return (
          <g key={i}>
            <path
              d={`M96 ${y} H${i % 5 === 0 ? 116 : 108}`}
              stroke="var(--line-strong)"
              strokeWidth="1.5"
            />
            {i % 5 === 0 && (
              <text x="88" y={y + 4} textAnchor="end" fontSize="11" fill="var(--muted-foreground)">
                {i * 10}
              </text>
            )}
          </g>
        );
      })}
      <path d="M96 24 V148" stroke="var(--line-strong)" strokeWidth="2" />
      {/* jump */}
      <rect x="128" y={top} width="34" height={148 - top} rx="3" fill="var(--ball)" />
      <path d={`M120 ${top} H200`} stroke="var(--marker)" strokeWidth="1.5" strokeDasharray="3 4" />
      <text x="206" y={top + 7} className="num" fontSize="22" fill="var(--marker)">
        {label}
      </text>
    </svg>
  );
}
