"use client";

import { useEffect, useRef, useState } from "react";
import { getGsap } from "@/lib/gsap";
import { useI18n } from "@/i18n/LanguageProvider";
import { AP, APTS_BOX, APTS_DOTS, CITIES, INDIA, INDIA_BOX, INDIA_DOTS, NEIGH, PUL, TS, TS_LABEL } from "../visuals/geo-data";
import { City, Route, ServiceArt } from "../visuals/ServiceArt";
import { DotGlobe } from "../visuals/DotGlobe";

const BLUE = "#1729b8";
const GREEN_TEXT = "#008f2c";
const NAVY = "#101828";
const FONT = "Manrope Variable, Anek Telugu Variable, system-ui, sans-serif";

/** The map is drawn tilted: the same squash as the service maps. */
const SQ = 0.7;
const SIZE = 600;
const MID = SIZE / 2;

type Cam = { z: number; cx: number; cy: number };
const center = (b: readonly number[]) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] as const;

/** One camera per stage: zoomed on Pulivendula, then the two states, then India, then away. */
const CAMS: Cam[] = [
  { z: Math.log(380), cx: PUL[0], cy: PUL[1] },
  { z: Math.log(64), cx: center(APTS_BOX)[0], cy: center(APTS_BOX)[1] },
  { z: Math.log(17.5), cx: center(INDIA_BOX)[0], cy: center(INDIA_BOX)[1] + 0.6 },
  { z: Math.log(5), cx: center(INDIA_BOX)[0], cy: center(INDIA_BOX)[1] },
];

const toScreen = (c: Cam, x: number, y: number): [number, number] => {
  const k = Math.exp(c.z);
  return [MID + (x - c.cx) * k, MID + (y - c.cy) * k * SQ];
};
const city = (c: Cam, k: keyof typeof CITIES) => toScreen(c, CITIES[k][0], CITIES[k][1]);

/** "M x y h0M x y h0..." dot paths as flat x,y pairs. */
const dots = (d: string) => Float32Array.from(d.match(/-?\d+(?:\.\d+)?/g)!.filter((_, i) => i % 3 !== 2).map(Number));

/**
 * The map is painted on a canvas: a large SVG redrawn on every frame of the
 * zoom is too slow on phones.
 */
function mapPainter(cv: HTMLCanvasElement) {
  const ctx = cv.getContext("2d")!;
  const shapes = { neigh: new Path2D(NEIGH), india: new Path2D(INDIA), ap: new Path2D(AP), ts: new Path2D(TS) };
  const indiaDots = dots(INDIA_DOTS);
  const stateDots = dots(APTS_DOTS);
  let S = 1;
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = cv.clientWidth || 1;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(w * dpr);
    S = (w * dpr) / SIZE;
  };
  const paintDots = (c: Cam, k: number, list: Float32Array, color: string, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < list.length; i += 2) {
      const x = MID + (list[i] - c.cx) * k;
      const y = MID + (list[i + 1] - c.cy) * k * SQ;
      if (x < -4 || y < -4 || x > SIZE + 4 || y > SIZE + 4) continue;
      ctx.rect(x - r, y - r, r * 2, r * 2);
    }
    ctx.fillStyle = color;
    ctx.fill();
  };
  const draw = (c: Cam) => {
    const k = Math.exp(c.z);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const place = (dy: number) => ctx.setTransform(k * S, 0, 0, k * SQ * S, (MID - c.cx * k) * S, (MID - c.cy * k * SQ + dy) * S);
    // the slab under the land
    place(7);
    ctx.fillStyle = "#c3cbf0";
    ctx.fill(shapes.india);
    ctx.fillStyle = "#7fd59b";
    ctx.fill(shapes.ap);
    ctx.fillStyle = "#9aa5e6";
    ctx.fill(shapes.ts);
    // the land
    place(0);
    ctx.lineJoin = "round";
    ctx.lineWidth = 1 / k;
    ctx.fillStyle = "#e8ebf2";
    ctx.strokeStyle = "#d5dae6";
    ctx.fill(shapes.neigh);
    ctx.stroke(shapes.neigh);
    ctx.lineWidth = 1.3 / k;
    ctx.fillStyle = "#f7f8fd";
    ctx.strokeStyle = "rgba(23,41,184,0.55)";
    ctx.fill(shapes.india);
    ctx.stroke(shapes.india);
    ctx.setTransform(S, 0, 0, S, 0, 0);
    paintDots(c, k, indiaDots, "rgba(23,41,184,0.32)", 1.1);
    place(0);
    ctx.fillStyle = "#e3e7fb";
    ctx.strokeStyle = BLUE;
    ctx.fill(shapes.ts);
    ctx.stroke(shapes.ts);
    ctx.fillStyle = "#dff7e7";
    ctx.strokeStyle = "#0a9a37";
    ctx.fill(shapes.ap);
    ctx.stroke(shapes.ap);
    ctx.setTransform(S, 0, 0, S, 0, 0);
    paintDots(c, k, stateDots, "rgba(16,24,40,0.16)", 1.2);
  };
  resize();
  return { draw, resize };
}

/** Timeline marks (seconds): each stage holds, then the camera pulls back. */
const HOLD = 1;
const MOVE = 1.4;
const at = (stage: number) => stage * (HOLD + MOVE);
const END = at(3) + HOLD;

/**
 * From one doorstep to the world: the camera starts on a street in
 * Pulivendula and pulls back to Andhra Pradesh and Telangana, then India,
 * then the globe. On large screens scrolling drives it; on small screens it
 * plays by itself while in view.
 */
export function Reach() {
  const { t, lang } = useI18n();
  const section = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const { gsap, ScrollTrigger } = getGsap();
    const q = <T extends Element>(s: string) => el.querySelector<T>(s);
    const pin = q<SVGGElement>("[data-pin-mark]");
    const town = q<HTMLElement>("[data-town]");
    const mapLayer = q<HTMLCanvasElement>("[data-map]");
    const globe = q<HTMLElement>("[data-globe]");
    const art = q<HTMLElement>("[data-stage-art]");
    const states = q<SVGGElement>("[data-layer='states']");
    const nation = q<SVGGElement>("[data-layer='nation']");
    const items = el.querySelectorAll<HTMLElement>("[data-stage]");
    const svg = q<SVGSVGElement>("[data-reach-svg]");
    if (!pin || !town || !mapLayer || !globe || !art || !states || !nation || !svg) return;

    const cam: Cam = { ...CAMS[0] };
    let current = -1;
    const map = mapPainter(mapLayer);
    const apply = () => {
      map.draw(cam);
      const [px, py] = toScreen(cam, PUL[0], PUL[1]);
      pin.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
      // The street scene sits on Pulivendula and shrinks into the pin as the camera pulls back.
      const s = Math.min(1, Math.max(0, (cam.z - CAMS[1].z) / (CAMS[0].z - CAMS[1].z)));
      town.style.left = `${(px / SIZE) * 100}%`;
      town.style.top = `${(py / SIZE) * 100}%`;
      town.style.transform = `translate(-50%, -58%) scale(${(0.06 + 0.94 * s ** 1.6).toFixed(3)})`;
      town.style.opacity = String(Math.min(1, s * 2.2));
      town.style.visibility = s < 0.01 ? "hidden" : "visible";
    };
    const mark = (time: number) => {
      const i = time < HOLD + MOVE * 0.5 ? 0 : time < at(1) + HOLD + MOVE * 0.5 ? 1 : time < at(2) + HOLD + MOVE * 0.5 ? 2 : 3;
      if (i === current) return;
      current = i;
      items.forEach((li, j) => li.toggleAttribute("data-on", j === i));
      setStage(i);
    };

    const build = () => {
      const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: () => mark(tl.time()) });
      tl.fromTo(cam, { ...CAMS[0] }, { ...CAMS[0], duration: 0.01, onUpdate: apply }, 0);
      tl.fromTo([states, nation], { autoAlpha: 0 }, { autoAlpha: 0, duration: 0.01 }, 0);
      tl.fromTo(mapLayer, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 0);
      tl.fromTo(globe, { autoAlpha: 0, scale: 0.55 }, { autoAlpha: 0, scale: 0.55, duration: 0.01 }, 0);
      for (let i = 0; i < 3; i++) {
        tl.to(cam, { ...CAMS[i + 1], duration: MOVE, onUpdate: apply }, at(i) + HOLD);
      }
      tl.to(states, { autoAlpha: 1, duration: 0.35 }, at(1) - 0.3)
        .to(states, { autoAlpha: 0, duration: 0.3 }, at(1) + HOLD)
        .to(nation, { autoAlpha: 1, duration: 0.35 }, at(2) - 0.3)
        .to(nation, { autoAlpha: 0, duration: 0.3 }, at(2) + HOLD)
        .to(mapLayer, { autoAlpha: 0, duration: MOVE * 0.6, ease: "power1.in" }, at(2) + HOLD + MOVE * 0.35)
        .to(globe, { autoAlpha: 1, scale: 1, duration: MOVE * 0.75, ease: "power3.out" }, at(2) + HOLD + MOVE * 0.4)
        .to({}, { duration: 0.01 }, END);
      return tl;
    };

    apply();
    mark(0);
    const mm = gsap.matchMedia();
    mm.add(
      {
        desk: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        small: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        still: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { desk, small } = ctx.conditions ?? {};
        const tl = build();
        if (desk) {
          tl.pause();
          ScrollTrigger.create({
            trigger: el,
            start: "top top",
            end: "+=320%",
            pin: q<HTMLElement>("[data-pin]") ?? true,
            scrub: 0.8,
            animation: tl,
          });
        } else if (small) {
          // Plays by itself, fades back to the start, and rests while off screen.
          tl.fromTo(art, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 0);
          tl.to(art, { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, END + 1);
          tl.repeat(-1).pause();
          ScrollTrigger.create({
            trigger: art,
            start: "top 85%",
            end: "bottom 15%",
            onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
          });
        } else {
          tl.progress(1).pause();
        }
        return () => {
          tl.kill();
          gsap.set(art, { clearProps: "opacity,visibility" });
        };
      },
    );
    // The SMIL routes rest while the section is away.
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()));
    io.observe(svg);
    const ro = new ResizeObserver(() => {
      map.resize();
      map.draw(cam);
    });
    ro.observe(mapLayer);
    return () => {
      mm.revert();
      io.disconnect();
      ro.disconnect();
    };
  }, [lang]);

  // Routes and labels are drawn where the camera rests for that stage.
  const c1 = CAMS[1];
  const c2 = CAMS[2];
  const pul1 = toScreen(c1, PUL[0], PUL[1]);
  const pul2 = toScreen(c2, PUL[0], PUL[1]);
  const [tsx, tsy] = toScreen(c1, TS_LABEL[0], TS_LABEL[1]);
  const [apx, apy] = toScreen(c1, -0.9, 7.2);
  const [inx, iny] = toScreen(c2, -1.4, -5.2);
  const stateCities = ["hyderabad", "warangal", "vijayawada", "visakhapatnam", "tirupati", "kurnool", "nellore"] as const;
  const nationCities = ["delhi", "mumbai", "kolkata", "guwahati", "jaipur", "chennai", "bengaluru", "kochi", "lucknow", "ahmedabad"] as const;

  return (
    <section ref={section} id="reach" aria-labelledby="reach-title" className="relative bg-white">
      <div data-pin className="flex min-h-[100svh] items-center py-24 lg:h-[100svh] lg:py-0">
        <div className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="kicker">{t.reach.label}</p>
            <h2 id="reach-title" className="display mt-6 max-w-[11ch]">
              {t.reach.title}
            </h2>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-1 lg:gap-4">
              {t.reach.stages.map((s, i) => (
                <li
                  key={s.label}
                  data-stage
                  data-on={i === 0 ? "" : undefined}
                  className="reach-stage grid grid-cols-[5.5rem_1fr] gap-4 border-t pt-4 lg:grid-cols-[7rem_1fr]"
                >
                  <span className="text-sm font-semibold" style={{ color: i < 2 ? GREEN_TEXT : BLUE }}>
                    {s.label}
                  </span>
                  <span>
                    <span className="block font-display text-lg font-semibold text-navy">{s.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7">
            <div
              data-stage-art
              className="relative mx-auto aspect-square w-full max-w-[min(620px,78svh)] overflow-hidden rounded-[2rem] bg-[#f3f5f9] ring-1 ring-line"
            >
              <canvas data-map role="img" aria-label={t.reach.visualLabel} className="absolute inset-0 h-full w-full" />

              {/* Moving bits live on their own layer, so the map is not redrawn for them. */}
              <svg data-reach-svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden className="absolute inset-0 h-full w-full will-change-transform">
                <g data-over>

                  <g data-layer="states">
                    {stateCities.map((k, i) => {
                      const [x, y] = city(c1, k);
                      return <City key={k} x={x} y={y} color={i < 2 ? BLUE : GREEN_TEXT} delay={i * 0.3} />;
                    })}
                    <Route a={pul1} b={city(c1, "hyderabad")} lift={60} dur={3.4} begin={0} s={7} />
                    <Route a={pul1} b={city(c1, "visakhapatnam")} lift={80} dur={3.6} begin={1.2} color={BLUE} s={7} />
                    <Route a={pul1} b={city(c1, "vijayawada")} lift={50} dur={3.4} begin={2.2} s={7} />
                    <Route a={pul1} b={city(c1, "warangal")} lift={60} dur={3.4} begin={1.7} color={BLUE} s={7} />
                    <Route a={pul1} b={city(c1, "tirupati")} lift={30} dur={3.2} begin={0.6} s={7} />
                    <text x={tsx} y={tsy - 4} textAnchor="middle" fontSize={19} fontWeight={700} fill={BLUE} fontFamily={FONT} stroke="#fff" strokeWidth={5} paintOrder="stroke">
                      {t.services.mapLabels.ts}
                    </text>
                    <text x={apx} y={apy} textAnchor="middle" fontSize={19} fontWeight={700} fill={GREEN_TEXT} fontFamily={FONT} stroke="#fff" strokeWidth={5} paintOrder="stroke">
                      {t.services.mapLabels.ap}
                    </text>
                  </g>

                  <g data-layer="nation">
                    {nationCities.map((k, i) => {
                      const [x, y] = city(c2, k);
                      return <City key={k} x={x} y={y} color={i % 2 ? GREEN_TEXT : BLUE} delay={i * 0.25} />;
                    })}
                    {nationCities.map((k, i) => (
                      <Route
                        key={k}
                        a={pul2}
                        b={city(c2, k)}
                        lift={40 + (i % 3) * 18}
                        dur={3.6}
                        begin={i * 0.45}
                        color={i % 2 ? "#00c83e" : BLUE}
                        s={6}
                      />
                    ))}
                    <text x={inx} y={iny} textAnchor="middle" fontSize={22} fontWeight={700} fill={NAVY} fillOpacity={0.75} fontFamily={FONT} stroke="#f7f8fd" strokeWidth={5} paintOrder="stroke">
                      {t.reach.india}
                    </text>
                  </g>
                </g>

                <g data-pin-mark>
                  <ellipse rx={9} ry={3.5} fill={NAVY} opacity={0.16} />
                  <circle r={16} fill="#e5252a" opacity={0.14} className="reach-pulse" />
                  <path d="M0 0 C-12 -15 -13 -19 -13 -26 A13 13 0 1 1 13 -26 C13 -19 12 -15 0 0Z" fill="#e5252a" />
                  <circle cy={-26} r={5} fill="#fff" />
                  <text y={22} textAnchor="middle" fontSize={16} fontWeight={700} fill={NAVY} fontFamily={FONT} stroke="#fff" strokeWidth={5} paintOrder="stroke">
                    {t.reach.origin}
                  </text>
                </g>
              </svg>

              <div data-town className="pointer-events-none absolute w-[78%] origin-[50%_58%] will-change-transform" style={{ aspectRatio: "320 / 200" }}>
                <ServiceArt name="local" labels={t.services.mapLabels} />
                <span className="absolute -bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-sm font-bold text-navy shadow-sm ring-1 ring-line">
                  <span aria-hidden className="size-2 rounded-full bg-brand-red" />
                  {t.reach.origin}
                </span>
              </div>

              <div data-globe className="pointer-events-none absolute inset-0 opacity-0">
                <DotGlobe active={stage === 3} speed={16} swing={50} size={0.4} className="h-full w-full" />
              </div>

              <p
                aria-hidden
                className="absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-line sm:left-5 sm:top-5"
                style={{ color: stage < 2 ? GREEN_TEXT : BLUE }}
              >
                {t.reach.stages[stage].label}
                <span className="font-medium text-muted"> · {t.reach.stages[stage].title}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
