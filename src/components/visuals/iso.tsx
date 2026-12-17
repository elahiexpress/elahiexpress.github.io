/*
 * Small isometric drawing kit for the code-drawn scenes. World units:
 * x runs to the lower right, y to the lower left, z up. Everything is
 * plain SVG, so the scenes stay sharp at any size and cost little to run.
 */

export const C = 0.8660254;

export type Iso = { s: number; ox: number; oy: number };
export type V3 = [number, number, number];

export const P = (I: Iso, x: number, y: number, z = 0): [number, number] => [
  I.ox + (x - y) * C * I.s,
  I.oy + (x + y) * 0.5 * I.s - z * I.s,
];

const f = (n: number) => Math.round(n * 10) / 10;

export const pts = (I: Iso, list: V3[]) =>
  list
    .map((p) => P(I, p[0], p[1], p[2]))
    .map(([a, b]) => `${f(a)},${f(b)}`)
    .join(" ");

/** Screen offset for moving an object by a world delta (projection is linear). */
export const delta = (
  I: Iso,
  dx: number,
  dy: number,
  dz = 0,
): [number, number] => [(dx - dy) * C * I.s, (dx + dy) * 0.5 * I.s - dz * I.s];

/** Draw in world (x, y) units on the ground plane at height z. */
export const groundM = (I: Iso, z = 0) =>
  `matrix(${f(C * I.s)} ${f(0.5 * I.s)} ${f(-C * I.s)} ${f(0.5 * I.s)} ${f(I.ox)} ${f(I.oy - z * I.s)})`;

/** Draw on a front-left wall (plane y = Y): u runs along +x from x0, w runs down from zTop. */
export const leftM = (I: Iso, Y: number, x0: number, zTop: number) =>
  `matrix(${f(C * I.s)} ${f(0.5 * I.s)} 0 ${f(I.s)} ${f(I.ox + (x0 - Y) * C * I.s)} ${f(I.oy + (x0 + Y) * 0.5 * I.s - zTop * I.s)})`;

/** Draw on a front-right wall (plane x = X): u runs along -y from y0, w runs down from zTop. */
export const rightM = (I: Iso, X: number, y0: number, zTop: number) =>
  `matrix(${f(C * I.s)} ${f(-0.5 * I.s)} 0 ${f(I.s)} ${f(I.ox + (X - y0) * C * I.s)} ${f(I.oy + (X + y0) * 0.5 * I.s - zTop * I.s)})`;

/** Lighten (amt > 0) or darken (amt < 0) a hex colour. */
export function tone(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)),
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

type BoxProps = {
  I: Iso;
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  color: string;
  top?: string;
  left?: string;
  right?: string;
  edge?: string;
};

/** A shaded box: light from the upper left, so the right face is darkest. */
export function Box({
  I,
  x,
  y,
  z = 0,
  w,
  d,
  h,
  color,
  top,
  left,
  right,
  edge,
}: BoxProps) {
  const t = top ?? tone(color, 0.18);
  const l = left ?? color;
  const r = right ?? tone(color, -0.14);
  const sw = edge ? 0.6 : 0;
  return (
    <g strokeLinejoin="round" stroke={edge} strokeWidth={sw}>
      <polygon
        fill={r}
        points={pts(I, [
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x + w, y, z + h],
        ])}
      />
      <polygon
        fill={l}
        points={pts(I, [
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
      />
      <polygon
        fill={t}
        points={pts(I, [
          [x, y, z + h],
          [x + w, y, z + h],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
      />
    </g>
  );
}

/** A house with a pitched roof whose ridge runs along x. */
export function House({
  I,
  x,
  y,
  w,
  d,
  h,
  roof,
  wall = "#ffffff",
  door = "#101828",
  win = "#dfe6ff",
  glowRef,
}: {
  I: Iso;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  roof: string;
  wall?: string;
  door?: string;
  win?: string;
  glowRef?: React.Ref<SVGGElement>;
}) {
  const rh = d * 0.42; // roof rise
  const o = 0.12; // eave overhang
  const ym = y + d / 2;
  const wins = (
    <>
      <rect x={0.3} y={0.32} width={0.42} height={0.42} rx={0.04} fill={win} />
      <rect
        x={w - 0.72}
        y={0.32}
        width={0.42}
        height={0.42}
        rx={0.04}
        fill={win}
      />
    </>
  );
  return (
    <g>
      <Box
        I={I}
        x={x}
        y={y}
        w={w}
        d={d}
        h={h}
        color={tone(wall, -0.04)}
        top={wall}
        right={tone(wall, -0.12)}
      />
      {/* back roof slope */}
      <polygon
        fill={tone(roof, 0.12)}
        points={pts(I, [
          [x - o, y - o, h - 0.06],
          [x + w + o, y - o, h - 0.06],
          [x + w + o, ym, h + rh],
          [x - o, ym, h + rh],
        ])}
      />
      {/* gable on the right wall */}
      <polygon
        fill={tone(wall, -0.12)}
        points={pts(I, [
          [x + w, y, h],
          [x + w, y + d, h],
          [x + w, ym, h + rh],
        ])}
      />
      {/* front roof slope */}
      <polygon
        fill={roof}
        points={pts(I, [
          [x - o, y + d + o, h - 0.06],
          [x + w + o, y + d + o, h - 0.06],
          [x + w + o, ym, h + rh],
          [x - o, ym, h + rh],
        ])}
      />
      <polygon
        fill={tone(roof, -0.25)}
        points={pts(I, [
          [x + w + o, y + d + o, h - 0.06],
          [x + w + o, ym, h + rh],
          [x + w + o, ym, h + rh - 0.08],
          [x + w + o, y + d + o, h - 0.14],
        ])}
      />
      {/* door and windows on the front wall */}
      <g transform={leftM(I, y + d, x, h)}>
        <rect
          x={w / 2 - 0.22}
          y={h - 0.82}
          width={0.44}
          height={0.82}
          rx={0.05}
          fill={door}
        />
        <circle
          cx={w / 2 + 0.12}
          cy={h - 0.42}
          r={0.03}
          fill="#ffffff"
          opacity={0.7}
        />
        {wins}
        {glowRef && (
          <g ref={glowRef} opacity={0}>
            <rect
              x={0.3}
              y={0.32}
              width={0.42}
              height={0.42}
              rx={0.04}
              fill="#ffd45e"
            />
            <rect
              x={w - 0.72}
              y={0.32}
              width={0.42}
              height={0.42}
              rx={0.04}
              fill="#ffd45e"
            />
          </g>
        )}
      </g>
      <g transform={rightM(I, x + w, y + d, h)}>
        <rect
          x={d / 2 - 0.2}
          y={0.34}
          width={0.4}
          height={0.4}
          rx={0.04}
          fill={tone(win, -0.08)}
        />
      </g>
    </g>
  );
}

/** Flat heart centred on (0, 0) with the given width. */
export const heartPath = (w: number) => {
  const s = w / 24;
  const p = (x: number, y: number) =>
    `${f((x - 12) * s * 10) / 10} ${f((y - 12) * s * 10) / 10}`;
  return `M${p(12, 21)} C${p(12, 21)} ${p(2, 14.5)} ${p(2, 8.5)} C${p(2, 5.4)} ${p(4.4, 3)} ${p(7.4, 3)} C${p(9.4, 3)} ${p(11, 4.1)} ${p(12, 5.7)} C${p(13, 4.1)} ${p(14.6, 3)} ${p(16.6, 3)} C${p(19.6, 3)} ${p(22, 5.4)} ${p(22, 8.5)} C${p(22, 14.5)} ${p(12, 21)} ${p(12, 21)}Z`;
};
