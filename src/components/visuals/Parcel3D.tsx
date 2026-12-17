import { asset } from "@/lib/asset";

/**
 * A courier parcel drawn with CSS 3D transforms (no images other than the
 * brand mark printed on its label). Size is controlled with the --s variable.
 */
export function Parcel3D({ className = "", size = 120 }: { className?: string; size?: number }) {
  const s = size;
  const h = s * 0.72;
  const face = "absolute left-0 top-0 [backface-visibility:hidden]";
  return (
    <div className={`[perspective:900px] ${className}`} aria-hidden style={{ width: s * 1.5, height: s * 1.35 }}>
      <div
        className="relative mx-auto [transform-style:preserve-3d]"
        style={{
          width: s,
          height: h,
          transform: `translateY(${s * 0.32}px) rotateX(-22deg) rotateY(-38deg)`,
        }}
      >
        {/* front */}
        <div
          className={`${face} overflow-hidden rounded-[6px]`}
          style={{
            width: s,
            height: h,
            transform: `translateZ(${s / 2}px)`,
            background: "linear-gradient(160deg,#E7B77B 0%,#D29A5C 100%)",
          }}
        >
          <div className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-brand-green/90" />
          <div
            className="absolute right-[10%] bottom-[12%] flex items-center gap-1 rounded-[4px] bg-white px-1.5 py-1 shadow-sm"
            style={{ width: s * 0.42 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/mark-512.png")} alt="" className="h-auto w-[38%]" width={64} height={64} />
            <div className="flex flex-1 flex-col gap-[3px]">
              <span className="h-[3px] rounded bg-brand-blue" />
              <span className="h-[3px] w-2/3 rounded bg-navy/30" />
              <span className="h-[3px] w-1/2 rounded bg-brand-red" />
            </div>
          </div>
        </div>
        {/* right side */}
        <div
          className={`${face} rounded-[6px]`}
          style={{
            width: s,
            height: h,
            transform: `rotateY(90deg) translateZ(${s / 2}px)`,
            background: "linear-gradient(160deg,#C98E4F 0%,#B07636 100%)",
          }}
        >
          <div className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-brand-green-dark/90" />
        </div>
        {/* left side (visible when rotated other way) */}
        <div
          className={`${face} rounded-[6px]`}
          style={{
            width: s,
            height: h,
            transform: `rotateY(-90deg) translateZ(${s / 2}px)`,
            background: "linear-gradient(160deg,#D8A469 0%,#BE8545 100%)",
          }}
        />
        {/* top */}
        <div
          className={`${face} rounded-[6px]`}
          style={{
            width: s,
            height: s,
            transform: `rotateX(90deg) translateZ(${s / 2}px)`,
            background: "linear-gradient(135deg,#F2CB94 0%,#DDA868 100%)",
          }}
        >
          <div className="absolute inset-x-0 top-1/2 h-[18%] -translate-y-1/2 bg-brand-green" />
          <div className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 bg-brand-green" />
        </div>
      </div>
      {/* contact shadow */}
      <div
        className="mx-auto rounded-[50%] bg-navy/25 blur-md"
        style={{ width: s * 1.05, height: s * 0.16, marginTop: s * 0.42 }}
      />
    </div>
  );
}
