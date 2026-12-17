/*
 * Small isometric illustrations with gentle looping motion, used beside the
 * steps, the tracking form and the contact details. Pure SVG + CSS.
 */
import {
  Box,
  C,
  House,
  groundM,
  heartPath,
  leftM,
  pts,
  rightM,
  tone,
  type Iso,
} from "./iso";

const KRAFT = "#c99a62";

function Ground({
  I,
  x,
  y,
  w,
  d,
  color = "#f1f4f9",
}: {
  I: Iso;
  x: number;
  y: number;
  w: number;
  d: number;
  color?: string;
}) {
  return (
    <g transform={groundM(I)}>
      <rect x={x} y={y} width={w} height={d} rx={0.35} fill={color} />
    </g>
  );
}

function Shadow({
  I,
  x,
  y,
  rx,
  ry,
}: {
  I: Iso;
  x: number;
  y: number;
  rx: number;
  ry: number;
}) {
  return (
    <g transform={groundM(I)}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#101828" opacity={0.09} />
    </g>
  );
}

/** A taped parcel with a label on its right face. */
export function Parcel({
  I,
  x,
  y,
  z = 0,
  w = 1,
  d = 1,
  h = 0.8,
  label = true,
}: {
  I: Iso;
  x: number;
  y: number;
  z?: number;
  w?: number;
  d?: number;
  h?: number;
  label?: boolean;
}) {
  const t = 0.11;
  return (
    <g>
      <Box I={I} x={x} y={y} z={z} w={w} d={d} h={h} color={KRAFT} />
      <polygon
        fill="#00c83e"
        points={pts(I, [
          [x + w / 2 - t, y, z + h],
          [x + w / 2 + t, y, z + h],
          [x + w / 2 + t, y + d, z + h],
          [x + w / 2 - t, y + d, z + h],
        ])}
      />
      <g transform={leftM(I, y + d, x, z + h)}>
        <rect
          x={w / 2 - t}
          y={0}
          width={t * 2}
          height={h * 0.32}
          fill="#00b838"
        />
      </g>
      {label && (
        <g transform={rightM(I, x + w, y + d, z + h)}>
          <rect
            x={d * 0.18}
            y={h * 0.22}
            width={d * 0.62}
            height={h * 0.46}
            rx={0.04}
            fill="#ffffff"
          />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect
              key={i}
              x={d * 0.24 + i * d * 0.07}
              y={h * 0.3}
              width={i % 3 ? d * 0.025 : d * 0.045}
              height={h * 0.2}
              fill="#101828"
              opacity={0.75}
            />
          ))}
          <rect
            x={d * 0.24}
            y={h * 0.55}
            width={d * 0.4}
            height={h * 0.05}
            fill="#1729b8"
          />
        </g>
      )}
    </g>
  );
}

const Pin = ({
  cx,
  cy,
  color,
  heart = false,
  size = 1,
}: {
  cx: number;
  cy: number;
  color: string;
  heart?: boolean;
  size?: number;
}) => (
  <g className="ia-bob">
    <g transform={`translate(${cx} ${cy}) scale(${size})`}>
      <path
        d="M0 0 C-12 -15 -13 -20 -13 -27 A13 13 0 1 1 13 -27 C13 -20 12 -15 0 0Z"
        fill={color}
      />
      {heart ? (
        <path d={heartPath(13)} transform="translate(0 -27)" fill="#fff" />
      ) : (
        <circle cx={0} cy={-27} r={5} fill="#fff" />
      )}
    </g>
  </g>
);

/** Step 1: a phone with a WhatsApp-style chat, ringing. */
function StepCall() {
  const I: Iso = { s: 34, ox: 108, oy: 52 };
  const [px, py] = [
    I.ox + (0.6 - 1.3) * C * I.s,
    I.oy + (0.6 + 1.3) * 0.5 * I.s - 2.2 * I.s,
  ];
  return (
    <>
      <Ground I={I} x={-0.6} y={-0.2} w={2.6} d={2.6} />
      <Shadow I={I} x={0.45} y={1.0} rx={0.9} ry={0.85} />
      <g className="ia-bob-slow">
        <Box
          I={I}
          x={0.2}
          y={0.1}
          z={0.05}
          w={0.16}
          d={1.25}
          h={2.25}
          color="#101828"
          top="#2a3350"
          right="#0b1220"
          left="#1b2236"
        />
        <g transform={rightM(I, 0.36, 1.35, 2.3)}>
          <rect
            x={0.07}
            y={0.1}
            width={1.11}
            height={2.05}
            rx={0.1}
            fill="#f4f7fb"
          />
          <rect
            x={0.07}
            y={0.1}
            width={1.11}
            height={0.34}
            rx={0.1}
            fill="#0fa94a"
          />
          <rect
            x={0.17}
            y={0.58}
            width={0.66}
            height={0.26}
            rx={0.08}
            fill="#ffffff"
            stroke="#dfe5ee"
            strokeWidth={0.02}
          />
          <rect
            x={0.42}
            y={0.96}
            width={0.66}
            height={0.26}
            rx={0.08}
            fill="#c9f2d6"
          />
          <rect
            x={0.17}
            y={1.34}
            width={0.5}
            height={0.26}
            rx={0.08}
            fill="#ffffff"
            stroke="#dfe5ee"
            strokeWidth={0.02}
          />
          <g className="ia-blink">
            <circle cx={0.3} cy={1.82} r={0.05} fill="#0fa94a" />
            <circle cx={0.45} cy={1.82} r={0.05} fill="#0fa94a" />
            <circle cx={0.6} cy={1.82} r={0.05} fill="#0fa94a" />
          </g>
        </g>
      </g>
      <g transform={`translate(${px + 40} ${py + 6})`}>
        <circle
          r={10}
          fill="none"
          stroke="#00c83e"
          strokeWidth={2.4}
          className="ia-ring"
        />
        <circle
          r={10}
          fill="none"
          stroke="#00c83e"
          strokeWidth={2.4}
          className="ia-ring ia-ring2"
        />
        <circle r={9} fill="#00c83e" />
        <path
          d="M-3.5 -4.5 l2 -1 l1.6 3 -1.3 1 a6 6 0 0 0 3 3 l1 -1.3 3 1.6 -1 2 c-5 0 -8.3 -3.3 -8.3 -8.3z"
          fill="#fff"
        />
      </g>
    </>
  );
}

/** Step 2: a parcel being taped, with bubble wrap beside it. */
function StepPack() {
  const I: Iso = { s: 34, ox: 104, oy: 62 };
  return (
    <>
      <Ground I={I} x={-0.5} y={-0.3} w={3} d={2.6} />
      <Shadow I={I} x={0.95} y={1.0} rx={1.1} ry={1.0} />
      <g className="ia-bob-slow">
        <Parcel I={I} x={0.3} y={0.3} w={1.3} d={1.3} h={1.05} />
      </g>
      {/* tape roll */}
      <g className="ia-bob">
        <g
          transform={`translate(${I.ox + (2.1 - 0.6) * C * I.s} ${I.oy + (2.1 + 0.6) * 0.5 * I.s - 1.9 * I.s})`}
        >
          <ellipse rx={13} ry={11} fill="#00c83e" />
          <ellipse rx={6} ry={5} fill="#ffffff" />
          <path d="M-2 10 L-24 26" stroke="#00c83e" strokeWidth={6} />
        </g>
      </g>
      {/* bubble wrap */}
      <g transform={groundM(I)}>
        <rect
          x={-0.35}
          y={1.75}
          width={1.2}
          height={0.7}
          rx={0.08}
          fill="#e3ecff"
        />
        {[0, 1, 2, 3].map((i) =>
          [0, 1].map((j) => (
            <circle
              key={`${i}${j}`}
              cx={-0.2 + i * 0.3}
              cy={1.92 + j * 0.34}
              r={0.1}
              fill="#ffffff"
              opacity={0.9}
            />
          )),
        )}
      </g>
      <g className="ia-twinkle">
        <path
          d="M168 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"
          fill="#1729b8"
          opacity={0.5}
        />
      </g>
    </>
  );
}

/** Step 3: the van on the road. */
function StepTravel() {
  const I: Iso = { s: 30, ox: 92, oy: 56 };
  const x = 0.2;
  const y = 0.9;
  const d = 0.9;
  const L = 1.9;
  const cab = 0.72;
  return (
    <>
      <g transform={groundM(I)}>
        <rect
          x={-1.2}
          y={0.55}
          width={5}
          height={1.6}
          rx={0.3}
          fill="#eceff5"
        />
        <line
          x1={-1}
          y1={1.35}
          x2={3.6}
          y2={1.35}
          stroke="#ffffff"
          strokeWidth={0.08}
          strokeDasharray="0.4 0.3"
          className="ia-road"
        />
      </g>
      <Shadow I={I} x={x + 1.3} y={y + 0.45} rx={1.6} ry={0.6} />
      <g className="ia-rumble">
        <Box
          I={I}
          x={x}
          y={y}
          z={0.16}
          w={L}
          d={d}
          h={1.12}
          color="#ffffff"
          left="#f7f8fb"
          right="#e4e8f0"
        />
        <Box
          I={I}
          x={x + L}
          y={y + 0.04}
          z={0.16}
          w={cab}
          d={d - 0.08}
          h={0.78}
          color="#ffffff"
          left="#f7f8fb"
          right="#e4e8f0"
        />
        <g transform={rightM(I, x + L + cab, y + d - 0.04, 0.94)}>
          <rect
            x={0.08}
            y={0.06}
            width={d - 0.24}
            height={0.32}
            rx={0.04}
            fill="#1d2d6b"
          />
          <rect x={0.06} y={0.5} width={0.12} height={0.06} fill="#ffd45e" />
          <rect
            x={d - 0.32}
            y={0.5}
            width={0.12}
            height={0.06}
            fill="#ffd45e"
          />
        </g>
        <g transform={leftM(I, y + d - 0.04, x + L, 0.94)}>
          <rect
            x={0.1}
            y={0.08}
            width={0.46}
            height={0.28}
            rx={0.04}
            fill="#1d2d6b"
          />
        </g>
        <g transform={leftM(I, y + d, x, 1.28)}>
          <rect x={0} y={0.74} width={L} height={0.16} fill="#00c83e" />
          <text
            x={0.14}
            y={0.5}
            fontSize={0.3}
            fontWeight={800}
            fill="#1729b8"
            fontFamily="Sora Variable, system-ui, sans-serif"
          >
            ELAHI
          </text>
          <path
            d={heartPath(0.28)}
            transform={`translate(${L - 0.3} 0.4)`}
            fill="#e5252a"
          />
        </g>
        <g transform={leftM(I, y + d, x, 0.16)}>
          {[0.42, L + 0.36].map((u) => (
            <g key={u}>
              <circle cx={u} cy={0} r={0.2} fill="#101828" />
              <circle cx={u} cy={0} r={0.08} fill="#c4cad6" />
            </g>
          ))}
        </g>
      </g>
      <g
        className="ia-speed"
        stroke="#1729b8"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.4}
      >
        <line x1={26} y1={70} x2={6} y2={60} />
        <line x1={30} y1={88} x2={2} y2={74} />
      </g>
    </>
  );
}

/** Step 4: the parcel at a door, with a heart above the house. */
function StepHome() {
  const I: Iso = { s: 30, ox: 92, oy: 50 };
  const [hx, hy] = [
    I.ox + (1.3 - 1.0) * C * I.s,
    I.oy + (1.3 + 1.0) * 0.5 * I.s - 2.6 * I.s,
  ];
  return (
    <>
      <Ground I={I} x={-0.4} y={-0.3} w={3.6} d={3} color="#e4f7ea" />
      <House
        I={I}
        x={0.2}
        y={0.1}
        w={2.2}
        d={1.6}
        h={1.25}
        roof="#0fa94a"
        glowRef={undefined}
        win="#ffe08a"
      />
      <Shadow I={I} x={2.6} y={2.25} rx={0.55} ry={0.45} />
      <Parcel I={I} x={2.3} y={1.95} w={0.62} d={0.62} h={0.5} label={false} />
      <g className="ia-heart">
        <g transform={`translate(${hx} ${hy})`}>
          <circle r={20} fill="#e5252a" opacity={0.1} />
          <path d={heartPath(26)} fill="#e5252a" />
        </g>
      </g>
    </>
  );
}

const STEPS = [StepCall, StepPack, StepTravel, StepHome];

export function StepArt({ i }: { i: number }) {
  const Art = STEPS[i] ?? StepCall;
  return (
    <svg
      viewBox="0 -26 220 196"
      aria-hidden
      className="ia h-full w-auto max-w-full"
    >
      <Art />
    </svg>
  );
}

/** Tracking: a labelled parcel under a magnifier, with a route to a pin. */
export function TrackArt() {
  const I: Iso = { s: 46, ox: 190, oy: 70 };
  const [lx, ly] = [
    I.ox + (2.0 - 1.4) * C * I.s,
    I.oy + (2.0 + 1.4) * 0.5 * I.s - 0.5 * I.s,
  ];
  const [pinX, pinY] = [
    I.ox + (4.6 - 1.2) * C * I.s,
    I.oy + (4.6 + 1.2) * 0.5 * I.s,
  ];
  return (
    <svg viewBox="0 0 440 300" aria-hidden className="ia h-auto w-full">
      <Ground I={I} x={-0.4} y={-0.3} w={6} d={3.2} />
      <g transform={groundM(I)}>
        <path
          d="M2.2 1.4 C3.2 2.6 3.8 0.4 4.6 1.2"
          fill="none"
          stroke="#00c83e"
          strokeWidth={0.07}
          strokeLinecap="round"
          strokeDasharray="0.18 0.16"
          className="ia-route"
        />
        <circle
          cx={4.6}
          cy={1.2}
          r={0.28}
          fill="#00c83e"
          opacity={0.16}
          className="ia-ping"
        />
      </g>
      <Shadow I={I} x={1.1} y={1.2} rx={1.15} ry={1.05} />
      <Parcel I={I} x={0.4} y={0.4} w={1.4} d={1.4} h={1.1} />
      <Pin cx={pinX} cy={pinY} color="#e5252a" heart />
      {/* magnifier over the label */}
      <g className="ia-scan">
        <g transform={`translate(${lx + 6} ${ly - 4})`}>
          <circle
            r={30}
            fill="#ffffff"
            fillOpacity={0.35}
            stroke="#101828"
            strokeWidth={6}
          />
          <path
            d="M21 21 L44 44"
            stroke="#101828"
            strokeWidth={9}
            strokeLinecap="round"
          />
          <path
            d="M-14 -12 a18 18 0 0 1 14 -8"
            stroke="#ffffff"
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}

/** Contact: the Elahi Express shop front, with parcels outside. */
export function ShopArt() {
  const I: Iso = { s: 44, ox: 168, oy: 64 };
  const x = 0.2;
  const y = 0.2;
  const w = 3.2;
  const d = 1.8;
  const h = 2.2;
  const stripes = 8;
  const aw = (k: number) => {
    const u0 = (k / stripes) * w;
    const u1 = ((k + 1) / stripes) * w;
    return pts(I, [
      [x + u0, y + d, 1.55],
      [x + u1, y + d, 1.55],
      [x + u1, y + d + 0.5, 1.22],
      [x + u0, y + d + 0.5, 1.22],
    ]);
  };
  const [pinX, pinY] = [
    I.ox + (x + w / 2 - (y + d / 2)) * C * I.s,
    I.oy + (x + w / 2 + y + d / 2) * 0.5 * I.s - (h + 0.95) * I.s,
  ];
  return (
    <svg viewBox="0 0 430 330" aria-hidden className="ia h-auto w-full">
      <Ground I={I} x={-0.3} y={-0.3} w={4.6} d={3.6} color="#ffffff" />
      <g transform={groundM(I)}>
        <rect
          x={0}
          y={2.05}
          width={3.8}
          height={0.9}
          rx={0.12}
          fill="#eceff5"
        />
      </g>
      <Box
        I={I}
        x={x}
        y={y}
        w={w}
        d={d}
        h={h}
        color="#ffffff"
        top="#f4f6fa"
        left="#f9fafc"
        right="#e3e8f0"
      />
      {/* parapet */}
      <Box
        I={I}
        x={x - 0.05}
        y={y + d - 0.12}
        z={h}
        w={w + 0.1}
        d={0.17}
        h={0.14}
        color="#1729b8"
      />
      {/* sign, window and door */}
      <g transform={leftM(I, y + d, x, h)}>
        <rect
          x={0.22}
          y={0.12}
          width={w - 0.44}
          height={0.42}
          rx={0.06}
          fill="#1729b8"
        />
        <text
          x={0.4}
          y={0.43}
          fontSize={0.27}
          fontWeight={800}
          fill="#ffffff"
          fontFamily="Sora Variable, system-ui, sans-serif"
          letterSpacing={0.01}
        >
          ELAHI EXPRESS
        </text>
        <path
          d={heartPath(0.24)}
          transform={`translate(${w - 0.42} 0.33)`}
          fill="#e5252a"
        />
        <rect
          x={0.22}
          y={1.0}
          width={1.45}
          height={0.88}
          rx={0.04}
          fill="#dfe8ff"
        />
        <rect x={0.4} y={1.48} width={0.38} height={0.4} fill={KRAFT} />
        <rect
          x={0.84}
          y={1.58}
          width={0.3}
          height={0.3}
          fill={tone(KRAFT, -0.1)}
        />
        <rect
          x={0.55}
          y={1.2}
          width={0.28}
          height={0.28}
          fill={tone(KRAFT, 0.08)}
        />
        <rect
          x={1.95}
          y={0.95}
          width={0.8}
          height={1.25}
          rx={0.04}
          fill="#101828"
        />
        <rect
          x={2.03}
          y={1.03}
          width={0.64}
          height={0.72}
          rx={0.03}
          fill="#2b3a6e"
        />
        <circle cx={2.62} cy={1.62} r={0.03} fill="#ffffff" />
      </g>
      <g transform={rightM(I, x + w, y + d, h)}>
        <rect
          x={0.4}
          y={0.9}
          width={1.0}
          height={0.6}
          rx={0.04}
          fill={tone("#dfe8ff", -0.08)}
        />
      </g>
      {/* striped awning */}
      {Array.from({ length: stripes }, (_, k) => (
        <polygon key={k} points={aw(k)} fill={k % 2 ? "#ffffff" : "#00c83e"} />
      ))}
      <polygon
        points={pts(I, [
          [x + w, y + d, 1.55],
          [x + w, y + d + 0.5, 1.22],
          [x + w, y + d + 0.5, 1.12],
          [x + w, y + d, 1.45],
        ])}
        fill="#0b8f35"
      />
      {/* parcels waiting outside */}
      <Parcel I={I} x={3.55} y={2.0} w={0.62} d={0.62} h={0.48} label={false} />
      <Parcel
        I={I}
        x={3.62}
        y={2.08}
        z={0.48}
        w={0.46}
        d={0.46}
        h={0.36}
        label={false}
      />
      <Parcel I={I} x={3.0} y={2.35} w={0.5} d={0.5} h={0.4} label={false} />
      <Pin cx={pinX} cy={pinY} color="#00c83e" size={1.25} />
    </svg>
  );
}
