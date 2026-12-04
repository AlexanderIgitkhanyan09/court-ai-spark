import { RotateCw } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { SwitchPill } from "@/components/court-time/switch-pill";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

/*
 * A tank-top jersey you can turn in 3D, built from plain CSS transforms.
 *
 * The flat drawing (a 200 × 224 board) is cut into vertical panels, and the panels are set on an
 * elliptical torso, so the back and the chest bulge and the lettering wraps around the body.
 * Light is worked out from the surface angle at each panel edge and blended across the panel,
 * so the torso shades smoothly (see .jersey-stop-* in styles.css).
 */

const VB_W = 200;
const VB_H = 224;
/** stage size, px */
const W = 240;
const S = W / VB_W;
const H = VB_H * S;
/** the drawing's half width: the sides run down x = 28 and x = 172 */
const HALF = 72;
/** the torso's cross-section: half width in drawing units, half depth in px */
const AXIS = 72.6;
const DEPTH = 34;
const PANELS = 16;
const PANEL_U = (HALF * 2) / PANELS;
const PANEL_W = PANEL_U * S;

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const zAt = (u: number) => DEPTH * Math.sqrt(Math.max(0, 1 - (u / AXIS) ** 2));
/** which way the torso faces at u, in degrees: 0 straight out, negative to the left */
const normalAt = (u: number) => {
  const dzdu = (-DEPTH * u) / (AXIS ** 2 * Math.sqrt(Math.max(1e-6, 1 - (u / AXIS) ** 2)));
  return (-Math.atan(dzdu / S) * 180) / Math.PI;
};

/** each panel: where it starts, how far it stands out, how it's turned and stretched */
const PANEL_GEOMETRY = Array.from({ length: PANELS }, (_, i) => {
  const u0 = -HALF + i * PANEL_U;
  const u1 = u0 + PANEL_U;
  const dx = (u1 - u0) * S;
  const dz = zAt(u1) - zAt(u0);
  const turn = (-Math.atan2(dz, dx) * 180) / Math.PI;
  return {
    /** the panel's span in drawing units */
    x1: u0 + VB_W / 2,
    x2: u1 + VB_W / 2,
    nl: r3(normalAt(u0)),
    nr: r3(normalAt(u1)),
    left: r3((u0 + VB_W / 2) * S),
    z: r3(zAt(u0)),
    turn: r3(turn),
    // stretched along the curve, so seen straight on the drawing keeps its proportions
    stretch: r3(Math.hypot(dx, dz) / dx),
  };
});

/** the gap left at the side seams, where back and front meet */
const SEAM_W = r3(2 * zAt(HALF) + 3);

const SIDES = "L168 20 Q158 58 172 88 L172 212 Q100 222 28 212 L28 88 Q42 58 32 20 Z";
const NECK = { back: "M62 8 Q100 30 138 8", front: "M62 8 Q100 62 138 8" } as const;
const OUTLINE = { back: `${NECK.back} ${SIDES}`, front: `${NECK.front} ${SIDES}` } as const;

type Face = "back" | "front";
type Kit = "home" | "away";

const SHADOW = "color-mix(in oklab, var(--c-marker) 55%, black)";
const KITS: Record<Kit, { body: string; ink: string; trim: string; inside: string }> = {
  home: {
    body: "var(--c-marker)",
    ink: "var(--c-board)",
    trim: "var(--c-ball)",
    inside: "color-mix(in oklab, var(--c-marker) 70%, black)",
  },
  away: {
    body: "var(--c-board)",
    ink: "var(--c-marker)",
    trim: "var(--c-ball)",
    inside: "color-mix(in oklab, var(--c-board) 70%, var(--c-marker))",
  },
};

/** spring that carries the jersey to where it was sent */
const STIFFNESS = 70;
const DAMPING = 15;
/** degrees per pixel of drag */
const DRAG = 0.55;
const snap = (a: number) => Math.round(a / 180) * 180;
const rad = (a: number) => (a * Math.PI) / 180;

function Bindings({ face, trim }: { face: Face; trim: string }) {
  return (
    <g fill="none" stroke={trim} strokeLinecap="round">
      <path d={NECK[face]} strokeWidth="7" />
      <path d="M32 20 Q42 58 28 88" strokeWidth="5" />
      <path d="M168 20 Q158 58 172 88" strokeWidth="5" />
    </g>
  );
}

/** the printed outside of one face */
function Print({
  face,
  kit,
  surname,
  number,
  chest,
  arcs,
  light,
}: {
  face: Face;
  /** this panel's light gradients: their id and the span they run across */
  light: { id: string; x1: number; x2: number };
  kit: Kit;
  surname: string;
  number: number;
  chest: string;
  arcs: { name: string; chest: string };
}) {
  const c = KITS[kit];
  const back = face === "back";
  const size = back ? 118 : 66;
  const y = back ? 200 : 172;
  const name = surname.toUpperCase();
  return (
    <>
      <path d={OUTLINE[face]} fill={c.body} />
      {/* side panels, which carry on round the seams */}
      <path d="M28 88 L37 88 L37 213.2 L28 212 Z" fill={c.trim} />
      <path d="M172 88 L163 88 L163 213.2 L172 212 Z" fill={c.trim} />
      <Bindings face={face} trim={c.trim} />

      <g fontFamily="var(--font-display)" textAnchor="middle" lang="en">
        {back ? (
          <>
            <g aria-hidden="true">
              <circle cx="100" cy="42" r="5.5" fill={c.trim} />
              <path
                d="M100 36.5v11M94.5 42h11M96.6 38c1.6 1.4 1.6 6.6 0 8M103.4 38c-1.6 1.4-1.6 6.6 0 8"
                fill="none"
                stroke={c.body}
                strokeWidth="0.9"
              />
            </g>
            <text fill={c.ink} fontWeight="800" fontSize="16" letterSpacing="1.4">
              <textPath
                href={`#${arcs.name}`}
                startOffset="50%"
                {...(name.length > 11 ? { textLength: 112, lengthAdjust: "spacingAndGlyphs" } : {})}
              >
                {name}
              </textPath>
            </text>
          </>
        ) : (
          <text fill={c.ink} fontWeight="800" fontSize="21" letterSpacing="2.5">
            <textPath href={`#${arcs.chest}`} startOffset="50%">
              {chest.toUpperCase()}
            </textPath>
          </text>
        )}
        {/* the number, outlined twice the way stitched numbers are */}
        <g fontWeight="900" fontSize={size} strokeLinejoin="round">
          <text x="100" y={y} fill={c.trim} stroke={c.trim} strokeWidth={back ? 10 : 6}>
            {number}
          </text>
          <text x="100" y={y} fill={c.body} stroke={c.body} strokeWidth={back ? 5 : 3}>
            {number}
          </text>
          <text x="100" y={y} fill={c.ink}>
            {number}
          </text>
        </g>
      </g>

      {/* an edge that still reads when the kit matches the page */}
      <path
        d={OUTLINE[face]}
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="1.2"
        strokeLinejoin="round"
        opacity="0.6"
      />
      <defs>
        <linearGradient
          id={`${light.id}-s`}
          gradientUnits="userSpaceOnUse"
          x1={light.x1}
          x2={light.x2}
        >
          <stop offset="0" className="jersey-stop-l" style={{ stopColor: SHADOW }} />
          <stop offset="1" className="jersey-stop-r" style={{ stopColor: SHADOW }} />
        </linearGradient>
        <linearGradient
          id={`${light.id}-g`}
          gradientUnits="userSpaceOnUse"
          x1={light.x1}
          x2={light.x2}
        >
          <stop offset="0" className="jersey-glint-l" stopColor="var(--c-board)" />
          <stop offset="1" className="jersey-glint-r" stopColor="var(--c-board)" />
        </linearGradient>
      </defs>
      <path d={OUTLINE[face]} fill={`url(#${light.id}-s)`} />
      <path d={OUTLINE[face]} fill={`url(#${light.id}-g)`} />
    </>
  );
}

/** the inside of one face, seen through the neck and the armholes */
function Lining({ face, kit }: { face: Face; kit: Kit }) {
  const c = KITS[kit];
  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={W} height={H} className="absolute inset-0">
      <path d={OUTLINE[face]} style={{ fill: c.inside }} />
      <Bindings face={face} trim={c.trim} />
      {face === "back" && (
        <rect x="93" y="22" width="14" height="10" rx="1.5" fill={c.ink} opacity="0.55" />
      )}
      <path d={OUTLINE[face]} fill={SHADOW} opacity="0.35" />
    </svg>
  );
}

export function Jersey({
  surname,
  name,
  number,
  chest,
  className,
}: {
  /** printed across the back, in Latin letters */
  surname: string;
  /** the player's name in the visitor's language, for screen readers */
  name: string;
  number: number;
  /** printed across the chest */
  chest: string;
  className?: string | undefined;
}) {
  const { t } = useI18n();
  const [kit, setKit] = useState<Kit>("home");
  const [facing, setFacing] = useState<Face>("back");
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const arcs = { name: `${id}-name`, chest: `${id}-chest` };

  const stage = useRef<HTMLDivElement>(null);
  const spinner = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const sim = useRef({
    angle: 0,
    vel: 0,
    target: 0,
    raf: 0,
    last: 0,
    reduce: false,
    facing: "back" as Face,
    drag: null as null | { id: number; x: number; t: number; moved: number },
  });

  function paint() {
    const s = sim.current;
    const el = spinner.current;
    if (!el) return;
    el.style.transform = `rotateY(${s.angle}deg)`;
    el.style.setProperty("--a", String(s.angle));
    const c = Math.cos(rad(s.angle));
    if (shadow.current) shadow.current.style.transform = `scaleX(${0.42 + 0.58 * Math.abs(c)})`;
    stage.current?.setAttribute("aria-valuenow", String(Math.round(((s.angle % 360) + 360) % 360)));
    const now: Face = c >= 0 ? "back" : "front";
    if (now !== s.facing) {
      s.facing = now;
      setFacing(now);
    }
  }

  function frame(time: number) {
    const s = sim.current;
    const dt = Math.min(0.05, Math.max(0.001, (time - s.last) / 1000));
    s.last = time;
    const acc = STIFFNESS * (s.target - s.angle) - DAMPING * s.vel;
    s.vel += acc * dt;
    s.angle += s.vel * dt;
    if (Math.abs(s.target - s.angle) < 0.05 && Math.abs(s.vel) < 0.5) {
      s.angle = s.target;
      s.vel = 0;
      s.raf = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(frame);
  }

  function goTo(target: number) {
    const s = sim.current;
    s.target = target;
    if (s.reduce) {
      s.angle = target;
      s.vel = 0;
      paint();
      return;
    }
    if (!s.raf) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(frame);
    }
  }

  function stop() {
    const s = sim.current;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
  }

  // one full turn after the page settles, so it's clear the jersey moves
  useEffect(() => {
    const s = sim.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = s.reduce ? 0 : window.setTimeout(() => goTo(360), 700);
    return () => {
      window.clearTimeout(timer);
      stop();
    };
    // goTo and stop only touch refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stop();
    const s = sim.current;
    s.vel = 0;
    s.drag = { id: e.pointerId, x: e.clientX, t: e.timeStamp, moved: 0 };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.x = e.clientX;
    d.t = e.timeStamp;
    d.moved += Math.abs(dx);
    s.angle += dx * DRAG;
    s.target = s.angle;
    // degrees a second, smoothed over the last few moves
    s.vel = 0.7 * ((dx * DRAG) / dt) * 1000 + 0.3 * s.vel;
    paint();
  }

  function release(e: PointerEvent<HTMLDivElement>, tap: boolean) {
    const s = sim.current;
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    s.drag = null;
    if (tap && d.moved < 6) {
      s.vel = 0;
      goTo(snap(s.angle) + 180);
      return;
    }
    // a drag that stopped before letting go doesn't fling
    const v = e.timeStamp - d.t > 90 ? 0 : Math.max(-1800, Math.min(1800, s.vel));
    s.vel = v;
    goTo(snap(s.angle + v * 0.3));
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const s = sim.current;
    const base = s.target;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = base + 30;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = base - 30;
    else if (e.key === "Enter" || e.key === " ") next = snap(base) + 180;
    else if (e.key === "Home") next = Math.round(base / 360) * 360;
    else if (e.key === "End") next = Math.round((base - 180) / 360) * 360 + 180;
    if (next === null) return;
    e.preventDefault();
    goTo(next);
  }

  const shell = (face: Face) =>
    PANEL_GEOMETRY.map((g, i) => (
      <div
        key={i}
        className="absolute top-0 overflow-hidden"
        style={
          {
            // half a pixel of bleed each side hides the hairline between panels
            left: g.left - 0.5,
            width: PANEL_W + 1.5,
            height: H,
            transform: `translateZ(${g.z}px) rotateY(${g.turn}deg) scaleX(${g.stretch})`,
            transformOrigin: "0.5px 50%",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            "--nl": face === "back" ? g.nl : g.nl + 180,
            "--nr": face === "back" ? g.nr : g.nr + 180,
          } as CSSProperties
        }
      >
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          width={W}
          height={H}
          className="absolute top-0 [&_path]:transition-[fill] [&_path]:duration-300 [&_text]:transition-[fill,stroke] [&_text]:duration-300"
          style={{ left: 0.5 - g.left }}
        >
          <Print
            face={face}
            kit={kit}
            surname={surname}
            number={number}
            chest={chest}
            arcs={arcs}
            light={{ id: `${id}-${face}${i}`, x1: g.x1, x2: g.x2 }}
          />
        </svg>
      </div>
    ));

  const seam = (side: 1 | -1) => (
    <div
      className="absolute"
      style={
        {
          left: (W - SEAM_W) / 2,
          top: 88 * S,
          width: SEAM_W,
          height: 124.6 * S,
          background: KITS[kit].trim,
          transform: `rotateY(${side * 90}deg) translateZ(${HALF * S}px)`,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          "--n": side * 90,
        } as CSSProperties
      }
    >
      <div className="jersey-shade absolute inset-0" style={{ background: SHADOW }} />
    </div>
  );

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div
        ref={stage}
        role="slider"
        tabIndex={0}
        aria-label={t.jersey.aria}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={0}
        aria-valuetext={
          facing === "back" ? t.jersey.back(name, number) : t.jersey.front(chest, number)
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => release(e, true)}
        onPointerCancel={(e) => release(e, false)}
        onKeyDown={onKeyDown}
        className="relative cursor-grab touch-pan-y rounded-2xl select-none active:cursor-grabbing"
        style={{ width: W, height: H + 30, perspective: "900px", perspectiveOrigin: "50% 40%" }}
      >
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <defs>
            <path id={arcs.name} d="M40 88 Q100 60 160 88" />
            <path id={arcs.chest} d="M44 102 Q100 74 156 102" />
          </defs>
        </svg>

        {/* the floor: a centre circle, and the jersey's shadow on it */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 36"
          className="absolute left-0"
          style={{ top: H - 12, width: W, height: 36 }}
        >
          <ellipse
            cx="120"
            cy="18"
            rx="114"
            ry="14"
            fill="none"
            stroke="var(--line)"
            strokeWidth="2"
          />
          <ellipse
            cx="120"
            cy="18"
            rx="42"
            ry="5"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.5"
          />
        </svg>
        <div
          ref={shadow}
          aria-hidden="true"
          className="absolute rounded-[50%]"
          style={{
            top: H - 6,
            left: (W - 180) / 2,
            width: 180,
            height: 24,
            background:
              "radial-gradient(closest-side, color-mix(in oklab, var(--foreground) 26%, transparent), transparent)",
          }}
        />

        <div
          ref={spinner}
          aria-hidden="true"
          className="absolute top-0 left-0 will-change-transform"
          style={
            {
              width: W,
              height: H,
              transformStyle: "preserve-3d",
              transform: "rotateY(0deg)",
              "--a": 0,
            } as CSSProperties
          }
        >
          {/* insides first: they only show through the openings */}
          <div
            className="absolute inset-0"
            style={{
              transform: "translateZ(0.5px) rotateY(180deg)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <Lining face="back" kit={kit} />
          </div>
          <div
            className="absolute inset-0"
            style={{
              transform: "translateZ(-0.5px)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <Lining face="front" kit={kit} />
          </div>

          {shell("back")}
          <div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d", transform: "rotateY(180deg)" }}
          >
            {shell("front")}
          </div>
          {seam(1)}
          {seam(-1)}
        </div>
      </div>

      <p className="mt-2 text-center text-[13px] text-muted-foreground">{t.jersey.hint}</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <Button variant="glass" size="sm" onClick={() => goTo(snap(sim.current.target) + 360)}>
          <RotateCw className="size-4" aria-hidden="true" />
          {t.jersey.spin}
        </Button>
        <SwitchPill
          size="sm"
          label={t.jersey.kit}
          value={kit}
          onChange={setKit}
          options={[
            { value: "home", label: t.jersey.home },
            { value: "away", label: t.jersey.away },
          ]}
        />
      </div>
    </div>
  );
}
