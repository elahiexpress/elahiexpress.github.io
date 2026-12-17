/** Drawn symbols for each service; animation classes live in globals.css. */
const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function ServiceGlyph({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={`glyph ${className}`}>
      {name === "local" && (
        <>
          <circle cx="32" cy="34" r="12" {...S} className="g-pulse text-brand-green" stroke="#00C83E" />
          <path d="M32 46s-9-8.5-9-15a9 9 0 0 1 18 0c0 6.5-9 15-9 15z" {...S} />
          <circle cx="32" cy="31" r="3" fill="#E5252A" />
        </>
      )}
      {name === "state" && (
        <>
          <path d="M14 44c8-2 10-20 20-22s12 6 16-4" {...S} strokeDasharray="3 5" className="g-dash" stroke="#00C83E" />
          <circle cx="14" cy="44" r="4" fill="#E5252A" />
          <circle cx="50" cy="18" r="4" {...S} />
        </>
      )}
      {name === "national" && (
        <>
          <path d="M32 14 L16 46 L48 46 Z" {...S} strokeOpacity={0.35} />
          <circle cx="32" cy="14" r="4" fill="#1729B8" className="g-blink" />
          <circle cx="16" cy="46" r="4" fill="#00C83E" className="g-blink" style={{ animationDelay: "0.6s" }} />
          <circle cx="48" cy="46" r="4" fill="#1729B8" className="g-blink" style={{ animationDelay: "1.2s" }} />
        </>
      )}
      {name === "international" && (
        <>
          <circle cx="32" cy="32" r="18" {...S} />
          <ellipse cx="32" cy="32" rx="8" ry="18" {...S} stroke="#1729B8" className="g-spin" />
          <path d="M14 32h36M17 23h30M17 41h30" {...S} strokeOpacity={0.35} />
        </>
      )}
      {name === "packaging" && (
        <>
          <path d="M14 26h36v22H14z" {...S} />
          <path d="M14 26 L32 26 L32 18 L14 18 Z" {...S} className="g-flap" />
          <path d="M28 26v22M36 26v22" stroke="#00C83E" strokeWidth={3} />
          <circle cx="44" cy="34" r="2.2" fill="#E5252A" />
        </>
      )}
      {name === "fast" && (
        <>
          <rect x="26" y="22" width="24" height="20" rx="2" {...S} />
          <path d="M37 22v20" stroke="#00C83E" strokeWidth={3} />
          <path d="M10 26h10M6 32h14M12 38h8" {...S} stroke="#1729B8" className="g-speed" />
        </>
      )}
      {name === "discounts" && (
        <g className="g-swing">
          <path d="M34 12h16v16L30 48a3 3 0 0 1-4 0L14 36a3 3 0 0 1 0-4z" {...S} />
          <circle cx="44" cy="18" r="2.5" fill="#E5252A" />
          <path d="M26 38l10-10" {...S} stroke="#00C83E" />
          <circle cx="27" cy="30" r="1.8" {...S} />
          <circle cx="35" cy="37" r="1.8" {...S} />
        </g>
      )}
    </svg>
  );
}
