"use client";

import { useEffect, useRef, useState } from "react";
import { Box, C, House, type Iso, P, groundM, heartPath, leftM, pts, rightM, tone } from "./iso";
import { Parcel } from "./IsoArt";
import { AP, APTS_BOX, APTS_DOTS, CITIES, INDIA, INDIA_BOX, INDIA_DOTS, PUL, TS, TS_LABEL } from "./geo-data";
import { DotGlobe } from "./DotGlobe";

/*
 * One small looping scene for each service, in the same drawn style as the
 * parcel story above it. Movement is plain SVG/CSS animation, and every scene
 * pauses while it is off screen.
 */

const KRAFT = "#c99a62";
const BLUE = "#1729b8";
const GREEN = "#00c83e";
const RED = "#e5252a";
const NAVY = "#101828";
const FONT = "Manrope Variable, Anek Telugu Variable, system-ui, sans-serif";

export type ArtLabels = { ap: string; ts: string; offer: string };

/** Pauses CSS and SMIL animation inside `ref` while it is off screen. */
export function usePauseOffscreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const svg = ref.current?.querySelector("svg");
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.setCurrentTime(4.2);
      svg.pauseAnimations();
      return;
    }
    if (on) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [on]);
  return { ref, on };
}

/* ---------- shared bits ---------- */

/** A tiny parcel cube centred on 0,0 in screen space. */
export const MiniParcel = ({ s = 5 }: { s?: number }) => (
  <g>
    <polygon points={`0,${-s} ${s * C * 1.2},${-s / 2} 0,0 ${-s * C * 1.2},${-s / 2}`} fill={tone(KRAFT, 0.18)} />
    <polygon points={`${-s * C * 1.2},${-s / 2} 0,0 0,${s} ${-s * C * 1.2},${s / 2}`} fill={KRAFT} />
    <polygon points={`0,0 ${s * C * 1.2},${-s / 2} ${s * C * 1.2},${s / 2} 0,${s}`} fill={tone(KRAFT, -0.18)} />
    <line x1={-s * 0.6} y1={-s * 0.8} x2={s * 0.6} y2={-s * 0.2} stroke={GREEN} strokeWidth={s * 0.28} />
  </g>
);

export const MapPin = ({ x, y, color = RED, size = 1 }: { x: number; y: number; color?: string; size?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={5 * size} ry={2 * size} fill={NAVY} opacity={0.15} />
    <g className="ia-bob">
      <g transform={`scale(${size})`}>
        <path d="M0 0 C-8 -10 -9 -13 -9 -18 A9 9 0 1 1 9 -18 C9 -13 8 -10 0 0Z" fill={color} />
        <circle cx={0} cy={-18} r={3.4} fill="#fff" />
      </g>
    </g>
  </g>
);

export const City = ({ x, y, color = BLUE, delay = 0 }: { x: number; y: number; color?: string; delay?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse className="sa-ping" rx={6} ry={3.2} fill="none" stroke={color} strokeWidth={1.2} style={{ animationDelay: `${delay}s` }} />
    <ellipse rx={2.8} ry={1.7} fill={color} />
  </g>
);

/** A curved route with a parcel riding along it. */
export function Route({
  a,
  b,
  lift = 24,
  dur = 3.2,
  begin = 0,
  color = GREEN,
  s = 4.5,
}: {
  a: [number, number];
  b: [number, number];
  lift?: number;
  dur?: number;
  begin?: number;
  color?: string;
  s?: number;
}) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2 - lift;
  const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="3 4" strokeLinecap="round" opacity={0.85} className="sa-dash" />
      <g opacity={0}>
        <animateMotion dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" path={d} keyPoints="0;1;1" keyTimes="0;0.75;1" calcMode="linear" />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.08;0.7;0.78;1" dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" />
        <MiniParcel s={s} />
      </g>
    </g>
  );
}

/** A tilted, extruded map: north stays up, the land reads as a slab. */
function mapFit(box: readonly number[], cx: number, cy: number, k: number, sy = 0.62) {
  const mcx = (box[0] + box[2]) / 2;
  const mcy = (box[1] + box[3]) / 2;
  const tx = cx - mcx * k;
  const ty = cy - mcy * k * sy;
  return {
    m: (dy = 0) => `matrix(${k} 0 0 ${k * sy} ${tx.toFixed(1)} ${(ty + dy).toFixed(1)})`,
    p: (x: number, y: number): [number, number] => [tx + x * k, ty + y * k * sy],
    k,
  };
}

/* ---------- scenes ---------- */

function Van({ I, x, y }: { I: Iso; x: number; y: number }) {
  const d = 0.9;
  const L = 1.9;
  const cab = 0.72;
  return (
    <g>
      <g transform={groundM(I)}>
        <ellipse cx={x + 1.3} cy={y + 0.45} rx={1.6} ry={0.6} fill={NAVY} opacity={0.09} />
      </g>
      <g className="ia-rumble">
        <Box I={I} x={x} y={y} z={0.16} w={L} d={d} h={1.12} color="#ffffff" left="#f7f8fb" right="#e4e8f0" />
        <Box I={I} x={x + L} y={y + 0.04} z={0.16} w={cab} d={d - 0.08} h={0.78} color="#ffffff" left="#f7f8fb" right="#e4e8f0" />
        <g transform={rightM(I, x + L + cab, y + d - 0.04, 0.94)}>
          <rect x={0.08} y={0.06} width={d - 0.24} height={0.32} rx={0.04} fill="#1d2d6b" />
          <rect x={0.06} y={0.5} width={0.12} height={0.06} fill="#ffd45e" />
          <rect x={d - 0.32} y={0.5} width={0.12} height={0.06} fill="#ffd45e" />
        </g>
        <g transform={leftM(I, y + d - 0.04, x + L, 0.94)}>
          <rect x={0.1} y={0.08} width={0.46} height={0.28} rx={0.04} fill="#1d2d6b" />
        </g>
        <g transform={leftM(I, y + d, x, 1.28)}>
          <rect x={0} y={0.74} width={L} height={0.16} fill={GREEN} />
          <text x={0.14} y={0.5} fontSize={0.3} fontWeight={800} fill={BLUE} fontFamily="Sora Variable, system-ui, sans-serif">
            ELAHI
          </text>
          <path d={heartPath(0.28)} transform={`translate(${L - 0.3} 0.4)`} fill={RED} />
        </g>
        <g transform={leftM(I, y + d, x, 0.16)}>
          {[0.42, L + 0.36].map((u) => (
            <g key={u}>
              <circle cx={u} cy={0} r={0.2} fill={NAVY} />
              <circle cx={u} cy={0} r={0.08} fill="#c4cad6" />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

function Tree({ I, x, y }: { I: Iso; x: number; y: number }) {
  const [bx, by] = P(I, x, y, 0);
  const s = I.s / 26;
  return (
    <g>
      <g transform={groundM(I)}>
        <ellipse cx={x} cy={y} rx={0.32} ry={0.2} fill={NAVY} opacity={0.08} />
      </g>
      <rect x={bx - 1.6 * s} y={by - 14 * s} width={3.2 * s} height={14 * s} rx={1} fill="#9b6a3c" />
      <circle cx={bx} cy={by - 19 * s} r={9 * s} fill="#13b24a" />
      <circle cx={bx - 3 * s} cy={by - 22 * s} r={4 * s} fill="#3fd56f" />
    </g>
  );
}

/** Local: a van brings a parcel from one house to the next street. */
function LocalScene() {
  const I: Iso = { s: 23, ox: 118, oy: 54 };
  const dur = 7;
  const [ux, uy] = [C * I.s, 0.5 * I.s]; // screen step for one unit of x
  const at = (u: number) => `${(u * ux).toFixed(1)} ${(u * uy).toFixed(1)}`;
  const [hx, hy] = P(I, 5.6, 0.55, 2.3);
  return (
    <svg viewBox="0 0 320 200" aria-hidden className="h-full w-full">
      <defs>
        <linearGradient id="sa-l-fade" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="300" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity={0} />
          <stop offset="0.12" stopColor="#fff" />
          <stop offset="0.86" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="sa-l-mask">
          <rect x="0" y="0" width="320" height="200" fill="url(#sa-l-fade)" />
        </mask>
      </defs>
      <Box I={I} x={0} y={0} z={-0.25} w={7.4} d={3.7} h={0.25} color="#eef1f6" top="#f6f8fb" right="#dfe4ee" />
      <g transform={groundM(I)}>
        <rect x={0.2} y={0.2} width={3.4} height={1.3} rx={0.2} fill="#e3f6e9" />
        <rect x={4.1} y={0.2} width={3.1} height={1.3} rx={0.2} fill="#e3f6e9" />
        <rect x={0} y={1.75} width={7.4} height={1.1} fill="#e4e8f0" />
        <line x1={0.2} y1={2.3} x2={7.2} y2={2.3} stroke="#fff" strokeWidth={0.07} strokeDasharray="0.35 0.3" />
      </g>
      <House I={I} x={0.55} y={0.35} w={1.5} d={1.0} h={0.95} roof={BLUE} />
      <House I={I} x={4.9} y={0.35} w={1.5} d={1.0} h={0.95} roof="#0fa83c" />
      <Tree I={I} x={2.9} y={0.8} />
      <Tree I={I} x={3.45} y={0.6} />
      <Tree I={I} x={6.95} y={1.1} />
      {/* parcel left at the green house's door */}
      <g opacity={0}>
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.44;0.5;0.9;1" dur={`${dur}s`} repeatCount="indefinite" />
        <Parcel I={I} x={5.1} y={1.42} w={0.42} d={0.42} h={0.34} label={false} />
      </g>
      <g opacity={0}>
        <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.5;0.62;0.9" dur={`${dur}s`} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values={`${hx} ${hy + 6};${hx} ${hy - 12}`} keyTimes="0;1" dur={`${dur}s`} repeatCount="indefinite" />
        <path d={heartPath(16)} fill={RED} />
      </g>
      <g mask="url(#sa-l-mask)">
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`${at(-3.2)};${at(2.3)};${at(2.3)};${at(7.6)}`}
            keyTimes="0;0.4;0.55;1"
            keySplines="0.2 0 0.3 1;0 0 1 1;0.6 0 0.8 1"
            calcMode="spline"
            dur={`${dur}s`}
            repeatCount="indefinite"
          />
          <Van I={I} x={0.4} y={1.85} />
        </g>
      </g>
      <MapPin x={P(I, 1.3, 0.85, 1.75)[0]} y={P(I, 1.3, 0.85, 1.75)[1]} color={BLUE} size={0.8} />
      <MapPin x={P(I, 5.65, 0.85, 1.75)[0]} y={P(I, 5.65, 0.85, 1.75)[1]} color={RED} size={0.8} />
    </svg>
  );
}

/** State: Andhra Pradesh and Telangana, with parcels running between towns. */
function StateScene({ labels }: { labels: ArtLabels }) {
  const f = mapFit(APTS_BOX, 160, 100, 28, 0.6);
  const p = (k: keyof typeof CITIES) => f.p(CITIES[k][0], CITIES[k][1]);
  const pul = f.p(PUL[0], PUL[1]);
  const [ax, ay] = f.p(-0.9, 7.2);
  const [tx, ty] = f.p(TS_LABEL[0], TS_LABEL[1]);
  return (
    <svg viewBox="0 0 320 200" aria-hidden className="h-full w-full">
      <g transform={f.m(4)}>
        <path d={AP} fill="#7fd59b" />
        <path d={TS} fill="#9aa5e6" />
      </g>
      <g transform={f.m()}>
        <path d={AP} fill="#dff7e7" stroke="#0a9a37" strokeWidth={0.05} strokeLinejoin="round" />
        <path d={TS} fill="#e3e7fb" stroke={BLUE} strokeWidth={0.05} strokeLinejoin="round" />
        <path d={APTS_DOTS} stroke={NAVY} strokeOpacity={0.18} strokeWidth={0.07} strokeLinecap="round" />
      </g>
      <text x={tx - 4} y={ty - 6} textAnchor="middle" fontSize={11} fontWeight={700} fill={BLUE} fontFamily={FONT} stroke="#fff" strokeWidth={3} paintOrder="stroke">
        {labels.ts}
      </text>
      <text x={ax} y={ay} textAnchor="middle" fontSize={11} fontWeight={700} fill="#008f2c" fontFamily={FONT} stroke="#fff" strokeWidth={3} paintOrder="stroke">
        {labels.ap}
      </text>
      {(["hyderabad", "warangal", "vijayawada", "visakhapatnam", "tirupati", "kurnool", "nellore"] as const).map((c, i) => {
        const [x, y] = p(c);
        return <City key={c} x={x} y={y} color={i < 2 ? BLUE : "#008f2c"} delay={i * 0.35} />;
      })}
      <Route a={pul} b={p("hyderabad")} lift={30} dur={3.4} begin={0} />
      <Route a={pul} b={p("visakhapatnam")} lift={34} dur={3.4} begin={1.1} color={BLUE} />
      <Route a={pul} b={p("vijayawada")} lift={22} dur={3.4} begin={2.2} />
      <Route a={pul} b={p("warangal")} lift={30} dur={3.4} begin={1.7} color={BLUE} />
      <Route a={pul} b={p("tirupati")} lift={14} dur={3.4} begin={0.6} />
      <MapPin x={pul[0]} y={pul[1]} />
    </svg>
  );
}

/** National: India in dots, parcels heading out to every corner. */
function NationalScene() {
  const f = mapFit(INDIA_BOX, 160, 98, 9.6, 0.6);
  const pul = f.p(PUL[0], PUL[1]);
  const to = (["delhi", "mumbai", "kolkata", "guwahati", "jaipur", "chennai", "bengaluru", "kochi", "lucknow", "ahmedabad"] as const).map((k) =>
    f.p(CITIES[k][0], CITIES[k][1]),
  );
  return (
    <svg viewBox="0 0 320 200" aria-hidden className="h-full w-full">
      <g transform={f.m(5)}>
        <path d={INDIA} fill="#c9cff0" />
      </g>
      <g transform={f.m()}>
        <path d={INDIA} fill="#f1f3fd" stroke={BLUE} strokeOpacity={0.5} strokeWidth={0.12} strokeLinejoin="round" />
        <path d={INDIA_DOTS} stroke={BLUE} strokeOpacity={0.45} strokeWidth={0.22} strokeLinecap="round" />
        <path d={AP} fill={GREEN} fillOpacity={0.45} stroke="#0a9a37" strokeWidth={0.12} />
        <path d={TS} fill={GREEN} fillOpacity={0.25} />
      </g>
      {to.map(([x, y], i) => (
        <City key={i} x={x} y={y} color={i % 2 ? GREEN : BLUE} delay={i * 0.3} />
      ))}
      {to.slice(0, 8).map((b, i) => (
        <Route key={i} a={pul} b={b} lift={18 + Math.abs(b[1] - pul[1]) * 0.25} dur={4} begin={i * 0.5} color={i % 2 ? BLUE : GREEN} s={3.8} />
      ))}
      <MapPin x={pul[0]} y={pul[1]} size={0.85} />
    </svg>
  );
}

/** International: the dotted globe, with parcels flying out from India. */
function InternationalScene({ on }: { on: boolean }) {
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 320 200" aria-hidden className="absolute inset-0 h-full w-full">
        <ellipse cx={160} cy={186} rx={70} ry={8} fill={NAVY} opacity={0.08} />
        <ellipse cx={160} cy={100} rx={118} ry={34} fill="none" stroke={BLUE} strokeOpacity={0.12} strokeDasharray="2 5" className="sa-dash" />
      </svg>
      <DotGlobe active={on} speed={22} swing={55} size={0.42} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/** Packing: the lid drops, tape runs across, the Elahi Express sticker lands. */
function PackScene() {
  const I: Iso = { s: 46, ox: 152, oy: 52 };
  const x = 0.4;
  const y = 0.5;
  const w = 1.5;
  const d = 1.3;
  const h = 1.05;
  const dur = "6s";
  const lid = 0.12;
  const top = (z: number) =>
    pts(I, [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ]);
  const [, liftPx] = [0, I.s * 1.6];
  return (
    <svg viewBox="0 0 320 200" aria-hidden className="h-full w-full">
      <g transform={groundM(I)}>
        <ellipse cx={x + w / 2 + 0.1} cy={y + d / 2 + 0.15} rx={1.45} ry={1.15} fill="#e9edf5" />
        <ellipse cx={x + w / 2 + 0.2} cy={y + d / 2 + 0.25} rx={1.0} ry={0.75} fill={NAVY} opacity={0.08} />
        {/* bubble wrap */}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={-0.55 + c * 0.2 + (r % 2) * 0.1} cy={0.9 + r * 0.18} r={0.075} fill="#dce4fb" stroke="#b9c6f3" strokeWidth={0.015} />),
        )}
      </g>
      {/* open box with a gift inside */}
      <Box I={I} x={x} y={y} w={w} d={d} h={h} color={KRAFT} top="#7b5530" />
      <polygon points={top(h)} fill="#6d4a29" />
      <polygon
        points={pts(I, [
          [x + 0.08, y + 0.08, h],
          [x + w - 0.08, y + 0.08, h],
          [x + w - 0.08, y + 0.08, h - 0.4],
          [x + 0.08, y + 0.08, h - 0.4],
        ])}
        fill="#5c3e22"
      />
      <g transform={`translate(${P(I, x + w / 2, y + d / 2, h)[0]} ${P(I, x + w / 2, y + d / 2, h)[1] - 6})`}>
        <path d={heartPath(22)} fill={RED} />
      </g>
      {/* lid */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 ${-liftPx};0 ${-liftPx};0 0;0 -4;0 0;0 0`} keyTimes="0;0.12;0.26;0.3;0.34;1" dur={dur} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;1;1;0" keyTimes="0;0.1;0.18;0.86;0.95;1" dur={dur} repeatCount="indefinite" />
        <Box I={I} x={x - 0.03} y={y - 0.03} z={h - 0.02} w={w + 0.06} d={d + 0.06} h={lid} color={tone(KRAFT, 0.02)} />
        {/* tape */}
        <g transform={groundM(I, h + lid - 0.02)}>
          <line x1={x + w / 2} y1={y - 0.03} x2={x + w / 2} y2={y + d + 0.03} stroke={GREEN} strokeWidth={0.24} pathLength={1} strokeDasharray="1 1">
            <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes="0;0.36;0.5;1" dur={dur} repeatCount="indefinite" />
          </line>
        </g>
        <g transform={leftM(I, y + d + 0.03, x + w / 2 - 0.12, h + lid - 0.02)}>
          <rect x={0} y={0} width={0.24} height={0.34} fill="#00b838">
            <animate attributeName="height" values="0;0;0.34;0.34" keyTimes="0;0.48;0.54;1" dur={dur} repeatCount="indefinite" />
          </rect>
        </g>
        {/* sticker */}
        <g transform={rightM(I, x + w + 0.03, y + d + 0.03, h + lid - 0.02)}>
          <g transform={`translate(${(d + 0.06) / 2} ${0.5})`}>
            <g>
              <animateTransform attributeName="transform" type="scale" values="0;0;1.35;0.95;1;1" keyTimes="0;0.56;0.62;0.66;0.7;1" dur={dur} repeatCount="indefinite" />
              <rect x={-0.5} y={-0.26} width={1.0} height={0.52} rx={0.05} fill="#fff" stroke="#e3e7ef" strokeWidth={0.015} />
              <text x={-0.42} y={-0.05} fontSize={0.17} fontWeight={800} fill={GREEN} fontFamily="Sora Variable, system-ui, sans-serif">
                ELAHI
              </text>
              <text x={-0.42} y={0.14} fontSize={0.14} fontWeight={800} fill={BLUE} fontFamily="Sora Variable, system-ui, sans-serif">
                EXPRESS
              </text>
              <path d={heartPath(0.2)} transform="translate(0.33 -0.1)" fill={RED} />
              <rect x={-0.42} y={0.19} width={0.84} height={0.035} fill={GREEN} />
            </g>
          </g>
        </g>
      </g>
      {/* sparkles once it is done */}
      {[
        [248, 54, 0],
        [78, 70, 0.4],
        [236, 132, 0.8],
      ].map(([sx, sy, dl], i) => (
        <g key={i} transform={`translate(${sx} ${sy})`}>
          <path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill={i === 1 ? BLUE : "#8b97ff"} className="ia-twinkle" style={{ animationDelay: `${dl}s` }} />
        </g>
      ))}
    </svg>
  );
}

/** Fast: an Elahi Express parcel flying like a rocket. */
function FastScene() {
  const I: Iso = { s: 40, ox: 150, oy: 70 };
  return (
    <svg viewBox="0 0 320 200" aria-hidden className="h-full w-full overflow-hidden">
      <defs>
        <linearGradient id="sa-flame" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.45" stopColor="#ffb02e" />
          <stop offset="1" stopColor={RED} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* streaks and clouds rushing past */}
      <g stroke={BLUE} strokeLinecap="round" opacity={0.28}>
        {[
          [250, 30, 0],
          [290, 70, 0.3],
          [230, 120, 0.6],
          [300, 150, 0.15],
          [200, 20, 0.45],
          [320, 105, 0.75],
        ].map(([sx, sy, dl], i) => (
          <line key={i} x1={sx} y1={sy} x2={sx - 42} y2={sy + 24} strokeWidth={i % 2 ? 2 : 3} className="sa-streak" style={{ animationDelay: `${dl}s` }} />
        ))}
      </g>
      {[
        [70, 150, 0],
        [260, 170, 0.9],
        [40, 60, 1.6],
      ].map(([cx, cy, dl], i) => (
        <g key={i} className="sa-cloud" style={{ animationDelay: `${-dl}s` }}>
          <g transform={`translate(${cx} ${cy})`} fill="#eef1f8">
            <circle cx={0} cy={0} r={9} />
            <circle cx={11} cy={-4} r={12} />
            <circle cx={24} cy={1} r={8} />
            <rect x={-2} y={0} width={30} height={8} rx={4} />
          </g>
        </g>
      ))}
      <g className="sa-fly">
        {/* flame from the back corner */}
        <g transform={`translate(${P(I, 0.5, 1.2, 0.45)[0]} ${P(I, 0.5, 1.2, 0.45)[1]}) rotate(150)`}>
          <g className="sa-flame">
            <path d="M0 -13 C30 -10 70 -4 92 0 C70 4 30 10 0 13 C-6 6 -6 -6 0 -13Z" fill="url(#sa-flame)" />
            <path d="M0 -6 C18 -4 34 -2 44 0 C34 2 18 4 0 6Z" fill="#fff" opacity={0.8} />
          </g>
        </g>
        {/* fins */}
        <polygon points={pts(I, [[0.1, 1.1, 0.1], [-0.35, 1.1, -0.15], [0.1, 1.1, 0.6]])} fill={BLUE} />
        <polygon points={pts(I, [[0.6, 1.55, 0.1], [0.6, 2.0, -0.15], [0.6, 1.55, 0.6]])} fill="#101f8f" />
        <Parcel I={I} x={0.1} y={0.25} w={1.75} d={1.3} h={1.05} />
        {/* nose */}
        <polygon points={pts(I, [[1.85, 0.25, 1.05], [2.35, 0.9, 0.52], [1.85, 1.55, 1.05]])} fill={tone(KRAFT, 0.12)} />
        <polygon points={pts(I, [[1.85, 1.55, 1.05], [2.35, 0.9, 0.52], [1.85, 1.55, 0]])} fill={tone(KRAFT, -0.2)} />
        <polygon points={pts(I, [[1.85, 1.55, 0], [2.35, 0.9, 0.52], [1.85, 0.25, 0]])} fill={RED} opacity={0.9} />
        <g transform={leftM(I, 1.55, 0.1, 1.05)}>
          <text x={0.14} y={0.45} fontSize={0.26} fontWeight={800} fill={BLUE} fontFamily="Sora Variable, system-ui, sans-serif">
            ELAHI
          </text>
          <text x={0.14} y={0.72} fontSize={0.2} fontWeight={800} fill="#0a9a37" fontFamily="Sora Variable, system-ui, sans-serif">
            EXPRESS
          </text>
        </g>
      </g>
    </svg>
  );
}

/** Discounts: a parcel with a swinging offer tag and a few sparkles. */
function DiscountScene({ labels }: { labels: ArtLabels }) {
  const I: Iso = { s: 44, ox: 120, oy: 74 };
  const [kx, ky] = P(I, 1.3, 0.2, 1.0);
  return (
    <svg viewBox="0 0 320 200" aria-hidden className="h-full w-full">
      <g transform={groundM(I)}>
        <ellipse cx={1.1} cy={0.95} rx={1.5} ry={1.15} fill="#eef1f6" />
        <ellipse cx={1.2} cy={1.0} rx={1.05} ry={0.8} fill={NAVY} opacity={0.08} />
      </g>
      <Parcel I={I} x={0.35} y={0.35} w={1.5} d={1.25} h={1.0} />
      {/* bow on top */}
      <g transform={`translate(${P(I, 1.1, 0.95, 1.0)[0]} ${P(I, 1.1, 0.95, 1.0)[1]})`}>
        <ellipse cx={-9} cy={-6} rx={9} ry={6} fill={RED} transform="rotate(-20)" />
        <ellipse cx={9} cy={-6} rx={9} ry={6} fill={RED} transform="rotate(20)" />
        <circle cx={0} cy={-4} r={4} fill="#b9161b" />
      </g>
      {/* swinging tag */}
      <g transform={`translate(${kx} ${ky})`}>
        <g className="sa-swing">
          <path d={`M0 0 C 18 10 40 6 58 18`} fill="none" stroke={NAVY} strokeWidth={1.4} />
          <g transform="translate(58 18) rotate(18)">
            <path d="M0 0 L16 -16 L86 -16 Q92 -16 92 -10 L92 30 Q92 36 86 36 L16 36 Z" fill={GREEN} />
            <circle cx={12} cy={10} r={4} fill="#fff" />
            <text x={56} y={18} textAnchor="middle" fontSize={26} fontWeight={800} fill="#fff" fontFamily="Sora Variable, system-ui, sans-serif">
              %
            </text>
            <text x={56} y={31} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#eafff0" fontFamily={FONT}>
              {labels.offer}
            </text>
          </g>
        </g>
      </g>
      {/* floating coupons */}
      {[
        [262, 70, 0],
        [232, 40, 1.2],
        [56, 46, 0.6],
      ].map(([cx, cy, dl], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          <g className="sa-float" style={{ animationDelay: `${-dl}s` }}>
            <rect x={-13} y={-8} width={26} height={16} rx={3} fill={i === 1 ? BLUE : "#fff"} stroke={i === 1 ? "none" : "#dfe4ee"} />
            <text x={0} y={4.5} textAnchor="middle" fontSize={11} fontWeight={800} fill={i === 1 ? "#fff" : BLUE} fontFamily="Sora Variable, system-ui, sans-serif">
              %
            </text>
          </g>
        </g>
      ))}
      {[
        [210, 150, 0.2],
        [96, 30, 0.9],
      ].map(([sx, sy, dl], i) => (
        <g key={i} transform={`translate(${sx} ${sy})`}>
          <path d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8Z" fill="#ffc940" className="ia-twinkle" style={{ animationDelay: `${dl}s` }} />
        </g>
      ))}
    </svg>
  );
}

export function ServiceArt({ name, labels }: { name: string; labels: ArtLabels }) {
  const { ref, on } = usePauseOffscreen<HTMLDivElement>();
  return (
    <div ref={ref} data-paused={on ? undefined : ""} className="sa ia h-full w-full">
      {name === "local" && <LocalScene />}
      {name === "state" && <StateScene labels={labels} />}
      {name === "national" && <NationalScene />}
      {name === "international" && <InternationalScene on={on} />}
      {name === "packaging" && <PackScene />}
      {name === "fast" && <FastScene />}
      {name === "discounts" && <DiscountScene labels={labels} />}
    </div>
  );
}
