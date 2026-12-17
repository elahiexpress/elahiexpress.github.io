"use client";

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLOBE_POINTS } from "@/data/globe-points";
import { asset } from "@/lib/asset";

/*
 * Hero 3D scene: a dotted globe with delivery arcs leaving Pulivendula and a
 * kraft parcel floating in front of it. Everything is drawn in code.
 * The loop pauses when the canvas is off screen, and renders a single still
 * frame when the visitor prefers reduced motion.
 */

const R = 1.6;
const ORIGIN = { lat: 14.42, lng: 78.23 }; // Pulivendula
// Decorative arc ends spread around the globe (not a list of served cities).
const ENDS = [
  { lat: 25.2, lng: 55.3 },
  { lat: 51.5, lng: -0.1 },
  { lat: 40.7, lng: -74 },
  { lat: 1.35, lng: 103.8 },
  { lat: -33.9, lng: 151.2 },
  { lat: 28.6, lng: 77.2 },
];

const GREEN = new THREE.Color("#00C83E");
const BLUE = new THREE.Color("#1729B8");
const RED = new THREE.Color("#E5252A");

function toVec(lat: number, lng: number, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

// Rotation that brings the origin to face the camera, turned a little so India sits right of centre.
const FACE_Y = -((ORIGIN.lng + 90) * Math.PI) / 180 + 0.12;
const FACE_X = 0.26;

function useEase() {
  return (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4);
}

function Globe({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const dotsMat = useRef<THREE.PointsMaterial>(null);
  const ease = useEase();
  const { pointer } = useThree();

  const dots = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array((GLOBE_POINTS.length / 2) * 3);
    for (let i = 0; i < GLOBE_POINTS.length; i += 2) {
      const v = toVec(GLOBE_POINTS[i], GLOBE_POINTS[i + 1]);
      arr.set([v.x, v.y, v.z], (i / 2) * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);

  const arcs = useMemo(() => {
    const a = toVec(ORIGIN.lat, ORIGIN.lng);
    return ENDS.map((e) => {
      const b = toVec(e.lat, e.lng);
      const dist = a.distanceTo(b);
      const mid = a
        .clone()
        .add(b)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(R + dist * 0.42);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const pts = curve.getPoints(80);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      geo.setDrawRange(0, 0);
      return { curve, geo, count: pts.length, end: b };
    });
  }, []);

  const arcLines = useMemo(
    () =>
      arcs.map(
        (a) =>
          new THREE.Line(
            a.geo,
            new THREE.LineBasicMaterial({
              color: GREEN,
              transparent: true,
              opacity: 0.95,
            }),
          ),
      ),
    [arcs],
  );

  const travellers = useRef<(THREE.Mesh | null)[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const origin = useMemo(() => toVec(ORIGIN.lat, ORIGIN.lng, R + 0.005), []);
  const originNormal = useMemo(() => origin.clone().normalize(), [origin]);

  useFrame(({ clock }) => {
    const t = still ? 10 : clock.getElapsedTime();
    const g = group.current;
    if (!g) return;
    const intro = ease((t - 0.2) / 1.6);
    g.scale.setScalar(0.86 + 0.14 * intro);
    if (dotsMat.current) dotsMat.current.opacity = 0.85 * intro;
    // Gentle sway plus pointer parallax, keeping India in view.
    const sway = Math.sin(t * 0.18) * 0.16;
    g.rotation.y += (FACE_Y + sway + pointer.x * 0.18 - g.rotation.y) * 0.05;
    g.rotation.x += (FACE_X - pointer.y * 0.1 - g.rotation.x) * 0.05;

    arcs.forEach((a, i) => {
      const start = 1.1 + i * 0.22;
      const p = ease((t - start) / 1.4);
      a.geo.setDrawRange(0, Math.floor(p * a.count));
      const m = travellers.current[i];
      if (m) {
        const loop = ((t - start - 1.4) / 3.2 + i * 0.37) % 1;
        const visible = t > start + 1.4;
        m.visible = visible;
        if (visible) m.position.copy(a.curve.getPoint(loop < 0 ? 0 : loop));
      }
    });
    if (ring.current) {
      const k = (t * 0.6) % 1;
      ring.current.scale.setScalar(1 + k * 2.2);
      (ring.current.material as THREE.MeshBasicMaterial).opacity =
        0.7 * (1 - k);
    }
  });

  return (
    <group ref={group} rotation={[FACE_X, FACE_Y, 0]}>
      {/* White core hides the dots on the far side, so the globe reads clean on white. */}
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 64]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <points geometry={dots}>
        <pointsMaterial
          ref={dotsMat}
          color={BLUE}
          size={0.026}
          sizeAttenuation
          transparent
          opacity={0}
        />
      </points>
      {arcLines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      {arcs.map((a, i) => (
        <group key={`e${i}`}>
          <mesh position={a.end}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color={BLUE} />
          </mesh>
          <mesh ref={(m) => void (travellers.current[i] = m)} visible={false}>
            <sphereGeometry args={[0.028, 16, 16]} />
            <meshBasicMaterial color={GREEN} />
          </mesh>
        </group>
      ))}
      <mesh position={origin}>
        <sphereGeometry args={[0.042, 20, 20]} />
        <meshBasicMaterial color={RED} />
      </mesh>
      <mesh
        ref={ring}
        position={origin}
        onUpdate={(m) => m.lookAt(origin.clone().add(originNormal))}
      >
        <ringGeometry args={[0.05, 0.062, 40]} />
        <meshBasicMaterial
          color={RED}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function makeLabelTexture(mark: HTMLImageElement | null) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const x = c.getContext("2d")!;
  x.fillStyle = "#ffffff";
  x.beginPath();
  x.roundRect(0, 0, 512, 320, 28);
  x.fill();
  if (mark) x.drawImage(mark, 28, 40, 170, 170);
  x.fillStyle = "#101828";
  x.font = "600 44px system-ui, sans-serif";
  x.fillText("ELAHI", 220, 105);
  x.fillStyle = "#1729B8";
  x.fillText("EXPRESS", 220, 160);
  x.fillStyle = "#00C83E";
  x.fillRect(28, 250, 456, 14);
  x.fillStyle = "rgba(16,24,40,.25)";
  for (let i = 0; i < 9; i++) x.fillRect(220 + i * 28, 196, 16, 26);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function Parcel({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const ease = useEase();
  const { pointer, size } = useThree();
  const [label, setLabel] = useState<THREE.Texture | null>(null);

  const box = useMemo(() => new RoundedBoxGeometry(1, 0.72, 0.78, 4, 0.05), []);
  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(16,24,40,0.35)");
    g.addColorStop(1, "rgba(16,24,40,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setLabel(makeLabelTexture(img));
    img.onerror = () => setLabel(makeLabelTexture(null));
    img.src = asset("/brand/mark-512.png");
  }, []);

  const narrow = size.width < 640;
  const base = narrow
    ? new THREE.Vector3(-0.78, -0.72, 1.4)
    : new THREE.Vector3(-0.5, -0.8, 1.25);

  useFrame(({ clock }) => {
    const t = still ? 10 : clock.getElapsedTime();
    const g = group.current;
    if (!g) return;
    const drop = ease((t - 0.5) / 1.3);
    const bob = Math.sin(t * 1.1) * 0.07;
    g.position.set(
      base.x + pointer.x * 0.12,
      base.y + (1 - drop) * 2.2 + bob,
      base.z,
    );
    g.rotation.set(
      0.28 + pointer.y * 0.08 + Math.sin(t * 0.7) * 0.03,
      -0.62 + Math.sin(t * 0.4) * 0.18 + pointer.x * 0.2,
      0.06,
    );
    g.scale.setScalar(narrow ? 0.56 : 0.64);
    if (shadow.current) {
      shadow.current.position.set(
        g.position.x,
        base.y - (narrow ? 0.36 : 0.42),
        base.z - 0.1,
      );
      const s = (narrow ? 0.56 : 0.64) * (1.5 - bob * 1.5) * drop;
      shadow.current.scale.set(s * 1.4, s * 0.5, 1);
    }
  });

  return (
    <>
      <mesh ref={shadow} rotation={[-Math.PI / 2.2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
      <group ref={group}>
        <mesh geometry={box}>
          <meshStandardMaterial
            color="#C99A62"
            roughness={0.82}
            metalness={0}
          />
        </mesh>
        {/* Green tape: over the top and down the front and back. */}
        <mesh position={[0, 0.362, 0]}>
          <boxGeometry args={[0.2, 0.006, 0.8]} />
          <meshStandardMaterial color="#00C83E" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, 0.392]}>
          <boxGeometry args={[0.2, 0.6, 0.006]} />
          <meshStandardMaterial color="#00C83E" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, -0.392]}>
          <boxGeometry args={[0.2, 0.6, 0.006]} />
          <meshStandardMaterial color="#00C83E" roughness={0.45} />
        </mesh>
        {/* Shipping label on the side. */}
        {label && (
          <mesh position={[0.503, -0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.5, 0.31]} />
            <meshStandardMaterial map={label} roughness={0.6} />
          </mesh>
        )}
        {/* A small red heart sticker, the brand's "with love". */}
        <mesh position={[0.36, 0.364, 0.26]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.055, 24]} />
          <meshStandardMaterial color="#E5252A" roughness={0.5} />
        </mesh>
      </group>
    </>
  );
}

function Scene({ still }: { still: boolean }) {
  const { size } = useThree();
  const narrow = size.width < 640;
  return (
    <>
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#ffffff", "#dfe6f0", 0.8]} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight
        position={[-4, 1, 2]}
        intensity={0.35}
        color="#cfe0ff"
      />
      <group
        position={narrow ? [0.15, 0.12, 0] : [0.5, 0.2, 0]}
        scale={narrow ? 0.74 : 0.7}
      >
        <Globe still={still} />
      </group>
      <Parcel still={still} />
    </>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// Shown when the device cannot draw 3D, so the rest of the page keeps working.
function StillGlobe() {
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden
      className="absolute inset-0 m-auto h-[78%] w-[78%]"
    >
      <circle
        cx="200"
        cy="200"
        r="150"
        fill="none"
        stroke="#1729B8"
        strokeOpacity="0.14"
      />
      <ellipse
        cx="200"
        cy="200"
        rx="60"
        ry="150"
        fill="none"
        stroke="#1729B8"
        strokeOpacity="0.1"
      />
      <ellipse
        cx="200"
        cy="200"
        rx="115"
        ry="150"
        fill="none"
        stroke="#1729B8"
        strokeOpacity="0.08"
      />
      <ellipse
        cx="200"
        cy="200"
        rx="150"
        ry="55"
        fill="none"
        stroke="#1729B8"
        strokeOpacity="0.08"
      />
      <path
        d="M232 214 Q300 120 330 170"
        fill="none"
        stroke="#00C83E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M232 214 Q180 110 120 150"
        fill="none"
        stroke="#1729B8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <circle cx="232" cy="214" r="6" fill="#00C83E" />
    </svg>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? <StillGlobe /> : this.props.children;
  }
}

export default function HeroScene({ label }: { label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [still, setStill] = useState(false);
  const [gl, setGl] = useState<boolean | null>(null);

  useEffect(() => {
    setGl(hasWebGL());
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const on = () => setStill(mq.matches);
    mq.addEventListener("change", on);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: "120px",
    });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      mq.removeEventListener("change", on);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} role="img" aria-label={label} className="absolute inset-0">
      {gl === false ? (
        <StillGlobe />
      ) : gl === null ? null : (
        <SceneBoundary>
          <Canvas
            flat
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 6.4], fov: 34 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
            frameloop={still || !visible ? "demand" : "always"}
            style={{ touchAction: "pan-y" }}
          >
            <Scene still={still} />
          </Canvas>
        </SceneBoundary>
      )}
    </div>
  );
}
