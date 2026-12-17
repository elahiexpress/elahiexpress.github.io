"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RouteMap } from "./RouteMap";
import { getGsap } from "@/lib/gsap";

/** Local delivery: a stylised city with a scooter following a dashed street route. */
export function LocalScene({ label }: { label: string }) {
  const reduce = useReducedMotion();
  const scooter = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (reduce || !scooter.current || !pathRef.current) return;
    const { gsap } = getGsap();
    const tw = gsap.to(scooter.current, {
      duration: 6,
      repeat: -1,
      repeatDelay: 0.8,
      ease: "power1.inOut",
      motionPath: { path: pathRef.current, align: pathRef.current, alignOrigin: [0.5, 0.9] },
    });
    return () => {
      tw.kill();
    };
  }, [reduce]);
  const route = "M40 250 C 120 250, 130 170, 210 170 S 320 110, 400 110 S 500 70, 560 70";
  return (
    <svg viewBox="0 0 600 320" role="img" aria-label={label} className="h-full w-full">
      <rect width="600" height="320" rx="28" fill="#F3F7F4" />
      {/* street blocks */}
      {[
        [30, 30, 120, 90],
        [170, 20, 100, 110],
        [300, 150, 120, 120],
        [450, 120, 120, 160],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="14" fill="#FFFFFF" stroke="#E4E9E6" />
      ))}
      {/* parks */}
      {[
        [60, 275, 180, 34],
        [455, 18, 125, 34],
      ].map(([x, y, w, h], i) => (
        <g key={`park-${i}`}>
          <rect x={x} y={y} width={w} height={h} rx="14" fill="#DDF3E4" />
          {Array.from({ length: Math.floor(w / 30) }).map((_, j) => (
            <circle key={j} cx={x + 18 + j * 30} cy={y + h / 2} r="8" fill="#00C83E" opacity=".35" />
          ))}
        </g>
      ))}
      {/* buildings */}
      {[
        [50, 50, 28, 60, "#1729B8"],
        [86, 70, 22, 40, "#00C83E"],
        [190, 40, 30, 80, "#101828"],
        [228, 62, 26, 58, "#1729B8"],
        [320, 170, 34, 80, "#00C83E"],
        [364, 196, 30, 54, "#101828"],
        [474, 140, 30, 110, "#1729B8"],
        [512, 170, 40, 80, "#00C83E"],
      ].map(([x, y, w, h, c], i) => (
        <g key={i} opacity={0.9}>
          <rect x={x as number} y={y as number} width={w as number} height={h as number} rx="4" fill={c as string} opacity={0.14} />
          {Array.from({ length: Math.floor((h as number) / 16) }).map((_, j) => (
            <rect
              key={j}
              x={(x as number) + 6}
              y={(y as number) + 8 + j * 16}
              width={(w as number) - 12}
              height="5"
              rx="2"
              fill={c as string}
              opacity={0.35}
            />
          ))}
        </g>
      ))}
      <path ref={pathRef} d={route} fill="none" stroke="#1729B8" strokeOpacity=".15" strokeWidth="14" strokeLinecap="round" />
      <path d={route} fill="none" stroke="#1729B8" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" className={reduce ? "" : "animate-dash"} />
      {/* start + end pins */}
      <circle cx="40" cy="250" r="10" fill="#00C83E" />
      <circle cx="40" cy="250" r="4" fill="#fff" />
      <g transform="translate(560 70)">
        <path d="M0 -26c-10 0-18 8-18 18 0 13 18 30 18 30s18-17 18-30c0-10-8-18-18-18z" fill="#E5252A" />
        <circle cy="-8" r="6" fill="#fff" />
      </g>
      {/* scooter with parcel */}
      <g ref={scooter} transform={reduce ? "translate(210 170)" : undefined}>
        <g transform="translate(-22 -34)">
          <rect x="8" y="0" width="22" height="18" rx="3" fill="#D29A5C" />
          <rect x="17" y="0" width="4" height="18" fill="#00C83E" />
          <path d="M4 26h30l6-8" stroke="#101828" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="8" cy="30" r="6" fill="#101828" />
          <circle cx="38" cy="30" r="6" fill="#101828" />
          <circle cx="8" cy="30" r="2" fill="#fff" />
          <circle cx="38" cy="30" r="2" fill="#fff" />
        </g>
      </g>
    </svg>
  );
}

/** Domestic: an abstract network of hubs connected across the country (no map outline). */
export function DomesticScene({ label }: { label: string }) {
  const reduce = useReducedMotion();
  const nodes = [
    [300, 160, 16],
    [140, 80, 9],
    [470, 70, 9],
    [110, 230, 9],
    [500, 240, 9],
    [300, 50, 7],
    [220, 270, 7],
    [400, 280, 7],
    [60, 140, 6],
    [560, 150, 6],
  ] as const;
  return (
    <svg viewBox="0 0 600 320" role="img" aria-label={label} className="h-full w-full">
      <rect width="600" height="320" rx="28" fill="#F3F7F4" />
      <g opacity=".5">
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 50 + 25} y1="0" x2={i * 50 + 25} y2="320" stroke="#E4E9E6" />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 50 + 10} x2="600" y2={i * 50 + 10} stroke="#E4E9E6" />
        ))}
      </g>
      {nodes.slice(1).map(([x, y], i) => (
        <g key={i}>
          <path d={`M300 160 Q ${(300 + x) / 2} ${Math.min(160, y) - 30} ${x} ${y}`} fill="none" stroke="#1729B8" strokeOpacity=".18" strokeWidth="6" strokeLinecap="round" />
          <motion.path
            d={`M300 160 Q ${(300 + x) / 2} ${Math.min(160, y) - 30} ${x} ${y}`}
            fill="none"
            stroke={i % 3 === 0 ? "#E5252A" : i % 2 ? "#00C83E" : "#1729B8"}
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.1 + i * 0.08, ease: [0.2, 0.7, 0.1, 1] }}
          />
        </g>
      ))}
      {nodes.map(([x, y, r], i) => (
        <motion.g
          key={i}
          initial={{ scale: reduce ? 1 : 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 + i * 0.06, type: "spring", stiffness: 300, damping: 18 }}
          style={{ transformOrigin: `${x}px ${y}px` }}
        >
          <circle cx={x} cy={y} r={r + 8} fill={i === 0 ? "#00C83E" : "#1729B8"} opacity=".12" />
          <circle cx={x} cy={y} r={r} fill={i === 0 ? "#00C83E" : "#fff"} stroke={i === 0 ? "#fff" : "#1729B8"} strokeWidth="3" />
        </motion.g>
      ))}
      {/* truck at the hub */}
      <g transform="translate(262 118)">
        <rect x="0" y="0" width="52" height="30" rx="5" fill="#1729B8" />
        <rect x="6" y="6" width="22" height="18" rx="2" fill="#fff" opacity=".9" />
        <path d="M52 8h14l10 12v10H52z" fill="#101828" />
        <rect x="58" y="12" width="9" height="8" rx="1.5" fill="#8fd7ff" />
        <circle cx="14" cy="32" r="6" fill="#101828" />
        <circle cx="62" cy="32" r="6" fill="#101828" />
        <rect x="10" y="10" width="14" height="10" rx="2" fill="#00C83E" />
      </g>
    </svg>
  );
}

export function InternationalScene({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full items-center rounded-[28px] bg-soft p-4 sm:p-8">
      <RouteMap variant="light" label={label} planeRoutes={[0, 3]} destinations={["london", "newYork", "dubai", "sydney", "singapore", "toronto"]} />
    </div>
  );
}
