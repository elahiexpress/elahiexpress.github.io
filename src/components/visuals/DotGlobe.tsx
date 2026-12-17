"use client";

import { useEffect, useRef } from "react";
import { LAND } from "./geo-data";

/**
 * A dotted globe drawn on a 2D canvas: land as blue dots, Pulivendula as a
 * red point, and green arcs that carry parcels out to the world. It turns
 * slowly and only runs while it is on screen.
 */

const ORIGIN: [number, number] = [78.23, 14.42];
const DEST: [number, number][] = [
  [-0.13, 51.5], // London
  [55.3, 25.27], // Dubai
  [-74.0, 40.7], // New York
  [151.2, -33.87], // Sydney
  [103.8, 1.35], // Singapore
  [-79.4, 43.65], // Toronto
  [13.4, 52.52], // Berlin
  [139.7, 35.68], // Tokyo
  [46.7, 24.7], // Riyadh
  [-122.4, 37.77], // San Francisco
];

const rad = Math.PI / 180;
const toV = ([lon, lat]: [number, number]) => [
  Math.cos(lat * rad) * Math.sin(lon * rad),
  Math.sin(lat * rad),
  Math.cos(lat * rad) * Math.cos(lon * rad),
];

/** Points along the great circle between two places, lifted off the surface. */
function arc(a: [number, number], b: [number, number], n = 48) {
  const A = toV(a);
  const B = toV(b);
  const dot = Math.min(1, Math.max(-1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const w = Math.acos(dot);
  const out: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s1 = Math.sin((1 - t) * w) / Math.sin(w);
    const s2 = Math.sin(t * w) / Math.sin(w);
    const lift = 1 + Math.sin(Math.PI * t) * (0.08 + w * 0.06);
    out.push([0, 1, 2].map((k) => (s1 * A[k] + s2 * B[k]) * lift));
  }
  return out;
}

export function DotGlobe({
  className = "",
  speed = 6,
  tilt = 18,
  active = true,
  label,
  swing = 0,
  size: radius = 0.44,
}: {
  className?: string;
  /** Degrees per second. */
  speed?: number;
  /** Tilt toward the viewer, degrees. */
  tilt?: number;
  /** Set false to stop drawing (e.g. while hidden). */
  active?: boolean;
  label?: string;
  /** When set, sway this many degrees either side of India instead of spinning. */
  swing?: number;
  /** Globe radius as a share of the smaller side. */
  size?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const wake = useRef<() => void>(() => {});
  useEffect(() => {
    activeRef.current = active;
    if (active) wake.current();
  }, [active]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = [] as number[][];
    for (let i = 0; i < LAND.length; i += 2) land.push(toV([LAND[i], LAND[i + 1]]));
    const arcs = DEST.map((d) => arc(ORIGIN, d));
    const origin = toV(ORIGIN);

    let w = 0;
    let h = 0;
    let dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) loop();
    });
    io.observe(cv);

    // Start with India facing us.
    const base = -ORIGIN[0] * rad + (swing ? 0 : 0.35);
    let rot = base;
    let phase = 0;
    const ct = Math.cos(tilt * rad);
    const st = Math.sin(tilt * rad);
    let raf = 0;
    let last = 0;
    let t0 = 0;

    const project = (v: number[], cr: number, sr: number) => {
      const x = v[0] * cr + v[2] * sr;
      const z0 = -v[0] * sr + v[2] * cr;
      const y = v[1] * ct - z0 * st;
      const z = v[1] * st + z0 * ct;
      return [x, y, z];
    };

    const draw = (time: number) => {
      const R = Math.min(w, h) * radius;
      const cx = w / 2;
      const cy = h / 2;
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Soft sphere.
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#e9edfb");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Land dots, fading toward the rim.
      const ds = Math.max(1.1, R / 95);
      for (const v of land) {
        const [x, y, z] = project(v, cr, sr);
        if (z <= 0.02) continue;
        ctx.globalAlpha = 0.25 + z * 0.75;
        ctx.fillStyle = "#1729b8";
        ctx.fillRect(cx + x * R - ds / 2, cy - y * R - ds / 2, ds, ds);
      }
      ctx.globalAlpha = 1;

      // Arcs: each draws out, a parcel rides it, then it fades.
      const period = 5200;
      arcs.forEach((pts, i) => {
        const local = ((time - t0 + i * 900) % period) / period;
        const head = Math.min(1, local / 0.6);
        const fade = local > 0.8 ? 1 - (local - 0.8) / 0.2 : 1;
        const n = Math.max(2, Math.floor(head * (pts.length - 1)));
        ctx.lineWidth = Math.max(1, R / 160);
        ctx.strokeStyle = `rgba(0,200,62,${0.85 * fade})`;
        ctx.beginPath();
        let started = false;
        let tip: number[] | null = null;
        for (let k = 0; k <= n; k++) {
          const [x, y, z] = project(pts[k], cr, sr);
          const front = z > -0.12 || Math.hypot(x, y) > 1;
          if (!front) {
            started = false;
            continue;
          }
          const px = cx + x * R;
          const py = cy - y * R;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else ctx.lineTo(px, py);
          if (k === n) tip = [px, py];
        }
        ctx.stroke();
        if (tip && head < 1) {
          const s = Math.max(4, R / 26);
          ctx.fillStyle = "#c99a62";
          ctx.fillRect(tip[0] - s / 2, tip[1] - s / 2, s, s);
          ctx.fillStyle = "#00c83e";
          ctx.fillRect(tip[0] - s / 8, tip[1] - s / 2, s / 4, s);
        }
        if (head >= 1 && fade > 0) {
          const [x, y, z] = project(pts[pts.length - 1], cr, sr);
          if (z > 0) {
            ctx.fillStyle = `rgba(0,200,62,${fade})`;
            ctx.beginPath();
            ctx.arc(cx + x * R, cy - y * R, Math.max(2.5, R / 60), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // Origin with a pulse.
      const [ox, oy, oz] = project(origin, cr, sr);
      if (oz > 0) {
        const px = cx + ox * R;
        const py = cy - oy * R;
        const p = ((time - t0) % 1800) / 1800;
        ctx.strokeStyle = `rgba(229,37,42,${0.6 * (1 - p)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, R / 30 + p * R / 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#e5252a";
        ctx.beginPath();
        ctx.arc(px, py, Math.max(3, R / 34), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    function frame(time: number) {
      raf = 0;
      if (!t0) t0 = time;
      const dt = last ? Math.min(64, time - last) : 16;
      last = time;
      if (!reduce) {
        if (swing) {
          phase += (speed * rad * dt) / 1000;
          rot = base + swing * rad * Math.sin(phase);
        } else rot += (speed * rad * dt) / 1000;
      }
      draw(reduce ? t0 + 2600 : time);
      if (visible && activeRef.current && !reduce) raf = requestAnimationFrame(frame);
    }
    function loop() {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    }
    wake.current = loop;
    loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [speed, tilt, swing, radius]);

  return <canvas ref={canvas} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={className} />;
}
