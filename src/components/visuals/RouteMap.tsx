"use client";

import { useEffect, useId, useRef } from "react";
import { WORLD_MAP, PINS, type PinKey } from "@/data/world-map";
import { asset } from "@/lib/asset";
import { getGsap } from "@/lib/gsap";

type Props = {
  /** Destinations to draw routes to from the origin hub. */
  destinations?: PinKey[];
  origin?: PinKey;
  /** Which routes carry an animated aircraft (indexes into destinations). */
  planeRoutes?: number[];
  variant?: "dark" | "light";
  label: string;
  className?: string;
  /** Draw routes on scroll instead of on mount. */
  drawOnScroll?: boolean;
};

const PLANE_D =
  "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z";

function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const lift = Math.min(18, dist * 0.38);
  return `M${a.x} ${a.y} Q${mx} ${my - lift} ${b.x} ${b.y}`;
}

/**
 * Dotted world map (generated at build time) with animated shipping routes
 * from India and small aircraft flying along them. Pure SVG + GSAP.
 */
export function RouteMap({
  destinations = ["london", "newYork", "dubai", "singapore", "sydney", "toronto", "jeddah"],
  origin = "india",
  planeRoutes = [0, 1, 4],
  variant = "dark",
  label,
  className = "",
  drawOnScroll = false,
}: Props) {
  const root = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, "");
  const o = PINS[origin];
  const dark = variant === "dark";

  useEffect(() => {
    const svg = root.current;
    if (!svg) return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", mobile: "(max-width: 767px)" },
      (ctx) => {
        const { motion, mobile } = ctx.conditions as { motion: boolean; mobile: boolean };
        const routes = svg.querySelectorAll<SVGPathElement>("[data-route]");
        const pins = svg.querySelectorAll<SVGGElement>("[data-pin]");
        const planes = svg.querySelectorAll<SVGGElement>("[data-plane]");

        if (!motion) {
          gsap.set(routes, { strokeDashoffset: 0 });
          gsap.set(planes, { autoAlpha: 0 });
          return;
        }

        routes.forEach((r) => {
          const len = r.getTotalLength();
          gsap.set(r, { strokeDasharray: len, strokeDashoffset: len });
        });

        const tl = gsap.timeline({
          delay: drawOnScroll ? 0 : 0.5,
          scrollTrigger: drawOnScroll ? { trigger: svg, start: "top 80%", once: true } : undefined,
        });
        tl.from(pins, { scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.06, ease: "back.out(2)" }).to(
          routes,
          { strokeDashoffset: 0, duration: 1.4, stagger: 0.12, ease: "power2.inOut" },
          "<0.1"
        );

        // On small screens fly a single aircraft to keep it light.
        const active = mobile ? Array.from(planes).slice(0, 1) : Array.from(planes);
        active.forEach((plane, i) => {
          const path = svg.querySelector<SVGPathElement>(`#${plane.dataset.plane}`);
          if (!path) return;
          gsap.set(plane, { autoAlpha: 0 });
          const fly = gsap.timeline({ repeat: -1, repeatDelay: 0.6, delay: 1.6 + i * 1.3 });
          fly
            .to(plane, { autoAlpha: 1, duration: 0.3 })
            .to(
              plane,
              {
                duration: 5.5,
                ease: "power1.inOut",
                motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: 45 },
              },
              "<"
            )
            .to(plane, { autoAlpha: 0, duration: 0.4 }, "-=0.4");
        });
      }
    );
    return () => mm.revert();
  }, [drawOnScroll]);

  const routeColor = dark ? "#00C83E" : "#1729B8";
  const pinColor = dark ? "#FFFFFF" : "#1729B8";

  return (
    <div className={`relative ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(dark ? "/visuals/world-dots-light.svg" : "/visuals/world-dots.svg")}
        alt=""
        aria-hidden
        width={WORLD_MAP.width * 10}
        height={WORLD_MAP.height * 10}
        className={`absolute inset-0 h-full w-full select-none ${dark ? "opacity-[0.22]" : "opacity-[0.18]"}`}
        decoding="async"
        draggable={false}
      />
      <svg
        ref={root}
        viewBox={`0 0 ${WORLD_MAP.width} ${WORLD_MAP.height}`}
        role="img"
        aria-label={label}
        className="relative block h-auto w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`rg-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={routeColor} stopOpacity="0.95" />
            <stop offset="1" stopColor={dark ? "#7CF2A0" : "#00C83E"} stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id={`glow-${uid}`}>
            <stop offset="0" stopColor="#00C83E" stopOpacity="0.55" />
            <stop offset="1" stopColor="#00C83E" stopOpacity="0" />
          </radialGradient>
        </defs>

        {destinations.map((d, i) => (
          <path
            key={d}
            id={`route-${uid}-${i}`}
            data-route
            d={arc(o, PINS[d])}
            fill="none"
            stroke={`url(#rg-${uid})`}
            strokeWidth={0.42}
            strokeLinecap="round"
          />
        ))}

        {destinations.map((d) => (
          <g key={`pin-${d}`} data-pin>
            <circle cx={PINS[d].x} cy={PINS[d].y} r={1.1} fill={pinColor} opacity={0.18} />
            <circle cx={PINS[d].x} cy={PINS[d].y} r={0.55} fill={pinColor} />
          </g>
        ))}

        {/* Origin hub */}
        <g data-pin>
          <circle cx={o.x} cy={o.y} r={5} fill={`url(#glow-${uid})`} />
          <circle cx={o.x} cy={o.y} r={1.4} fill="#E5252A" stroke="#fff" strokeWidth={0.45} />
        </g>
        <circle
          cx={o.x}
          cy={o.y}
          r={1.4}
          fill="none"
          stroke="#E5252A"
          strokeWidth={0.3}
          className="origin-center animate-pulse-ring [transform-box:fill-box]"
        />

        {planeRoutes.map((ri) =>
          destinations[ri] ? (
            <g key={`plane-${ri}`} data-plane={`route-${uid}-${ri}`} style={{ visibility: "hidden" }}>
              <g transform="scale(0.2) translate(-12 -12)">
                <path d={PLANE_D} fill="#FFFFFF" stroke={dark ? "#1729B8" : "#101828"} strokeWidth={1.2} />
              </g>
            </g>
          ) : null
        )}
      </svg>
    </div>
  );
}
