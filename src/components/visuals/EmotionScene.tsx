"use client";

import { useEffect, useRef, useState } from "react";
import { getGsap } from "@/lib/gsap";
import {
  Box,
  C,
  House,
  delta,
  groundM,
  heartPath,
  leftM,
  pts,
  rightM,
  tone,
  type Iso,
} from "./iso";
import type React from "react";

/*
 * "Every parcel carries someone's emotions" as a looping isometric story:
 * a heart, a letter and a gift go into a box, the box is sealed, an Elahi
 * Express van carries it across, and at the other door it opens and the
 * heart rises out. Drawn in SVG and driven by one GSAP timeline.
 */

const S = 56;
const I: Iso = { s: S, ox: 30 + 4.4 * C * S, oy: 150 };
const VB = { w: 30 * 2 + 17.4 * C * S, h: 690 };

const KRAFT = "#c99a62";
const BW = 0.8; // box size
const BH = 0.62;
const SEND = { x: 3.3, y: 1.95 };
const RECV = { x: 10.4, y: 1.95 };
const VAN_Y = 2.98;
const VAN_PARK_A = 2.6;
const VAN_PARK_B = 9.5;
const ROAD_Y = 3.45;

type Flap = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  nx: number;
  ny: number;
};
// Hinges along the top rim (local box coords). n = outward direction.
const FLAPS: Record<"back" | "side" | "front" | "right", Flap> = {
  back: { ax: 0, ay: 0, bx: BW, by: 0, nx: 0, ny: -1 },
  side: { ax: 0, ay: 0, bx: 0, by: BW, nx: -1, ny: 0 },
  front: { ax: 0, ay: BW, bx: BW, by: BW, nx: 0, ny: 1 },
  right: { ax: BW, ay: 0, bx: BW, by: BW, nx: 1, ny: 0 },
};

function flapPts(f: Flap, deg: number, ox: number, oy: number) {
  const a = (deg * Math.PI) / 180;
  const L = BW / 2;
  const dx = -f.nx * Math.cos(a) * L;
  const dy = -f.ny * Math.cos(a) * L;
  const dz = Math.sin(a) * L;
  return pts(I, [
    [ox + f.ax, oy + f.ay, BH],
    [ox + f.bx, oy + f.by, BH],
    [ox + f.bx + dx, oy + f.by + dy, BH + dz],
    [ox + f.ax + dx, oy + f.ay + dy, BH + dz],
  ]);
}

const flapFill = (deg: number, front: boolean) =>
  deg < 90 ? tone(KRAFT, 0.16) : front ? tone(KRAFT, 0.06) : tone(KRAFT, -0.22);

const OPEN = 128;

type State = {
  van: number;
  bx: number;
  by: number;
  bOp: number;
  minor: number;
  major: number;
  tape: number;
  label: number;
  i1: number;
  i2: number;
  i3: number;
  items: number;
  route: number;
  heart: number;
  glow: number;
  fade: number;
};

const START: State = {
  van: -4.6,
  bx: SEND.x,
  by: SEND.y,
  bOp: 1,
  minor: OPEN,
  major: OPEN,
  tape: 0,
  label: 0,
  i1: 0,
  i2: 0,
  i3: 0,
  items: 1,
  route: 0,
  heart: 0,
  glow: 0,
  fade: 1,
};

const END: State = {
  ...START,
  van: 16,
  bx: RECV.x,
  by: RECV.y,
  minor: OPEN,
  major: OPEN,
  tape: 0,
  label: 1,
  items: 0,
  route: 1,
  heart: 1,
  glow: 1,
};

export function EmotionScene({
  label,
  steps,
}: {
  label: string;
  steps: string[];
}) {
  const root = useRef<SVGSVGElement>(null);
  const van = useRef<SVGGElement>(null);
  const box = useRef<SVGGElement>(null);
  const fBack = useRef<SVGPolygonElement>(null);
  const fSide = useRef<SVGPolygonElement>(null);
  const fFront = useRef<SVGPolygonElement>(null);
  const fRight = useRef<SVGPolygonElement>(null);
  const tape = useRef<SVGGElement>(null);
  const lbl = useRef<SVGGElement>(null);
  const it1 = useRef<SVGGElement>(null);
  const it2 = useRef<SVGGElement>(null);
  const it3 = useRef<SVGGElement>(null);
  const route = useRef<SVGLineElement>(null);
  const heart = useRef<SVGGElement>(null);
  const sparks = useRef<SVGGElement>(null);
  const glow = useRef<SVGGElement>(null);
  const layer = useRef<SVGGElement>(null);
  const speed = useRef<SVGGElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const st: State = { ...START };
    const routeLen = 10.8 - 3.9; // world units (the line is drawn in ground space)
    let lastVan = st.van;
    const render = () => {
      const [vx, vy] = delta(I, st.van, 0);
      const moving = Math.abs(st.van - lastVan) > 0.004;
      lastVan = st.van;
      speed.current?.setAttribute("opacity", moving ? "0.35" : "0");
      van.current?.setAttribute(
        "transform",
        `translate(${vx.toFixed(1)} ${vy.toFixed(1)})`,
      );
      const [bx, by] = delta(I, st.bx - SEND.x, st.by - SEND.y);
      box.current?.setAttribute(
        "transform",
        `translate(${bx.toFixed(1)} ${by.toFixed(1)})`,
      );
      box.current?.setAttribute("opacity", st.bOp.toFixed(2));
      const set = (
        el: SVGPolygonElement | null,
        f: Flap,
        d: number,
        front: boolean,
      ) => {
        if (!el) return;
        el.setAttribute("points", flapPts(f, d, SEND.x, SEND.y));
        el.setAttribute("fill", flapFill(d, front));
      };
      set(fSide.current, FLAPS.side, st.minor, false);
      set(fRight.current, FLAPS.right, st.minor, true);
      set(fBack.current, FLAPS.back, st.major, false);
      set(fFront.current, FLAPS.front, st.major, true);
      tape.current?.setAttribute("opacity", st.tape.toFixed(2));
      lbl.current?.setAttribute("opacity", st.label.toFixed(2));
      [it1, it2, it3].forEach((r, i) => {
        const k = [st.i1, st.i2, st.i3][i];
        r.current?.setAttribute(
          "transform",
          `translate(0 ${(-(1 - k) * 150).toFixed(1)})`,
        );
        r.current?.setAttribute(
          "opacity",
          (Math.min(1, k * 3) * st.items).toFixed(2),
        );
      });
      if (route.current)
        route.current.style.strokeDashoffset = (
          routeLen *
          (1 - st.route)
        ).toFixed(1);
      if (heart.current) {
        const k = st.heart;
        heart.current.setAttribute(
          "transform",
          `translate(0 ${(-k * 1.9 * S).toFixed(1)}) scale(${(0.35 + k * 0.85).toFixed(3)})`,
        );
        heart.current.setAttribute("opacity", Math.min(1, k * 4).toFixed(2));
      }
      sparks.current?.setAttribute(
        "opacity",
        st.heart > 0.6 ? ((st.heart - 0.6) / 0.4).toFixed(2) : "0",
      );
      glow.current?.setAttribute("opacity", st.glow.toFixed(2));
      layer.current?.setAttribute("opacity", st.fade.toFixed(2));
    };

    const { gsap } = getGsap();
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      Object.assign(st, END);
      render();
      setStep(2);
      return;
    }

    render();
    const tl = gsap.timeline({
      repeat: -1,
      onUpdate: render,
      defaults: { ease: "power2.inOut" },
    });
    tl.call(() => setStep(0), [], 0)
      .to(st, { i1: 1, duration: 0.55, ease: "bounce.out" }, 0.4)
      .to(st, { i2: 1, duration: 0.55, ease: "bounce.out" }, 0.85)
      .to(st, { i3: 1, duration: 0.55, ease: "bounce.out" }, 1.3)
      .to(st, { minor: 0, duration: 0.5 }, 2.1)
      .to(st, { major: 0, duration: 0.5 }, 2.45)
      .set(st, { items: 0 }, 2.95)
      .to(st, { tape: 1, duration: 0.45, ease: "power1.out" }, 3.0)
      .to(st, { label: 1, duration: 0.3 }, 3.35)
      .call(() => setStep(1), [], 3.7)
      .to(st, { van: VAN_PARK_A, duration: 1.4, ease: "power3.out" }, 3.6)
      .to(st, { by: VAN_Y + 0.05, duration: 0.6, ease: "power1.in" }, 5.1)
      .set(st, { bOp: 0 }, 5.7)
      .to(st, { van: VAN_PARK_B, duration: 2.4 }, 5.8)
      .to(st, { route: 1, duration: 2.4 }, 5.8)
      .set(st, { bx: RECV.x, bOp: 1 }, 8.2)
      .to(st, { by: RECV.y, duration: 0.6, ease: "power2.out" }, 8.3)
      .call(() => setStep(2), [], 8.6)
      .to(st, { van: 16, duration: 1.6, ease: "power2.in" }, 8.9)
      .set(st, { tape: 0, label: 1 }, 10.15)
      .to(st, { major: OPEN, duration: 0.5 }, 10.2)
      .to(st, { minor: OPEN, duration: 0.5 }, 10.4)
      .to(st, { heart: 1, duration: 1.4, ease: "power2.out" }, 10.7)
      .to(st, { glow: 1, duration: 0.8 }, 11.0)
      .to(st, { fade: 0, duration: 0.5, ease: "power1.in" }, 13.8)
      .add(() => {
        Object.assign(st, START, { fade: 0 });
      }, 14.3)
      .to(st, { fade: 1, duration: 0.4 }, 14.35);

    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? tl.play() : tl.pause()),
      { rootMargin: "80px" },
    );
    if (root.current) io.observe(root.current);
    return () => {
      io.disconnect();
      tl.kill();
    };
  }, []);

  // ---- static drawing -------------------------------------------------
  const [hx, hy] = (() => {
    const [x, y] = [RECV.x + BW / 2, RECV.y + BW / 2];
    return [I.ox + (x - y) * C * S, I.oy + (x + y) * 0.5 * S - BH * S];
  })();
  const vanMask = (() => {
    const p0x = I.ox + (0.2 - 3.4) * C * S;
    const p0y = I.oy + (0.2 + 3.4) * 0.5 * S - 0.6 * S;
    const L = 12.6 * C * S;
    return { x1: p0x, y1: p0y, x2: p0x + 0.5 * L, y2: p0y + C * L };
  })();

  const tree = (x: number, y: number, r = 0.42, k = 0) => {
    const [cx, cy] = [I.ox + (x - y) * C * S, I.oy + (x + y) * 0.5 * S];
    return (
      <g key={`${x}-${y}`}>
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * S * 0.9}
          ry={r * S * 0.45}
          fill="#101828"
          opacity={0.07}
        />
        <rect
          x={cx - 3}
          y={cy - r * S * 1.2}
          width={6}
          height={r * S * 1.2}
          rx={2}
          fill="#8a6a46"
        />
        <circle
          cx={cx}
          cy={cy - r * S * 1.75}
          r={r * S}
          fill={k ? "#0fa94a" : "#19b95a"}
        />
        <circle
          cx={cx - r * S * 0.3}
          cy={cy - r * S * 2.05}
          r={r * S * 0.45}
          fill="#ffffff"
          opacity={0.18}
        />
      </g>
    );
  };

  const cloud = (x: number, y: number, k: number, cls: string) => (
    <g className={cls}>
      <g
        transform={`translate(${x} ${y}) scale(${k})`}
        fill="#ffffff"
        stroke="#e3e8f1"
        strokeWidth={1.2}
      >
        <path d="M0 30 Q0 14 18 14 Q22 0 40 2 Q56 -6 66 10 Q86 8 88 26 Q90 34 82 34 L6 34 Q0 34 0 30Z" />
      </g>
    </g>
  );

  const pin = (
    x: number,
    y: number,
    z: number,
    color: string,
    withHeart = false,
  ) => {
    const [px, py] = [I.ox + (x - y) * C * S, I.oy + (x + y) * 0.5 * S - z * S];
    return (
      <g className="es-bob">
        <g transform={`translate(${px} ${py})`}>
          <path
            d="M0 0 C-14 -18 -16 -24 -16 -32 A16 16 0 1 1 16 -32 C16 -24 14 -18 0 0Z"
            fill={color}
          />
          {withHeart ? (
            <path
              d={heartPath(16)}
              transform="translate(0 -32)"
              fill="#ffffff"
            />
          ) : (
            <circle cx={0} cy={-32} r={6} fill="#ffffff" />
          )}
        </g>
      </g>
    );
  };

  const bx0 = SEND.x;
  const by0 = SEND.y;
  const boxCenter = (z: number) => {
    const x = bx0 + BW / 2;
    const y = by0 + BW / 2;
    return [I.ox + (x - y) * C * S, I.oy + (x + y) * 0.5 * S - z * S] as const;
  };
  const [c1x, c1y] = boxCenter(0.42);

  return (
    <div className="relative">
      <svg
        ref={root}
        viewBox={`0 0 ${VB.w.toFixed(0)} ${VB.h}`}
        role="img"
        aria-label={label}
        className="es h-auto w-full"
      >
        <defs>
          <linearGradient
            id="es-vanfade"
            gradientUnits="userSpaceOnUse"
            {...vanMask}
          >
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop
              offset={(1.2 / 12.6).toFixed(3)}
              stopColor="#fff"
              stopOpacity="1"
            />
            <stop
              offset={(11.6 / 12.6).toFixed(3)}
              stopColor="#fff"
              stopOpacity="1"
            />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask
            id="es-vanmask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VB.w}
            height={VB.h}
          >
            <rect
              x="0"
              y="0"
              width={VB.w}
              height={VB.h}
              fill="url(#es-vanfade)"
            />
          </mask>
          <radialGradient id="es-glow">
            <stop offset="0" stopColor="#e5252a" stopOpacity="0.32" />
            <stop offset="1" stopColor="#e5252a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* sky */}
        {cloud(VB.w - 330, 60, 1.25, "es-drift")}
        {cloud(VB.w - 170, 170, 0.85, "es-drift2")}
        {cloud(250, 30, 0.8, "es-drift2")}

        {/* ground */}
        <Box
          I={I}
          x={0}
          y={0}
          z={-0.35}
          w={13}
          d={4.4}
          h={0.35}
          color="#e6eaf1"
          top="#f4f6fa"
          right="#d5dbe6"
        />
        <g transform={groundM(I)}>
          <rect
            x={0.25}
            y={0.15}
            width={4.6}
            height={2.55}
            rx={0.35}
            fill="#e4f7ea"
          />
          <rect
            x={8.9}
            y={0.15}
            width={3.85}
            height={2.55}
            rx={0.35}
            fill="#e4f7ea"
          />
          <rect x={0} y={2.85} width={13} height={1.2} fill="#e7eaf1" />
          <line
            x1={0}
            y1={2.88}
            x2={13}
            y2={2.88}
            stroke="#d9dee8"
            strokeWidth={0.04}
          />
          <line
            x1={0}
            y1={4.02}
            x2={13}
            y2={4.02}
            stroke="#d9dee8"
            strokeWidth={0.04}
          />
          <line
            x1={0}
            y1={ROAD_Y}
            x2={13}
            y2={ROAD_Y}
            stroke="#ffffff"
            strokeWidth={0.07}
            strokeDasharray="0.42 0.32"
          />
          {/* the route the parcel takes */}
          <line
            ref={route}
            x1={3.9}
            y1={ROAD_Y}
            x2={10.8}
            y2={ROAD_Y}
            stroke="#00c83e"
            strokeWidth={0.09}
            strokeLinecap="round"
            strokeDasharray="6.9"
            style={{ strokeDashoffset: 6.9 }}
          />
          {/* garden paths to the doors */}
          <rect x={1.36} y={1.9} width={0.5} height={0.95} fill="#ffffff" />
          <rect x={10.56} y={1.9} width={0.5} height={0.95} fill="#ffffff" />
        </g>

        {tree(5.6, 0.9)}
        {tree(6.7, 1.7, 0.34, 1)}
        {tree(8.2, 0.7, 0.38)}
        {tree(0.35, 2.45, 0.3, 1)}
        {tree(12.55, 2.4, 0.3)}

        <House I={I} x={0.6} y={0.3} w={2} d={1.6} h={1.25} roof="#1729b8" />
        <House
          I={I}
          x={9.8}
          y={0.3}
          w={2}
          d={1.6}
          h={1.25}
          roof="#0fa94a"
          glowRef={glow}
        />
        {pin(1.6, 1.1, 2.55, "#1729b8")}
        {pin(10.8, 1.1, 2.55, "#e5252a", true)}

        <g ref={layer}>
          {/* the parcel */}
          <g ref={box}>
            <ellipse
              cx={boxCenter(0)[0]}
              cy={boxCenter(0)[1] + 0.02 * S}
              rx={0.62 * S}
              ry={0.3 * S}
              fill="#101828"
              opacity={0.1}
            />
            <polygon ref={fSide} />
            <polygon ref={fBack} />
            {/* inside of the box */}
            <polygon
              fill={tone(KRAFT, -0.42)}
              points={pts(I, [
                [bx0, by0, 0],
                [bx0 + BW, by0, 0],
                [bx0 + BW, by0, BH],
                [bx0, by0, BH],
              ])}
            />
            <polygon
              fill={tone(KRAFT, -0.5)}
              points={pts(I, [
                [bx0, by0, 0],
                [bx0, by0 + BW, 0],
                [bx0, by0 + BW, BH],
                [bx0, by0, BH],
              ])}
            />
            {/* what goes inside: a letter, a gift, a heart */}
            <g ref={it1}>
              <g transform={`translate(${c1x - 12} ${c1y - 4}) rotate(-12)`}>
                <rect
                  x={-13}
                  y={-9}
                  width={26}
                  height={18}
                  rx={2}
                  fill="#ffffff"
                  stroke="#c9d2e3"
                  strokeWidth={1}
                />
                <path
                  d="M-13 -8 L0 2 L13 -8"
                  fill="none"
                  stroke="#9fb0cf"
                  strokeWidth={1.2}
                />
              </g>
            </g>
            <g ref={it2}>
              <Box
                I={I}
                x={bx0 + 0.46}
                y={by0 + 0.12}
                z={0.3}
                w={0.26}
                d={0.26}
                h={0.24}
                color="#1729b8"
              />
              <polygon
                fill="#00c83e"
                points={pts(I, [
                  [bx0 + 0.56, by0 + 0.12, 0.54],
                  [bx0 + 0.62, by0 + 0.12, 0.54],
                  [bx0 + 0.62, by0 + 0.38, 0.54],
                  [bx0 + 0.56, by0 + 0.38, 0.54],
                ])}
              />
              <g transform={leftM(I, by0 + 0.38, bx0 + 0.46, 0.54)}>
                <rect x={0.1} y={0} width={0.06} height={0.24} fill="#00c83e" />
              </g>
            </g>
            <g ref={it3}>
              <path
                d={heartPath(26)}
                transform={`translate(${c1x} ${c1y - 10})`}
                fill="#e5252a"
              />
            </g>
            {/* outside walls */}
            <polygon
              fill={tone(KRAFT, -0.14)}
              points={pts(I, [
                [bx0 + BW, by0, 0],
                [bx0 + BW, by0 + BW, 0],
                [bx0 + BW, by0 + BW, BH],
                [bx0 + BW, by0, BH],
              ])}
            />
            <polygon
              fill={KRAFT}
              points={pts(I, [
                [bx0, by0 + BW, 0],
                [bx0 + BW, by0 + BW, 0],
                [bx0 + BW, by0 + BW, BH],
                [bx0, by0 + BW, BH],
              ])}
            />
            <g ref={lbl} opacity={0}>
              <g transform={rightM(I, bx0 + BW, by0 + BW, BH)}>
                <rect
                  x={0.14}
                  y={0.16}
                  width={0.5}
                  height={0.3}
                  rx={0.03}
                  fill="#ffffff"
                />
                <rect
                  x={0.2}
                  y={0.22}
                  width={0.24}
                  height={0.04}
                  fill="#1729b8"
                />
                <rect
                  x={0.2}
                  y={0.3}
                  width={0.34}
                  height={0.025}
                  fill="#101828"
                  opacity={0.5}
                />
                <rect
                  x={0.2}
                  y={0.36}
                  width={0.3}
                  height={0.025}
                  fill="#101828"
                  opacity={0.5}
                />
              </g>
            </g>
            <polygon ref={fRight} />
            <polygon ref={fFront} />
            <g ref={tape} opacity={0} className="es-tape">
              <polygon
                fill="#00c83e"
                points={pts(I, [
                  [bx0 + BW / 2 - 0.09, by0, BH + 0.002],
                  [bx0 + BW / 2 + 0.09, by0, BH + 0.002],
                  [bx0 + BW / 2 + 0.09, by0 + BW, BH + 0.002],
                  [bx0 + BW / 2 - 0.09, by0 + BW, BH + 0.002],
                ])}
              />
              <g transform={leftM(I, by0 + BW, bx0, BH)}>
                <rect
                  x={BW / 2 - 0.09}
                  y={0}
                  width={0.18}
                  height={0.22}
                  fill="#00b838"
                />
              </g>
            </g>
          </g>

          {/* the delivery van */}
          <g mask="url(#es-vanmask)">
            <g ref={van}>
              <Van x={0} y={VAN_Y} speedRef={speed} />
            </g>
          </g>

          {/* the heart rising out at the other door */}
          <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)})`}>
            <g ref={heart} opacity={0}>
              <circle r={58} fill="url(#es-glow)" />
              <path d={heartPath(64)} fill="#e5252a" />
              <path
                d={heartPath(64)}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.35}
                strokeWidth={2}
                transform="scale(0.72) translate(-4 -6)"
              />
            </g>
            <g ref={sparks} opacity={0}>
              <g className="es-float" style={{ ["--d" as string]: "0s" }}>
                <path
                  d={heartPath(14)}
                  transform="translate(-58 -96)"
                  fill="#e5252a"
                  opacity={0.8}
                />
              </g>
              <g className="es-float" style={{ ["--d" as string]: "0.6s" }}>
                <path
                  d={heartPath(11)}
                  transform="translate(60 -120)"
                  fill="#e5252a"
                  opacity={0.7}
                />
              </g>
              <g className="es-float" style={{ ["--d" as string]: "1.1s" }}>
                <path
                  d={heartPath(9)}
                  transform="translate(-30 -160)"
                  fill="#e5252a"
                  opacity={0.6}
                />
              </g>
              <circle
                cx={44}
                cy={-70}
                r={3}
                fill="#00c83e"
                className="es-twinkle"
              />
              <circle
                cx={-72}
                cy={-60}
                r={2.5}
                fill="#1729b8"
                className="es-twinkle"
              />
              <circle
                cx={20}
                cy={-170}
                r={2.5}
                fill="#00c83e"
                className="es-twinkle"
              />
            </g>
          </g>
        </g>
      </svg>
      <ol className="es-steps" aria-hidden>
        {steps.map((t, i) => (
          <li key={t} data-on={i === step ? "" : undefined}>
            <span className="es-dot" />
            {t}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Van({
  x,
  y,
  speedRef,
}: {
  x: number;
  y: number;
  speedRef: React.Ref<SVGGElement>;
}) {
  const d = 0.9;
  const L = 1.95; // cargo length
  const cab = 0.72;
  const z0 = 0.16;
  return (
    <g>
      <ellipse
        cx={I.ox + (x + 1.3 - (y + d / 2)) * C * S}
        cy={I.oy + (x + 1.3 + y + d / 2) * 0.5 * S}
        rx={1.5 * S}
        ry={0.55 * S}
        fill="#101828"
        opacity={0.08}
      />
      <Box
        I={I}
        x={x}
        y={y}
        z={z0}
        w={L}
        d={d}
        h={1.12}
        color="#ffffff"
        top="#ffffff"
        left="#f7f8fb"
        right="#e4e8f0"
      />
      <Box
        I={I}
        x={x + L}
        y={y + 0.04}
        z={z0}
        w={cab}
        d={d - 0.08}
        h={0.78}
        color="#ffffff"
        top="#ffffff"
        left="#f7f8fb"
        right="#e4e8f0"
      />
      {/* windscreen and cab window */}
      <g transform={rightM(I, x + L + cab, y + d - 0.04, z0 + 0.78)}>
        <rect
          x={0.08}
          y={0.06}
          width={d - 0.24}
          height={0.32}
          rx={0.04}
          fill="#1d2d6b"
        />
        <rect
          x={0.12}
          y={0.09}
          width={0.18}
          height={0.24}
          rx={0.03}
          fill="#ffffff"
          opacity={0.18}
        />
        <rect
          x={0.06}
          y={0.5}
          width={0.12}
          height={0.06}
          rx={0.02}
          fill="#ffd45e"
        />
        <rect
          x={d - 0.32}
          y={0.5}
          width={0.12}
          height={0.06}
          rx={0.02}
          fill="#ffd45e"
        />
      </g>
      <g transform={leftM(I, y + d - 0.04, x + L, z0 + 0.78)}>
        <rect
          x={0.1}
          y={0.08}
          width={0.46}
          height={0.28}
          rx={0.04}
          fill="#1d2d6b"
        />
      </g>
      {/* livery */}
      <g transform={leftM(I, y + d, x, z0 + 1.12)}>
        <rect x={0} y={0.74} width={L} height={0.16} fill="#00c83e" />
        <rect x={0} y={0.9} width={L} height={0.05} fill="#1729b8" />
        <text
          x={0.14}
          y={0.42}
          fontSize={0.27}
          fontWeight={800}
          fill="#1729b8"
          fontFamily="Sora Variable, system-ui, sans-serif"
          letterSpacing={0.005}
        >
          ELAHI
        </text>
        <text
          x={0.14}
          y={0.64}
          fontSize={0.19}
          fontWeight={700}
          fill="#00a835"
          fontFamily="Sora Variable, system-ui, sans-serif"
          letterSpacing={0.02}
        >
          EXPRESS
        </text>
        <path
          d={heartPath(0.26)}
          transform={`translate(${L - 0.3} 0.33)`}
          fill="#e5252a"
        />
      </g>
      {/* wheels on the near side */}
      <g transform={leftM(I, y + d, x, z0)}>
        {[0.42, L + 0.36].map((u) => (
          <g key={u}>
            <circle cx={u} cy={0} r={0.2} fill="#101828" />
            <circle cx={u} cy={0} r={0.08} fill="#c4cad6" />
          </g>
        ))}
      </g>
      {/* speed lines behind */}
      <g
        ref={speedRef}
        transform={leftM(I, y + d, x, z0 + 1.12)}
        stroke="#1729b8"
        strokeWidth={0.04}
        strokeLinecap="round"
        opacity={0}
      >
        <line x1={-0.25} y1={0.35} x2={-0.75} y2={0.35} />
        <line x1={-0.2} y1={0.62} x2={-0.9} y2={0.62} />
      </g>
    </g>
  );
}
